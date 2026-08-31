from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import Assessment, Student
from app.schemas import AssessmentCreate, AssessmentRead, GenericMessage

router = APIRouter(prefix="/assessments", tags=["assessments"])


@router.post("", response_model=AssessmentRead)
def create_assessment(payload: AssessmentCreate, db: Session = Depends(get_db)) -> Assessment:
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    assessment = Assessment(
        student_id=payload.student_id,
        assessment_type=payload.assessment_type,
        score=payload.score,
        max_score=payload.max_score,
        attempts=payload.attempts,
        completed_at=datetime.utcnow(),
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)
    return assessment


@router.post("/readiness", response_model=GenericMessage)
def evaluate_readiness(payload: AssessmentCreate) -> GenericMessage:
    ratio = payload.score / max(payload.max_score, 1)
    if ratio >= 0.8:
        verdict = "Placement ready"
    elif ratio >= 0.6:
        verdict = "Nearly ready"
    else:
        verdict = "Needs focused preparation"
    return GenericMessage(message=f"{verdict}. Assessment score: {round(ratio * 100, 2)}%")
