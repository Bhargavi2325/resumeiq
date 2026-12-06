# ResumeIQ

ResumeIQ is an evidence-based resume intelligence and job-fit analysis application. It combines local document parsing, deterministic weighted scoring, optional structured LLM analysis, resume version history, and PDF report export.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the system design, scoring model, data flow, and implementation boundaries.

```text
frontend/  React + TypeScript + Vite dashboard
backend/   FastAPI + SQLAlchemy + PyMuPDF/python-docx
samples/   Local resume and job-description fixtures
```

## Local setup

### Backend

Python 3.11 or newer is recommended.

```powershell
py -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
py -m pip install -r backend/requirements.txt
Copy-Item backend/.env.example backend/.env
py -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

The backend uses SQLite by default. Set `DATABASE_URL` for PostgreSQL and `OPENAI_API_KEY` to enable structured LLM analysis. Without an API key, ResumeIQ uses deterministic local matching and clearly labeled evidence-based fallback output.

API documentation is available at `http://localhost:8000/docs`.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Docker

```powershell
Copy-Item backend/.env.example backend/.env
docker compose up --build
```

## Main API endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/documents/parse`
- `POST /api/analyses`
- `POST /api/analyses/upload`
- `GET /api/analyses`
- `GET /api/analyses/{id}`
- `GET /api/analyses/{id}/export/pdf`

## Quality notes

- Overall scores use fixed published weights, not AI-generated scores.
- Missing evidence is distinguished from missing skills.
- Candidate facts are never invented.
- Optional LLM output is validated and merged with deterministic output.
- The recruiter section is explicitly identified as an AI simulation.
