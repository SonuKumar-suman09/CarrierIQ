from __future__ import annotations

import csv
import re
from pathlib import Path
from typing import Iterable

from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.models import Certification, CodingScore, Company, Project, Resume, Student
from app.services.resume_analyzer import score_resume

STUDENT_NAME_KEYS = ("full_name", "name", "student_name")
EMAIL_KEYS = ("email", "student_email")
DEPARTMENT_KEYS = ("department", "branch", "stream")
CGPA_KEYS = ("cgpa", "grade_point_average", "gpa")
COMMUNICATION_KEYS = ("communication_score", "communication", "soft_skills_score")
ATTENDANCE_KEYS = ("attendance", "attendance_percentage")
RESUME_KEYS = ("resume_text", "resume", "raw_text")
SKILLS_KEYS = ("skills", "skillset", "technical_skills")
PROJECTS_KEYS = ("projects", "project_names", "project_titles")
CERT_KEYS = ("certifications", "certificates")
COMPANY_KEYS = ("company", "company_name", "hired_company")
ROLE_KEYS = ("target_role", "role", "job_role")


def _first_value(row: dict[str, str], keys: Iterable[str], default: str = "") -> str:
    for key in keys:
        value = row.get(key)
        if value is not None and str(value).strip():
            return str(value).strip()
    return default


def _split_items(value: str) -> list[str]:
    if not value:
        return []
    pieces = re.split(r"[|;,/]", value)
    return [piece.strip() for piece in pieces if piece.strip()]


def _to_float(value: str, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _to_int(value: str, default: int = 0) -> int:
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return default


def _find_dataset_file(dataset_path: str | Path) -> Path:
    root = Path(dataset_path)
    if root.is_file():
        return root

    csv_files = sorted(root.glob("**/*.csv"))
    if not csv_files:
        raise FileNotFoundError(f"No CSV file found under {root}")
    return csv_files[0]


def import_dataset(db: Session, dataset_path: str | Path) -> dict[str, int]:
    source_file = _find_dataset_file(dataset_path)

    imported_students = 0
    imported_resumes = 0
    imported_projects = 0
    imported_certifications = 0
    imported_companies = 0
    imported_coding_scores = 0

    existing_emails = {email for (email,) in db.query(Student.email).all()}
    existing_companies = {name for (name,) in db.query(Company.name).all()}

    with source_file.open(newline="", encoding="utf-8-sig") as handle:
        reader = csv.DictReader(handle)
        for index, row in enumerate(reader, start=1):
            name = _first_value(row, STUDENT_NAME_KEYS, default=f"Student {index}")
            email = _first_value(row, EMAIL_KEYS, default=f"student{index}@careeriq.local").lower()
            if email in existing_emails:
                continue

            cgpa = _to_float(_first_value(row, CGPA_KEYS))
            communication_score = _to_float(_first_value(row, COMMUNICATION_KEYS))
            attendance = _to_float(_first_value(row, ATTENDANCE_KEYS))
            department = _first_value(row, DEPARTMENT_KEYS, default="Unknown")
            resume_text = _first_value(row, RESUME_KEYS, default="")
            skills = _split_items(_first_value(row, SKILLS_KEYS, default=""))
            project_names = _split_items(_first_value(row, PROJECTS_KEYS, default=""))
            certifications = _split_items(_first_value(row, CERT_KEYS, default=""))
            company_name = _first_value(row, COMPANY_KEYS, default="")
            role = _first_value(row, ROLE_KEYS, default="Software Engineer")
            dsa_score = _to_float(row.get("dsa_score", row.get("dsa", 0.0)))
            aptitude_score = _to_float(row.get("aptitude_score", row.get("aptitude", 0.0)))
            resume_score = score_resume(resume_text or " ".join(skills)).get("resume_score", 0.0)

            student = Student(
                student_code=f"DS-{index:06d}",
                full_name=name,
                email=email,
                password_hash=get_password_hash("ChangeMe@123"),
                department=department,
                cgpa=cgpa,
                communication_score=communication_score,
                attendance=attendance,
            )
            db.add(student)
            db.flush()
            existing_emails.add(email)
            imported_students += 1

            if resume_text:
                db.add(
                    Resume(
                        student_id=student.id,
                        raw_text=resume_text,
                        extracted_skills=skills,
                        education=[],
                        projects=project_names,
                        certifications=certifications,
                        experience=[],
                        resume_score=resume_score,
                        parsed_summary=f"Imported from {source_file.name}",
                    )
                )
                imported_resumes += 1

            for project_name in project_names:
                db.add(
                    Project(
                        student_id=student.id,
                        title=project_name,
                        description="Imported from dataset",
                        technologies=skills[:5],
                        impact_score=min(100.0, resume_score),
                    )
                )
                imported_projects += 1

            for cert_name in certifications:
                db.add(
                    Certification(
                        student_id=student.id,
                        name=cert_name,
                        issuer="Dataset import",
                        level="intermediate",
                        verified=False,
                    )
                )
                imported_certifications += 1

            db.add(
                CodingScore(
                    student_id=student.id,
                    problems_solved=_to_int(row.get("problems_solved", 0)),
                    easy_solved=_to_int(row.get("easy_solved", 0)),
                    medium_solved=_to_int(row.get("medium_solved", 0)),
                    hard_solved=_to_int(row.get("hard_solved", 0)),
                    accuracy=_to_float(row.get("accuracy", 0.0)),
                    avg_time_minutes=_to_float(row.get("avg_time_minutes", 0.0)),
                    weekly_growth=_to_float(row.get("weekly_growth", 0.0)),
                )
            )
            imported_coding_scores += 1

            if company_name and company_name not in existing_companies:
                db.add(
                    Company(
                        name=company_name,
                        role=role,
                        min_cgpa=max(cgpa - 0.5, 0.0),
                        required_skills=skills[:8],
                        sectors=[department],
                        package_low=4.0,
                        package_high=20.0,
                    )
                )
                existing_companies.add(company_name)
                imported_companies += 1

    db.commit()
    return {
        "students": imported_students,
        "resumes": imported_resumes,
        "projects": imported_projects,
        "certifications": imported_certifications,
        "companies": imported_companies,
        "coding_scores": imported_coding_scores,
    }
