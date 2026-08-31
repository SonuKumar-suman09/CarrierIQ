from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import Resume, Student
from app.schemas import ResumeAnalyzeRequest, ResumeRead
from app.services.resume_analyzer import score_resume

router = APIRouter(prefix="/resumes", tags=["resumes"])


@router.post("/analyze", response_model=ResumeRead)
def analyze_resume(payload: ResumeAnalyzeRequest, db: Session = Depends(get_db)) -> Resume:
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    analysis = score_resume(payload.raw_text)
    resume = Resume(
        student_id=payload.student_id,
        raw_text=payload.raw_text,
        extracted_skills=analysis["extracted_skills"],
        education=analysis["education"],
        projects=analysis["projects"],
        certifications=analysis["certifications"],
        experience=analysis["experience"],
        resume_score=analysis["resume_score"],
        parsed_summary=analysis["parsed_summary"],
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume
