from fastapi import APIRouter

from app.schemas import GenericMessage

router = APIRouter(prefix="/health", tags=["health"])


@router.get("", response_model=GenericMessage)
def health_check() -> GenericMessage:
    return GenericMessage(message="CareerIQ API is healthy")
