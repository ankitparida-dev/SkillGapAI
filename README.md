# SkillGapAI - Resume Intelligence & Learning Roadmaps

![React](https://img.shields.io/badge/Frontend-React%20%7C%20Vite-61DAFB)
![Node.js](https://img.shields.io/badge/API-Node.js%20%7C%20Express-339933)
![Python](https://img.shields.io/badge/ML-Python%203.12%20%7C%20FastAPI-3776AB)
![MongoDB](https://img.shields.io/badge/Database-MongoDB%20%7C%20Mongoose-47A248)
![Deploy](https://img.shields.io/badge/Deploy-Vercel%20%7C%20Docker-orange)

**SkillGapAI** analyzes a resume against technology roles and job descriptions, identifies skill gaps, and turns the results into actionable learning roadmaps.

**Live app:** [skill-gap-ai-one.vercel.app](https://skill-gap-ai-one.vercel.app/)

## The Engineering Challenge

> *How do you turn aggregated role data and an uploaded job description into useful recommendations without data leakage, duplicate roles, or a cold model process on every request?*

SkillGapAI separates supervised classification from live role matching:

1. **Leak-aware training:** Train/test splitting happens before preprocessing. Scikit-learn `Pipeline` and `ColumnTransformer` keep learned transformations inside cross-validation and training folds.
2. **Warm inference:** FastAPI loads the serialized models and matching catalog at startup. Express sends PDF content to the service over HTTP instead of spawning Python for each analysis.
3. **Safe JD-role ingestion:** Normalize role title and experience keys, enforce a unique MongoDB index, and handle duplicate-key races. New roles enter review as `pending`.
4. **Matching refresh without retraining:** Admins can reload approved roles into the TF-IDF/cosine matching catalog without retraining the classifiers.

## Core Features

### Resume Analysis & Recommendations
- Upload a resume and an optional job-description PDF.
- Extract skills and compare them with role requirements.
- Return top role matches, missing skills, match scores, and a learning roadmap.
- Optionally include GitHub-verified skills in the analysis.

### ML Service & Model Scope
- Separate `role_family` and `hire_band` classifiers with stratified cross-validation.
- TF-IDF and cosine similarity rank live role matches.
- Compressed `.joblib` artifacts load once when FastAPI starts.
- Model Scope reports the dataset, validation metrics, and important limitations.

### Dynamic JD Roles
- Ingest new roles and build a four-week roadmap from filtered JD skills.
- Deduplicate by normalized role title and experience level.
- Show non-rejected roles in Role Explorer and Learning Roadmap with an **Added from JD** badge.
- Admins can approve, reject, or delete roles, export approved roles as CSV, and reload the live matching catalog.
- Optional local CSV staging is disabled by default.

### Career Planning & Tracking
- Browse role categories and explore role roadmaps.
- Mark weekly learning milestones complete; progress is saved in browser local storage.
- Track job applications and review past resume analyses.

## Architecture

```text
React + Vite (client/)
        |
        v
Express API (server/) -------- MongoDB
        |
        | HTTP + PDF payload
        v
FastAPI ML service (ml_engine/)
   |                         |
   +-- warm joblib models    +-- TF-IDF + cosine matching catalog
```

The Docker image runs Node 20 and Python 3.12 together. Its entrypoint starts FastAPI, waits until the models are healthy, and then starts Express. For separate deployments, configure `ML_SERVICE_URL` to point to the hosted ML service.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, React Router, Axios, Recharts |
| **Backend API** | Node.js, Express, Axios, Multer |
| **ML service** | Python 3.12, FastAPI, scikit-learn, pandas, NumPy, joblib |
| **Matching** | TF-IDF, cosine similarity |
| **Database** | MongoDB Atlas, Mongoose |
| **Authentication** | JWT, Google OAuth |
| **Operations** | Docker, Winston, Morgan, Vercel |

## Project Structure

```text
SkillGapAI/
+-- client/                         # React + Vite application
|   +-- src/
|       +-- components/             # Shared UI, role cards, upload flow
|       +-- context/                # Authentication and toast contexts
|       +-- pages/                  # Analysis, roles, roadmap, admin
|       +-- services/               # API client
+-- server/                         # Express API
|   +-- middleware/                 # Auth, admin, upload
|   +-- models/                     # MongoDB/Mongoose models
|   +-- routes/                     # Auth, analysis, roles, admin, ML
|   +-- services/                   # ML bridge, role catalog, JD ingestion
|   +-- tests/                      # Static-fixture Node tests
+-- ml_engine/
|   +-- artifacts/                  # Compressed models and metrics
|   +-- archive/                    # Legacy serialized artifacts
|   +-- data/processed/             # Base role, skill, and roadmap catalogs
|   +-- predictor.py                # Shared tokenizer and inference helpers
|   +-- service.py                  # Warm FastAPI inference service
|   +-- train_pipeline.py           # Training and artifact export
|   +-- tests/                      # ML and training tests
+-- Dockerfile
+-- docker-entrypoint.sh            # Starts ML health check, then Express
```

## Local Development

### 1. Configure the backend

Copy `server/.env.example` to `server/.env` and configure `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`. For local development, keep `ML_SERVICE_URL=http://127.0.0.1:8000`.

### 2. Start the ML service

From the repository root, activate the Python environment and start FastAPI:

```powershell
.\ml_engine\venv\Scripts\Activate.ps1
python -m pip install -r ml_engine\requirements.txt
uvicorn ml_engine.service:app --host 0.0.0.0 --port 8000 --reload
```

Check model readiness at [http://localhost:8000/health](http://localhost:8000/health) and view the API at [http://localhost:8000/docs](http://localhost:8000/docs).

### 3. Start the Express API

In another terminal:

```powershell
cd server
npm install
npm run dev
```

### 4. Start the frontend

Copy `client/.env.example` to `client/.env`, set `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID` as needed, then run:

```powershell
cd client
npm install
npm run dev
```

## Training & Data Scope

Train and export the current artifacts from the repository root:

```powershell
python -m ml_engine.train_pipeline
```

The classifier uses **182 aggregated role/experience profiles**, not individual respondent records. Profile sample-size totals are not unique respondent counts. `hire_band` is derived from experience level and is **not an observed hiring outcome**. TF-IDF/cosine match scores are ranking heuristics, not calibrated probabilities; low-confidence predictions may be flagged for review.

To add an approved JD-role export to the offline matching catalog:

```powershell
python -m ml_engine.train_pipeline --jd-roles-csv path\to\approved-jd-roles.csv
```

Approved JD profiles are added to the matching catalog only; they are not counted as survey respondents or used to train the supervised classifiers.

## Environment & Deployment Notes

- Never commit `.env` files or secrets. Use the checked-in `.env.example` files as templates.
- Set the same private `ML_SERVICE_API_KEY` in Express and FastAPI to enable the protected `/api/ml/reload` endpoint.
- Set `ENABLE_JD_CSV_EXPORT=true` only when local CSV staging is desired. The generated `ml_engine/data/jd_staging_roles.csv` is Git-ignored.
- The Docker runtime uses Python 3.12 to match the pinned ML dependencies and serialized artifacts.

## Tests

```powershell
npm test --prefix server
python -m unittest ml_engine.tests.test_dynamic_role_metadata ml_engine.tests.test_train_pipeline
npm run build --prefix client
```
