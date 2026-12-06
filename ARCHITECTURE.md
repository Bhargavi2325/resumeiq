# ResumeIQ Architecture

## Product shape

ResumeIQ is a monorepo containing a React/TypeScript client and a FastAPI backend. The backend owns document parsing, authentication, structured AI calls, deterministic scoring, version history, and report generation. The frontend provides the complete analysis and editing experience.

## Data flow

1. **Ingest**: upload PDF/DOCX or enter text. Files are parsed locally with PyMuPDF or python-docx.
2. **Extract**: normalize resume sections and job requirements into typed JSON.
3. **Match**: use semantic similarity, evidence extraction, and explicit requirement matching.
4. **Score**: calculate dimension and overall scores with fixed, documented weights.
5. **Advise**: generate gap roadmaps, rewrites, recruiter simulation, and application strategy.
6. **Persist**: save immutable originals and editable analysis versions.
7. **Export**: produce JSON, text, PDF, or DOCX reports.

## Repository layout

```text
backend/
  app/
    api/routes.py
    core/
      auth.py
      config.py
      scoring.py
    services/
      ai.py
      documents.py
      analysis.py
      export.py
    database.py
    models.py
    schemas.py
  tests/
frontend/
  src/
    components/
    pages/
    lib/
docs/
samples/
```

## Scoring model

The initial weights are:

| Dimension | Weight |
|---|---:|
| Technical competency | 25% |
| Experience relevance | 20% |
| Project relevance | 15% |
| Required tools | 12% |
| Education eligibility | 8% |
| Domain knowledge | 8% |
| Practical implementation | 7% |
| Communication and soft skills | 5% |

Dimension scores are 0-100. A requirement is green at 80 or above, yellow from 50-79, and red below 50. The overall score is the weighted average. Eligibility gates are visible as explanations rather than automatic binary rejection.

## AI boundary

The application never invents candidate facts. Resume and job facts are supplied to a structured LLM prompt only after local parsing and extraction. Every provider response is validated against a Pydantic schema. Missing provider credentials trigger a deterministic local fallback; API keys remain server-side only.

## Security and privacy

- JWT bearer authentication with password hashing.
- SQLite for local development and PostgreSQL for deployment.
- Uploaded files are stored outside the public frontend directory.
- CORS, size limits, input validation, and dependency-backed parsing.
- No third-party resume upload in the default configuration.
