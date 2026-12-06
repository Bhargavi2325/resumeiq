import json

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..core.auth import create_access_token, get_current_user, hash_password, verify_password
from ..database import get_db
from ..models import Analysis, User
from ..schemas import AnalysisCreate, AnalysisSummary, Login, Report, Token, UserCreate, UserOut
from ..services.analysis import generate_report
from ..services.documents import extract_text, save_upload
from ..services.export import report_pdf

router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok", "service": "ResumeIQ"}


@router.post("/auth/register", response_model=UserOut)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    existing = db.scalar(select(User).where(User.email == payload.email))
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(
        email=str(payload.email),
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/auth/login", response_model=Token)
def login(payload: Login, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == str(payload.email)))
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"access_token": create_access_token(user.id), "token_type": "bearer"}


@router.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@router.post("/documents/parse")
async def parse_document(file: UploadFile = File(...), user: User = Depends(get_current_user)):
    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File exceeds the 10 MB limit")
    try:
        text = extract_text(file.filename or "resume", content)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    save_upload(file.filename or "resume", content)
    return {"filename": file.filename, "text": text}


@router.post("/analyses", response_model=Report)
def create_analysis(
    payload: AnalysisCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    report = generate_report(payload.resume_text, payload.job_description)
    analysis = Analysis(
        user_id=user.id,
        title=payload.title,
        original_resume_text=payload.resume_text,
        job_description=payload.job_description,
        report_json=report.model_dump_json(),
        compatibility_score=report.overall_score,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    report.analysis_id = analysis.id
    return report


@router.post("/analyses/upload", response_model=Report)
async def create_analysis_upload(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    title: str = Form("Resume Analysis"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    content = await resume.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File exceeds the 10 MB limit")
    try:
        resume_text = extract_text(resume.filename or "resume", content)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    save_upload(resume.filename or "resume", content)
    report = generate_report(resume_text, job_description)
    analysis = Analysis(
        user_id=user.id,
        title=title,
        original_resume_text=resume_text,
        job_description=job_description,
        report_json=report.model_dump_json(),
        compatibility_score=report.overall_score,
        original_filename=resume.filename or "",
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    report.analysis_id = analysis.id
    return report


@router.get("/analyses", response_model=list[AnalysisSummary])
def list_analyses(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(
        select(Analysis).where(Analysis.user_id == user.id).order_by(Analysis.created_at.desc())
    ).all()
    return rows


@router.get("/analyses/{analysis_id}", response_model=Report)
def get_analysis(
    analysis_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    analysis = db.get(Analysis, analysis_id)
    if analysis is None or analysis.user_id != user.id:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return Report.model_validate_json(analysis.report_json)


@router.get("/analyses/{analysis_id}/export/pdf")
def export_pdf(
    analysis_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    analysis = db.get(Analysis, analysis_id)
    if analysis is None or analysis.user_id != user.id:
        raise HTTPException(status_code=404, detail="Analysis not found")
    report = json.loads(analysis.report_json)
    content = report_pdf(report)
    return Response(
        content,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="resumeiq-analysis-{analysis_id}.pdf"'},
    )
