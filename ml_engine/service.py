import base64
import binascii
import io
from contextlib import asynccontextmanager
from typing import Annotated

import pdfplumber
from fastapi import FastAPI, HTTPException, Request
from pdfminer.pdfparser import PDFSyntaxError
from pydantic import BaseModel, ConfigDict, Field
from starlette.concurrency import run_in_threadpool

from ml_engine.predictor import (
    clean_skills,
    extract_skills_from_text,
    extract_years_experience,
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
    known_skills = set(artifacts["catalog"]["known_skills"])
    for role in artifacts["catalog"]["roles"]:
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
        payload.target_role,
        jd_text,
        years_experience,
    )
    result["github_verified"] = payload.github_skills
    return result
