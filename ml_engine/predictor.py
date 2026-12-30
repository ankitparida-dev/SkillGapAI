import json
import re
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

from ml_engine.modules.dataset_expander import is_technical_role
from ml_engine.modules.gap_analyzer import generate_roadmap

BASE_DIR = Path(__file__).resolve().parent
ARTIFACT_DIR = BASE_DIR / "artifacts"
LOW_SIGNAL_SKILLS = {
    "chatgpt",
    "claude",
    "copilot",
    "cursor",
    "code",
    "eclipse",
    "emacs",
    "github copilot",
    "intellij idea",
    "jupyter",
    "jupyter notebook",
    "netbeans",
    "neovim",
    "notepad++",
    "openai chatgpt",
    "pycharm",
    "sublime text",
    "visual studio",
    "visual studio code",
    "vs code",
    "vscode",
    "vim",
    "webstorm",
    "xcode",
}


def is_low_signal_skill(skill: str) -> bool:
    return re.sub(r"\s+", " ", str(skill).strip().casefold()) in LOW_SIGNAL_SKILLS


def contains_low_signal_skill(text: str) -> bool:
    normalized = str(text).casefold()
    return any(
        re.search(r"(?<!\w)" + re.escape(skill) + r"(?!\w)", normalized)
        for skill in LOW_SIGNAL_SKILLS
    )


def custom_skill_tokenizer(text: str) -> list[str]:
    return [
        token.strip().casefold()
        for token in re.split(r"[,;|]", str(text))
        if token.strip() and not is_low_signal_skill(token)
    ]


def clean_skills(skills: list[str]) -> list[str]:
    unique = {}
    for skill in skills:
        cleaned = re.sub(r"\s+", " ", str(skill).strip())
        if cleaned and not is_low_signal_skill(cleaned):
            unique.setdefault(cleaned.casefold(), cleaned)
    return list(unique.values())


def extract_skills_from_text(text: str, known_skills: list[str]) -> list[str]:
    found = []
    text_lower = text.casefold()
    for skill in known_skills:
        clean_skill = str(skill).strip()
        if not clean_skill or is_low_signal_skill(clean_skill):
            continue
        pattern = r"(?<!\w)" + re.escape(clean_skill.casefold()) + r"(?!\w)"
        if re.search(pattern, text_lower):
            found.append(clean_skill)
    return clean_skills(found)


def extract_years_experience(text: str) -> float | None:
    matches = re.findall(
        r"\b(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)(?:\s+of\s+experience)?\b",
        text,
        flags=re.IGNORECASE,
    )
    return max((float(value) for value in matches), default=None)


def extract_role_title(jd_text: str, target_role: str = "", roles=None) -> str:
    if not jd_text:
        return target_role.strip()

    header = jd_text[:2000].casefold()
    role_records = roles.to_dict("records") if isinstance(roles, pd.DataFrame) else (roles or [])
    catalog_titles = sorted(
        {
            str(role.get("base_devtype", "")).strip()
            for role in role_records
            if str(role.get("base_devtype", "")).strip()
        },
        key=len,
        reverse=True,
    )
    for title in catalog_titles:
        if title.casefold() in header:
            return title

    lines = [re.sub(r"\s+", " ", line).strip() for line in jd_text.splitlines() if line.strip()]
    title_pattern = re.compile(
        r"^(?:job title|position|role)\s*[:\-]\s*(.+)$",
        flags=re.IGNORECASE,
    )
    title_suffix = re.compile(
        r"\b(engineer|developer|analyst|scientist|designer|architect|manager|"
        r"specialist|consultant|administrator|researcher|technician|lead|"
        r"programmer|director|coordinator)\b",
        flags=re.IGNORECASE,
    )
    for line in lines[:8]:
        match = title_pattern.match(line)
        candidate = match.group(1).strip(" :-") if match else line
        if len(candidate) <= 120 and title_suffix.search(candidate):
            return candidate
    return target_role.strip()


def infer_experience_level(jd_text: str, role_title: str = "") -> str:
    title = str(role_title).casefold()
    if re.search(r"\b(intern|entry[- ]level|junior|jr\.?)\b", title):
        return "Entry-Level"
    if re.search(r"\b(lead|principal|staff|senior|sr\.?)\b", title):
        return "Senior"
    if re.search(r"\b(mid[- ]level|intermediate)\b", title):
        return "Mid-Level"

    years = extract_years_experience(jd_text)
    if years is not None:
        if years <= 2:
            return "Entry-Level"
        if years <= 5:
            return "Mid-Level"
        return "Senior"
    return "Not Specified"


def load_artifacts(artifact_dir: Path = ARTIFACT_DIR) -> dict:
    artifact_dir = Path(artifact_dir)
    catalog = joblib.load(artifact_dir / "matching_catalog.joblib")
    return {
        "role_family_pipeline": joblib.load(artifact_dir / "role_family_pipeline.joblib"),
        "hire_band_pipeline": joblib.load(artifact_dir / "hire_band_pipeline.joblib"),
        "catalog": catalog,
        "metrics": json.loads((artifact_dir / "metrics.json").read_text(encoding="utf-8")),
    }


def _normalize_role_name(role: str) -> str:
    value = re.sub(r"[^a-z0-9]+", " ", str(role).casefold()).strip()
    aliases = {
        "developer front end": "frontend",
        "front end developer": "frontend",
        "frontend developer": "frontend",
        "developer back end": "backend",
        "back end developer": "backend",
        "backend developer": "backend",
        "full stack developer": "full stack",
        "fullstack developer": "full stack",
    }
    return aliases.get(value, value)


def rank_role_indices(roles, target_role: str, scores: np.ndarray) -> tuple[list[int], bool]:
    ranked = sorted(range(len(scores)), key=lambda index: float(scores[index]), reverse=True)
    normalized_target = _normalize_role_name(target_role)
    if not normalized_target:
        return ranked, False

    role_records = roles.to_dict("records") if isinstance(roles, pd.DataFrame) else roles
    matches = [
        index
        for index, row in enumerate(role_records)
        if _normalize_role_name(
            row.get("base_devtype", "")
        ) == normalized_target
    ]
    matches.sort(key=lambda index: float(scores[index]), reverse=True)
    if not matches:
        return ranked, False
    matched = set(matches)
    return matches + [index for index in ranked if index not in matched], True


def _role_skills(value: str) -> list[str]:
    return clean_skills(re.split(r"[,;/|]", str(value)))


def predict_analysis(
    artifacts: dict,
    skills: list[str],
    target_role: str = "",
    jd_text: str = "",
    years_experience: float | None = None,
) -> dict:
    roles = artifacts["catalog"]["roles"]
    vectorizer = artifacts["catalog"]["vectorizer"]
    role_matrix = artifacts["catalog"]["role_matrix"]
    known_skills = artifacts["catalog"]["known_skills"]

    resume_skills = clean_skills(skills)
    jd_skills = extract_skills_from_text(jd_text, known_skills) if jd_text else []
    combined_skills = clean_skills(resume_skills + jd_skills)
    query = " ".join(part for part in (target_role, jd_text, "; ".join(combined_skills)) if part).strip()
    if not query:
        query = "; ".join(combined_skills)

    query_vector = vectorizer.transform([query])
    similarities = cosine_similarity(query_vector, role_matrix)[0]
    ranked_indices, in_dataset = rank_role_indices(roles, target_role, similarities)

    model_input = pd.DataFrame([{
        "skills": "; ".join(resume_skills),
        "experience_years": years_experience,
    }])
    family_model = artifacts["role_family_pipeline"]
    band_model = artifacts["hire_band_pipeline"]
    family_probabilities = family_model.predict_proba(model_input)[0]
    family_index = int(np.argmax(family_probabilities))
    predicted_role_family = str(family_model.classes_[family_index])
    confidence_pct = round(float(family_probabilities[family_index]) * 100, 2)
    band_probabilities = band_model.predict_proba(model_input)[0]
    band_index = int(np.argmax(band_probabilities))
    hire_band = str(band_model.classes_[band_index])
    hire_band_confidence_pct = round(float(band_probabilities[band_index]) * 100, 2)
    hire_band_metrics = artifacts["metrics"]["training"]["hire_band"]
    hire_band_is_below_baseline = (
        hire_band_metrics["stratified_kfold"]["accuracy_mean"]
        <= hire_band_metrics["majority_class_baseline"]
    )

    top_matches = []
    matched_role_names = set()
    user_skill_set = {skill.casefold() for skill in resume_skills}
    for index in ranked_indices:
        row = roles[index]
        role = str(row.get("base_devtype", ""))
        if role in matched_role_names:
            continue
        matched_role_names.add(role)
        match_number = len(top_matches)
        required_skills = jd_skills if jd_skills and match_number == 0 else _role_skills(
            row.get("top_required_skills", "")
        )
        missing_skills = [
            skill for skill in required_skills if skill.casefold() not in user_skill_set
        ]
        missing_skills = sorted(set(missing_skills), key=str.casefold)
        matched_count = len(required_skills) - len(missing_skills)
        skill_ratio = matched_count / len(required_skills) if required_skills else 0.0
        similarity_pct = min(98.0, float(similarities[index]) * 100)
        score = round((similarity_pct * 0.4) + (skill_ratio * 100 * 0.6), 2)
        roadmap = generate_roadmap(
            [skill.casefold() for skill in missing_skills],
            roadmaps_csv_path=str(BASE_DIR / "data" / "processed" / "roadmaps.csv"),
            target_role=role,
        )
        roadmap = [
            step for step in roadmap
            if not contains_low_signal_skill(step.get("skill", ""))
            and not contains_low_signal_skill(step.get("topic", ""))
        ]
        top_matches.append({
            "role": role,
            "score": score,
            "role_gaps": [skill.title() for skill in missing_skills],
            "roadmap": roadmap,
        })
        if len(top_matches) == 3:
            break

    primary_match = top_matches[0] if top_matches else None
    if jd_skills:
        resume_skill_set = {item.casefold() for item in resume_skills}
        missing_jd_skills = [
            skill for skill in jd_skills if skill.casefold() not in resume_skill_set
        ]
        jd_match_score = round(
            (len(jd_skills) - len(missing_jd_skills)) / len(jd_skills) * 100,
            2,
        )
    else:
        missing_jd_skills = primary_match["role_gaps"] if primary_match else []
        jd_match_score = primary_match["score"] if primary_match else 0

    matched_role = target_role or (primary_match["role"] if primary_match else "General Technical Role")
    return {
        "status": "success",
        "ats_score": int(primary_match["score"]) if primary_match else 0,
        "match_score": int(primary_match["score"]) if primary_match else 0,
        "matched_role": matched_role,
        "inDataset": in_dataset,
        "outOfDomain": bool(target_role and not in_dataset and not is_technical_role(target_role)),
        "closestCatalogRole": primary_match["role"] if primary_match else None,
        "top_matches": top_matches,
        "top_recommendations": top_matches,
        "predicted_role_family": predicted_role_family,
        "hire_band": hire_band,
        "confidence_pct": confidence_pct,
        "hire_band_confidence_pct": hire_band_confidence_pct,
        "needs_review": (
            confidence_pct < 60
            or hire_band_confidence_pct < 30
            or hire_band_is_below_baseline
            or len(resume_skills) < 2
        ),
        "skills_found": [skill.title() for skill in resume_skills],
        "github_verified": [],
        "skill_gaps": primary_match["role_gaps"] if primary_match else [],
        "roadmap": primary_match["roadmap"] if primary_match else [],
        "jd_match_score": jd_match_score,
        "jd_missing_skills": [skill.title() for skill in missing_jd_skills],
        "jd_required_skills": jd_skills,
    }
