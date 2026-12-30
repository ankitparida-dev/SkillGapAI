import base64
import binascii
import copy
import hmac
import io
import os
from contextlib import asynccontextmanager
from typing import Annotated, Any

import pdfplumber
from fastapi import FastAPI, Header, HTTPException, Request
from pdfminer.pdfparser import PDFSyntaxError
from pydantic import BaseModel, ConfigDict, Field
from starlette.concurrency import run_in_threadpool

from ml_engine.predictor import (
    clean_skills,
    extract_skills_from_text,
    extract_role_title,
    extract_years_experience,
    infer_experience_level,
    load_artifacts,
    predict_analysis,
)


class AnalyzeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    skills: list[Annotated[str, Field(min_length=1, max_length=100)]] = Field(max_length=200)
    target_role: str = Field(max_length=200)
    jd_text: str | None = Field(default=None, max_length=250_000)
    years_experience: float | None = Field(default=None, ge=0, le=70)
    resume_pdf_base64: str | None = Field(default=None, max_length=280_000_000)
    jd_pdf_base64: str | None = Field(default=None, max_length=280_000_000)
    github_skills: list[Annotated[str, Field(min_length=1, max_length=100)]] = Field(
        default_factory=list,
        max_length=200,
    )


class ReloadRolesRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    roles: list[dict[str, Any]] = Field(max_length=1000)


def _extract_pdf_text(encoded_pdf: str | None) -> str:
    if not encoded_pdf:
        return ""
    try:
        pdf_bytes = base64.b64decode(encoded_pdf, validate=True)
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            return "\n".join(page.extract_text() or "" for page in pdf.pages)
    except (binascii.Error, ValueError) as error:
        raise HTTPException(status_code=422, detail="Invalid PDF payload.") from error
    except (PDFSyntaxError, OSError) as error:
        raise HTTPException(status_code=422, detail="Unable to read the uploaded PDF.") from error


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.ml_artifacts = load_artifacts()
    app.state.base_catalog = app.state.ml_artifacts["catalog"]
    yield


app = FastAPI(
    title="SkillGapAI ML Service",
    description="Warm inference API for role classification and skill matching.",
    version="1.0.0",
    lifespan=lifespan,
)


@app.get("/health")
async def health(request: Request) -> dict:
    return {
        "status": "ok",
        "models_loaded": hasattr(request.app.state, "ml_artifacts"),
    }


@app.get("/scope")
async def model_scope(request: Request) -> dict:
    artifacts = getattr(request.app.state, "ml_artifacts", None)
    if artifacts is None:
        raise HTTPException(status_code=503, detail="Model artifacts are not loaded.")
    return artifacts["metrics"]


@app.post("/analyze")
async def analyze(payload: AnalyzeRequest, request: Request) -> dict:
    artifacts = getattr(request.app.state, "ml_artifacts", None)
    if artifacts is None:
        raise HTTPException(status_code=503, detail="Model artifacts are not loaded.")

    resume_text = _extract_pdf_text(payload.resume_pdf_base64)
    jd_text = payload.jd_text or _extract_pdf_text(payload.jd_pdf_base64)
    roles = artifacts["catalog"]["roles"]
    role_title = extract_role_title(jd_text, payload.target_role, roles)
    experience_level = infer_experience_level(jd_text, role_title)
    known_skills = set(artifacts["catalog"]["known_skills"])
    for role in roles:
        known_skills.update(
            skill.strip()
            for skill in str(role.get("top_required_skills", "")).replace(";", ",").split(",")
            if skill.strip()
        )

    resume_skills = clean_skills(
        payload.skills + extract_skills_from_text(resume_text, sorted(known_skills))
    )
    if not resume_skills:
        raise HTTPException(status_code=422, detail="No skills detected.")

    years_experience = payload.years_experience
    if years_experience is None:
        years_experience = extract_years_experience(resume_text)

    result = await run_in_threadpool(
        predict_analysis,
        artifacts,
        resume_skills,
        role_title or payload.target_role,
        jd_text,
        years_experience,
    )
    result["github_verified"] = payload.github_skills
    result["role_title"] = role_title
    result["experience_level"] = experience_level
    result["extracted_skills"] = result.get("jd_required_skills", [])
    return result


@app.post("/reload-roles")
async def reload_roles(
    payload: ReloadRolesRequest,
    request: Request,
    x_ml_service_key: str | None = Header(default=None),
) -> dict:
    configured_key = os.getenv("ML_SERVICE_API_KEY", "")
    if not configured_key:
        raise HTTPException(status_code=503, detail="ML service reload is not configured.")
    if not x_ml_service_key or not hmac.compare_digest(x_ml_service_key, configured_key):
        raise HTTPException(status_code=403, detail="Invalid ML service API key.")

    artifacts = getattr(request.app.state, "ml_artifacts", None)
    base_catalog = getattr(request.app.state, "base_catalog", None)
    if artifacts is None or base_catalog is None:
        raise HTTPException(status_code=503, detail="Model artifacts are not loaded.")

    base_roles = list(base_catalog["roles"])
    base_role_ids = {str(role.get("role_id", "")) for role in base_roles}
    dynamic_roles = []
    for role in payload.roles:
        if role.get("status") != "approved":
            continue
        role_id = str(role.get("role_id", "")).strip()
        title = str(role.get("base_devtype", "")).strip()
        if not role_id or not title or role_id in base_role_ids:
            continue
        raw_skills = role.get("top_required_skills", [])
        if isinstance(raw_skills, str):
            raw_skills = raw_skills.replace(",", ";").split(";")
        skills = clean_skills(raw_skills)
        dynamic_roles.append({
            **role,
            "role_id": role_id,
            "base_devtype": title,
            "top_required_skills": "; ".join(skills),
        })

    roles = base_roles + dynamic_roles
    vectorizer = copy.deepcopy(base_catalog["vectorizer"])
    role_texts = [
        f"{role.get('base_devtype', '')}; {role.get('top_required_skills', '')}"
        for role in roles
    ]
    role_matrix = vectorizer.fit_transform(role_texts)
    known_skills = set(base_catalog["known_skills"])
    for role in dynamic_roles:
        known_skills.update(clean_skills(role["top_required_skills"].split("; ")))

    request.app.state.ml_artifacts = {
        **artifacts,
        "catalog": {
            **base_catalog,
            "roles": roles,
            "vectorizer": vectorizer,
            "role_matrix": role_matrix,
            "known_skills": sorted(known_skills),
        },
    }
    return {
        "status": "reloaded",
        "dynamic_roles": len(dynamic_roles),
        "catalog_roles": len(roles),
    }
