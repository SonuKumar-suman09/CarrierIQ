from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import LearningRoadmap, Student
from app.schemas import SkillGapRequest, SkillGapResponse
from app.services.skill_gap import generate_skill_gap

router = APIRouter(prefix="/roadmaps", tags=["roadmaps"])


@router.post("/skill-gap", response_model=SkillGapResponse)
def create_skill_gap_roadmap(payload: SkillGapRequest, db: Session = Depends(get_db)) -> SkillGapResponse:
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    roadmap_data = generate_skill_gap(payload.target_role, payload.skills)
    record = LearningRoadmap(
        student_id=payload.student_id,
        target_role=payload.target_role,
        missing_skills=roadmap_data["missing_skills"],
        roadmap=roadmap_data["roadmap"],
        progress_score=roadmap_data["progress_score"],
    )
    db.add(record)
    db.commit()
    return SkillGapResponse(**roadmap_data)
