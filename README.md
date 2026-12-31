# SkillGapAI

SkillGapAI analyzes a resume against technology role profiles, highlights skill gaps, and creates learning roadmaps. The React frontend is deployed at **[skill-gap-ai-one.vercel.app](https://skill-gap-ai-one.vercel.app/)**.

## Architecture

```text
React + Vite (client/) -> Express API (server/) -> FastAPI ML service (ml_engine/)
                                  |                       |
                                  +---- MongoDB            +-- warm joblib models
                                  |                       +-- TF-IDF + cosine matching
                                  +---- approved JD roles -> matching index reload
```

- `client/` is the frontend (React, Vite, Tailwind).
- `server/` is the backend (Express routes, MongoDB models, authentication, uploads).
- `ml_engine/` contains training, inference, the FastAPI service, and serialized artifacts.
- The Express API sends resume/JD PDFs and skills to the ML service over HTTP. The service loads models once at startup; it is not started once per request.

## Local development

The Docker image runs Node 20 and Python 3.12 together. Its entrypoint starts the FastAPI ML service, waits for `/health`, and then starts Express. Keep Python 3.12 aligned with the pinned ML dependencies and serialized scikit-learn artifacts. `ML_SERVICE_URL` defaults to the in-container ML service at `http://127.0.0.1:8000`; override it only when deploying the ML service separately.

### Train or refresh ML artifacts

From the repository root, activate the existing Python environment on Windows and run the pipeline:

```powershell
.\ml_engine\venv\Scripts\Activate.ps1
python -m pip install -r ml_engine\requirements.txt
python -m ml_engine.train_pipeline
```

Training data is read from `ml_engine/data/processed/roles.csv` and `skills.csv`. The supervised models use survey-backed, aggregated role/experience profiles; they do not treat overlapping profile sample counts as unique people or synthesize respondent rows. Training splits data before fitting preprocessing, evaluates with a holdout set and stratified cross-validation, and writes compressed `.joblib` files plus `metrics.json` under `ml_engine/artifacts/`. The old `.pkl` artifacts are retained under `ml_engine/archive/`.

### Run the ML service

In a terminal at the repository root:

```powershell
uvicorn ml_engine.service:app --host 0.0.0.0 --port 8000 --reload
```

Open [http://localhost:8000/docs](http://localhost:8000/docs) to inspect the API, or [http://localhost:8000/health](http://localhost:8000/health) to check model startup.

### Run the Express API and frontend

Copy `server/.env.example` to `server/.env`, fill in MongoDB and authentication settings, and keep the ML URL at `http://127.0.0.1:8000` for local development. The ML service can be hosted separately; set `ML_SERVICE_URL` to its base URL and `ML_SERVICE_TIMEOUT_MS` to the desired request timeout.

```powershell
cd server
npm install
npm run dev
```

In another terminal:

```powershell
cd client
Copy-Item .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID` in `client/.env` as needed.

### Job-description roles

Uploading a JD can add a deduplicated role and four-week roadmap to MongoDB. New roles are visible in Role Explorer and Learning Roadmap with an **Added from JD** badge, but remain pending review. Admins can approve/reject/delete roles in the Admin Dashboard, export approved roles as CSV, and reload the live ML matching catalog without retraining the classifiers.

Set the same private `ML_SERVICE_API_KEY` in the Express and FastAPI environments to enable the protected `/api/ml/reload` flow. Optional local CSV mirroring is disabled by default; set `ENABLE_JD_CSV_EXPORT=true` to append JD roles to the Git-ignored `ml_engine/data/jd_staging_roles.csv`.

To include an approved export in the offline matching catalog, pass it explicitly during training:

```powershell
python -m ml_engine.train_pipeline --jd-roles-csv path\to\approved-jd-roles.csv
```

Approved JD profiles are added to role matching only; they are not counted as survey respondents or used to train the supervised classifiers. Weekly roadmap completion is stored in the browser's local storage.

## Model scope

`ml_engine/artifacts/metrics.json` records the dataset sizes, target classes, holdout scores, and cross-validation results used by the **Model Scope** drawer. `role_family` is grouped from survey role labels. `hire_band` is an experience-level proxy derived from the survey's experience tier, not a measured hiring outcome. TF-IDF/cosine scores rank role similarity and are not calibrated probabilities; low-confidence role-family predictions are flagged for review.

## Repository layout

```text
client/                 React + Vite frontend
server/                 Express routes, MongoDB models, API services
ml_engine/
  artifacts/             Current compressed models and evaluation metrics
  archive/               Legacy serialized .pkl artifacts
  data/processed/        Role, skill, and roadmap catalogs
  predictor.py           Shared tokenizer and inference helpers
  service.py             FastAPI app; loads artifacts at startup
  train_pipeline.py      Leak-free training and artifact export
```
