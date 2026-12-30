import argparse
import json
from pathlib import Path

import numpy as np
import pandas as pd
import joblib
from sklearn.compose import ColumnTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import StratifiedKFold, cross_validate, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from ml_engine.predictor import BASE_DIR, custom_skill_tokenizer

RANDOM_STATE = 42
EXPERIENCE_YEARS = {
    "entry-level": 1.0,
    "junior": 3.0,
    "mid-level": 5.0,
    "senior": 8.0,
    "lead/architect": 12.0,
}
EXPERIENCE_LABELS = {band: band.title() for band in EXPERIENCE_YEARS}


def role_family_for(role_name: str) -> str:
    role = str(role_name).casefold()
    if any(term in role for term in ("data", "analytics", "analyst", "machine learning")):
        return "Data & AI"
    if any(term in role for term in (
        "cloud", "devops", "infrastructure", "site reliability", "network", "system administrator"
    )):
        return "Cloud & Infrastructure"
    if any(term in role for term in ("security", "cyber")):
        return "Security"
    if any(term in role for term in ("quality", "qa", "test")):
        return "Quality Engineering"
    if any(term in role for term in ("product", "design", "manager", "marketing", "sales")):
        return "Product & Design"
    if any(term in role for term in (
        "developer", "engineer", "database", "mobile", "blockchain", "programmer"
    )):
        return "Software Engineering"
    return "Other"


def prepare_training_data(roles: pd.DataFrame) -> pd.DataFrame:
    required = {"base_devtype", "experience_level", "top_required_skills", "respondent_sample_size"}
    missing = required.difference(roles.columns)
    if missing:
        raise ValueError(f"Role dataset is missing required columns: {', '.join(sorted(missing))}")

    data = roles.copy()
    data["respondent_sample_size"] = pd.to_numeric(
        data["respondent_sample_size"], errors="coerce"
    ).fillna(0)
    data = data.loc[data["respondent_sample_size"] > 0].copy()
    data["skills"] = data["top_required_skills"].fillna("").astype(str)
    data["role_family"] = data["base_devtype"].fillna("").map(role_family_for)
    experience_labels = data["experience_level"].fillna("").astype(str).str.casefold().str.strip()
    data["hire_band"] = experience_labels.map(EXPERIENCE_LABELS)
    data["experience_years"] = experience_labels.map(EXPERIENCE_YEARS)
    data = data.loc[
        data["skills"].str.strip().ne("")
        & data["base_devtype"].fillna("").astype(str).str.strip().ne("")
        & data["hire_band"].notna()
    ].reset_index(drop=True)
    if data.empty:
        raise ValueError("No respondent-backed role profiles are available for training.")
    return data[[
        "skills", "experience_years", "role_family", "hire_band", "respondent_sample_size",
        "base_devtype", "experience_level",
    ]]


def load_approved_jd_roles(jd_roles_csv: Path) -> pd.DataFrame:
    jd_roles = pd.read_csv(jd_roles_csv)
    required = {"base_devtype", "experience_level", "top_required_skills"}
    missing = required.difference(jd_roles.columns)
    if missing:
        raise ValueError(f"JD role dataset is missing required columns: {', '.join(sorted(missing))}")
    if "status" in jd_roles.columns:
        jd_roles = jd_roles.loc[
            jd_roles["status"].fillna("").astype(str).str.casefold().str.strip().eq("approved")
        ].copy()
    jd_roles["respondent_sample_size"] = 0
    jd_roles["source"] = "jd_ingested"
    return jd_roles


def make_pipeline(include_experience: bool) -> Pipeline:
    transformers = [
        (
            "skills",
            TfidfVectorizer(
                tokenizer=custom_skill_tokenizer,
                token_pattern=None,
                lowercase=False,
                max_features=5000,
            ),
            "skills",
        )
    ]
    if include_experience:
        transformers.append((
            "experience",
            Pipeline([
                ("imputer", SimpleImputer(strategy="median")),
                ("scaler", StandardScaler()),
            ]),
            ["experience_years"],
        ))

    preprocessing = ColumnTransformer(transformers=transformers, remainder="drop")
    return Pipeline([
        ("preprocessing", preprocessing),
        ("classifier", LogisticRegression(
            class_weight="balanced",
            max_iter=1000,
            random_state=RANDOM_STATE,
        )),
    ])


def train_classifier(
    data: pd.DataFrame,
    target: str,
    include_experience: bool,
) -> tuple[Pipeline, dict]:
    features = data[["skills", "experience_years"]]
    labels = data[target]
    class_counts = labels.value_counts()
    if class_counts.min() < 2:
        raise ValueError(f"At least two profiles per {target} class are required.")

    x_train, x_test, y_train, y_test = train_test_split(
        features,
        labels,
        test_size=0.2,
        random_state=RANDOM_STATE,
        stratify=labels,
    )
    folds = min(5, int(y_train.value_counts().min()))
    if folds < 2:
        raise ValueError(f"At least two training profiles per {target} class are required for CV.")

    pipeline = make_pipeline(include_experience)
    cv_results = cross_validate(
        pipeline,
        x_train,
        y_train,
        cv=StratifiedKFold(n_splits=folds, shuffle=True, random_state=RANDOM_STATE),
        scoring={"accuracy": "accuracy", "f1_macro": "f1_macro"},
        n_jobs=1,
        error_score="raise",
    )
    pipeline.fit(x_train, y_train)
    predictions = pipeline.predict(x_test)
    report = {
        "profiles": int(len(data)),
        "classes": int(labels.nunique()),
        "class_counts": {
            str(label): int(count) for label, count in class_counts.sort_index().items()
        },
        "holdout": {
            "size": int(len(y_test)),
            "accuracy": round(float(accuracy_score(y_test, predictions)), 4),
            "macro_f1": round(float(f1_score(y_test, predictions, average="macro", zero_division=0)), 4),
        },
        "majority_class_baseline": round(
            float(y_train.value_counts(normalize=True).max()), 4
        ),
        "stratified_kfold": {
            "folds": folds,
            "accuracy_mean": round(float(np.mean(cv_results["test_accuracy"])), 4),
            "accuracy_std": round(float(np.std(cv_results["test_accuracy"])), 4),
            "macro_f1_mean": round(float(np.mean(cv_results["test_f1_macro"])), 4),
            "macro_f1_std": round(float(np.std(cv_results["test_f1_macro"])), 4),
        },
    }
    return pipeline, report


def train_and_export(
    roles_csv: Path,
    skills_csv: Path,
    artifact_dir: Path,
    jd_roles_csv: Path | None = None,
) -> dict:
    roles = pd.read_csv(roles_csv)
    training_data = prepare_training_data(roles)
    jd_roles = pd.DataFrame()
    if jd_roles_csv is not None:
        jd_roles = load_approved_jd_roles(jd_roles_csv)

    role_family_pipeline, role_family_metrics = train_classifier(
        training_data, "role_family", include_experience=True
    )
    hire_band_pipeline, hire_band_metrics = train_classifier(
        training_data, "hire_band", include_experience=False
    )

    matching_vectorizer = TfidfVectorizer(
        tokenizer=custom_skill_tokenizer,
        token_pattern=None,
        lowercase=False,
    )
    role_records = (
        pd.concat([roles, jd_roles], ignore_index=True, sort=False)
        .fillna("")
        .to_dict("records")
    )
    role_texts = [
        f"{record.get('base_devtype', '')}; {record.get('top_required_skills', '')}"
        for record in role_records
    ]
    role_matrix = matching_vectorizer.fit_transform(role_texts)

    skills_frame = pd.read_csv(skills_csv)
    skill_column = "skill_name" if "skill_name" in skills_frame.columns else skills_frame.columns[0]
    known_skills = sorted({
        str(skill).strip()
        for skill in skills_frame[skill_column].dropna()
        if str(skill).strip()
    })
    if not jd_roles.empty:
        for skill_list in jd_roles["top_required_skills"].fillna("").astype(str):
            known_skills.extend(custom_skill_tokenizer(skill_list))
        known_skills = sorted(set(known_skills))

    artifact_dir.mkdir(parents=True, exist_ok=True)
    joblib_artifacts = {
        "role_family_pipeline.joblib": role_family_pipeline,
        "hire_band_pipeline.joblib": hire_band_pipeline,
        "matching_catalog.joblib": {
            "roles": role_records,
            "vectorizer": matching_vectorizer,
            "role_matrix": role_matrix,
            "known_skills": known_skills,
        },
    }
    for name, artifact in joblib_artifacts.items():
        joblib.dump(artifact, artifact_dir / name, compress=("lz4", 3))

    metrics = {
        "dataset": {
            "source": "Stack Overflow Developer Survey 2024, aggregated by role and experience level",
            "training_profiles": int(len(training_data)),
            "role_catalog_profiles": int(len(roles)),
            "jd_catalog_profiles": int(len(jd_roles)),
            "matching_catalog_profiles": int(len(role_records)),
            "jd_profile_scope": "Approved JD profiles are included in matching only, never counted as survey respondents or classifier training samples.",
            "role_families": int(training_data["role_family"].nunique()),
            "hire_bands": int(training_data["hire_band"].nunique()),
            "skill_catalog_records": int(len(known_skills)),
            "respondent_sample_size_sum": int(training_data["respondent_sample_size"].sum()),
            "respondent_count_note": "Sum across role profiles; not a count of unique respondents.",
            "label_note": "hire_band is an experience-level proxy, not an observed hiring outcome.",
        },
        "training": {
            "random_state": RANDOM_STATE,
            "holdout_fraction": 0.2,
            "preprocessing": "Pipeline + ColumnTransformer; TF-IDF skills and median-imputed, scaled experience for role-family prediction.",
            "hire_band_features": "TF-IDF skills only; experience years are excluded to avoid target leakage.",
            "role_family": role_family_metrics,
            "hire_band": hire_band_metrics,
        },
        "matching": {
            "method": "TF-IDF + cosine similarity",
            "top_matches": 3,
            "score_note": "Match score is a ranking heuristic, not a calibrated probability.",
        },
        "review_policy": {
            "role_family_confidence_below_pct": 60,
            "hire_band_confidence_below_pct": 30,
            "minimum_resume_skills": 2,
            "flag_hire_band_if_cv_does_not_beat_majority_baseline": True,
        },
    }
    (artifact_dir / "metrics.json").write_text(
        json.dumps(metrics, indent=2) + "\n",
        encoding="utf-8",
    )

    # Ensure the exported estimators can be reloaded in this training environment.
    for name in joblib_artifacts:
        joblib.load(artifact_dir / name)
    return metrics


def main() -> None:
    parser = argparse.ArgumentParser(description="Train and export SkillGapAI ML artifacts.")
    parser.add_argument(
        "--roles-csv",
        type=Path,
        default=BASE_DIR / "data" / "processed" / "roles.csv",
    )
    parser.add_argument(
        "--skills-csv",
        type=Path,
        default=BASE_DIR / "data" / "processed" / "skills.csv",
    )
    parser.add_argument("--artifact-dir", type=Path, default=BASE_DIR / "artifacts")
    parser.add_argument(
        "--jd-roles-csv",
        type=Path,
        help="Optional approved JD-role export added to the matching catalog (not classifier training).",
    )
    args = parser.parse_args()
    metrics = train_and_export(
        args.roles_csv,
        args.skills_csv,
        args.artifact_dir,
        args.jd_roles_csv,
    )
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
