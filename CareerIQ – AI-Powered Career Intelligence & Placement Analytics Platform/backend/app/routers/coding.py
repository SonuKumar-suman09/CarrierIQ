from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import CodingScore, Student
from app.schemas import CodingScoreRead, CodingScoreUpsert

router = APIRouter(prefix="/coding", tags=["coding"])


@router.post("/scores", response_model=CodingScoreRead)
def upsert_coding_score(payload: CodingScoreUpsert, db: Session = Depends(get_db)) -> CodingScore:
    student_id = payload.student_id
    student = db.query(Student).filter(Student.id == student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    coding_score = db.query(CodingScore).filter(CodingScore.student_id == student_id).first()
    if coding_score is None:
        coding_score = CodingScore(student_id=student_id)
        db.add(coding_score)

    for field, value in payload.model_dump(exclude={"student_id"}).items():
        setattr(coding_score, field, value)

    db.commit()
    db.refresh(coding_score)
    return coding_score


@router.get("/dashboard/{student_id}")
def coding_dashboard(student_id: int, db: Session = Depends(get_db)) -> dict:
    coding_score = db.query(CodingScore).filter(CodingScore.student_id == student_id).first()
    if coding_score is None:
        return {
            "student_id": student_id,
            "problems_solved": 0,
            "accuracy": 0.0,
            "weekly_growth": 0.0,
            "difficulty_breakdown": {"easy": 0, "medium": 0, "hard": 0},
        }

    return {
        "student_id": student_id,
        "problems_solved": coding_score.problems_solved,
        "accuracy": coding_score.accuracy,
        "weekly_growth": coding_score.weekly_growth,
        "difficulty_breakdown": {
            "easy": coding_score.easy_solved,
            "medium": coding_score.medium_solved,
            "hard": coding_score.hard_solved,
        },
    }
