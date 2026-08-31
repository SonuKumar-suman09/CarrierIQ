from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import PlacementPrediction, Student
from app.schemas import PredictionRequest, PredictionResponse
from app.services.placement_prediction import predict_placement_probability

router = APIRouter(prefix="/predictions", tags=["predictions"])


@router.post("/placement", response_model=PredictionResponse)
def predict_placement(payload: PredictionRequest, db: Session = Depends(get_db)) -> PlacementPrediction:
    student = db.query(Student).filter(Student.id == payload.student_id).first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    prediction_data = predict_placement_probability(payload.model_dump())
    prediction = PlacementPrediction(student_id=payload.student_id, **prediction_data)
    db.add(prediction)
    db.commit()
    db.refresh(prediction)
    return prediction
