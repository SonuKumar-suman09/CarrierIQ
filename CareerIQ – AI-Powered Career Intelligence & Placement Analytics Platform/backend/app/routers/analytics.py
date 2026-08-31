from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import PlacementPrediction, Recommendation, Resume, Student
from app.schemas import InterviewAnalyticsRequest, InterviewAnalyticsResponse, DashboardMetrics
from app.services.dashboard import build_dashboard_metrics
from app.services.interview_analytics import analyze_interview

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.post("/interview", response_model=InterviewAnalyticsResponse)
def interview_analytics(payload: InterviewAnalyticsRequest) -> InterviewAnalyticsResponse:
    result = analyze_interview(payload.model_dump())
    return InterviewAnalyticsResponse(student_id=payload.student_id, **result)


@router.get("/dashboard", response_model=DashboardMetrics)
def dashboard_metrics(db: Session = Depends(get_db)) -> DashboardMetrics:
    students = [
        {
            "department": student.department,
            "cgpa": student.cgpa,
        }
        for student in db.query(Student).all()
    ]
    resumes = [
        {"resume_score": resume.resume_score, "extracted_skills": resume.extracted_skills or []}
        for resume in db.query(Resume).all()
    ]
    predictions = [{"label": prediction.label} for prediction in db.query(PlacementPrediction).all()]
    recommendations = [{"company_name": recommendation.company_name} for recommendation in db.query(Recommendation).all()]
    coding_scores = []

    metrics = build_dashboard_metrics(students, resumes, predictions, recommendations, coding_scores)
    return DashboardMetrics(**metrics)
