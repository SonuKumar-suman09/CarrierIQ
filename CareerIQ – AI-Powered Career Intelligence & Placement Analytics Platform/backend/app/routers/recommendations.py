from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import Company, Recommendation, Student
from app.schemas import CompanyRecommendationRequest, CompanyRecommendationResponse, CompanyRecommendationItem
from app.services.company_recommendation import recommend_companies

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.post("/companies", response_model=CompanyRecommendationResponse)
def recommend_company_matches(payload: CompanyRecommendationRequest, db: Session = Depends(get_db)) -> CompanyRecommendationResponse:
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    recommendation_data = recommend_companies(payload.model_dump())
    items = []
    for item in recommendation_data["recommendations"]:
        recommendation = Recommendation(
            student_id=payload.student_id,
            company_name=item["company_name"],
            eligibility_score=item["eligibility_score"],
            reason=item["reason"],
        )
        db.add(recommendation)
        items.append(CompanyRecommendationItem(**item))

    db.commit()
    return CompanyRecommendationResponse(student_id=payload.student_id, recommendations=items)


@router.get("/companies", response_model=list[str])
def list_companies(db: Session = Depends(get_db)) -> list[str]:
    return [company.name for company in db.query(Company).order_by(Company.name.asc()).all()]
