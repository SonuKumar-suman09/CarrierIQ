from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import Company, Resume, Student
from app.schemas import DashboardMetrics
from app.services.dashboard import build_dashboard_metrics

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/overview", response_model=DashboardMetrics)
def admin_overview(db: Session = Depends(get_db)) -> DashboardMetrics:
    students = [
        {"department": student.department, "cgpa": student.cgpa}
        for student in db.query(Student).all()
    ]
    resumes = [
        {"resume_score": resume.resume_score, "extracted_skills": resume.extracted_skills or []}
        for resume in db.query(Resume).all()
    ]
    recommendations = []
    predictions = []
    coding_scores = []
    metrics = build_dashboard_metrics(students, resumes, predictions, recommendations, coding_scores)
    return DashboardMetrics(**metrics)


@router.get("/companies", response_model=list[str])
def admin_companies(db: Session = Depends(get_db)) -> list[str]:
    return [company.name for company in db.query(Company).order_by(Company.name.asc()).all()]
