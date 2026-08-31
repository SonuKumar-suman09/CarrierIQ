from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import create_access_token, get_password_hash, verify_password
from app.deps import get_current_student, get_db
from app.models import Student
from app.schemas import StudentCreate, StudentLogin, StudentRead, Token

router = APIRouter(prefix="/auth", tags=["auth"])
settings = get_settings()


def _build_student_code(db: Session) -> str:
    count = db.query(Student).count() + 1
    return f"CIQ-{count:05d}"


@router.post("/register", response_model=StudentRead, status_code=status.HTTP_201_CREATED)
def register_student(payload: StudentCreate, db: Session = Depends(get_db)) -> Student:
    existing_student = db.query(Student).filter(Student.email == payload.email).first()
    if existing_student:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    student = Student(
        student_code=_build_student_code(db),
        full_name=payload.full_name,
        email=payload.email,
        password_hash=get_password_hash(payload.password),
        department=payload.department,
        cgpa=payload.cgpa,
        communication_score=payload.communication_score,
        attendance=payload.attendance,
    )
    db.add(student)
    db.commit()
    db.refresh(student)
    return student


@router.post("/login", response_model=Token)
def login_student(payload: StudentLogin, db: Session = Depends(get_db)) -> Token:
    student = db.query(Student).filter(Student.email == payload.email).first()
    if student is None or not verify_password(payload.password, student.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    access_token = create_access_token(
        subject=student.email,
        expires_delta=timedelta(minutes=settings.access_token_expire_minutes),
        extra_claims={"student_id": student.id, "student_code": student.student_code},
    )
    return Token(access_token=access_token)


@router.get("/me", response_model=StudentRead)
def read_me(student: Student = Depends(get_current_student)) -> Student:
    return student
