from __future__ import annotations

from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.models import Assessment, CodingScore, Company, InterviewHistory, PlacementPrediction, Recommendation, Resume, Skill, Student
from app.services.interview_analytics import analyze_interview
from app.services.placement_prediction import predict_placement_probability
from app.services.resume_analyzer import score_resume
from app.services.skill_gap import generate_skill_gap

DEFAULT_COMPANIES = [
    {"name": "TCS", "role": "Software Engineer", "min_cgpa": 6.5, "required_skills": ["c++", "dsa", "sql"], "package_low": 3.5, "package_high": 7.0},
    {"name": "Infosys", "role": "Software Engineer", "min_cgpa": 6.0, "required_skills": ["java", "sql", "oop"], "package_low": 4.0, "package_high": 8.0},
    {"name": "Accenture", "role": "Associate Software Engineer", "min_cgpa": 6.5, "required_skills": ["python", "sql", "communication"], "package_low": 4.5, "package_high": 9.0},
    {"name": "Amazon", "role": "SDE", "min_cgpa": 7.5, "required_skills": ["dsa", "system design", "python"], "package_low": 18.0, "package_high": 35.0},
    {"name": "Microsoft", "role": "SDE", "min_cgpa": 8.0, "required_skills": ["dsa", "system design", "oop"], "package_low": 20.0, "package_high": 40.0},
]

DEFAULT_STUDENTS = [
    {
        "student_code": "DS-001001",
        "full_name": "Sonu Kumar",
        "email": "sonu.kumar@careeriq.local",
        "department": "Computer Science",
        "cgpa": 8.9,
        "communication_score": 86,
        "attendance": 96,
        "resume_text": "Education B.Tech Computer Science. Built enterprise AI analytics dashboards and production-grade FastAPI services. Experience in software engineering, data pipelines, and product strategy. Skills Python SQL React Docker FastAPI Machine Learning.",
        "coding": {"problems_solved": 212, "easy_solved": 132, "medium_solved": 63, "hard_solved": 17, "accuracy": 91, "avg_time_minutes": 16, "weekly_growth": 8},
    },
    {
        "student_code": "DS-001002",
        "full_name": "Suman",
        "email": "suman@careeriq.local",
        "department": "Artificial Intelligence",
        "cgpa": 8.4,
        "communication_score": 81,
        "attendance": 92,
        "resume_text": "Education B.Tech Artificial Intelligence. Built placement intelligence dashboards and NLP-assisted recruiter tools. Skills Python SQL Power BI TensorFlow Deep Learning. Internship experience in analytics and automation.",
        "coding": {"problems_solved": 178, "easy_solved": 114, "medium_solved": 49, "hard_solved": 15, "accuracy": 85, "avg_time_minutes": 20, "weekly_growth": 6},
    },
    {
        "student_code": "DS-001003",
        "full_name": "Ram Kumar",
        "email": "ram.kumar@careeriq.local",
        "department": "Electronics and Communication",
        "cgpa": 7.8,
        "communication_score": 78,
        "attendance": 89,
        "resume_text": "Education Electronics and Communication. Developed embedded and backend systems with strong problem-solving focus. Skills Java OOP SQL Linux Embedded Systems. Internship experience in product support and operations.",
        "coding": {"problems_solved": 146, "easy_solved": 94, "medium_solved": 39, "hard_solved": 13, "accuracy": 78, "avg_time_minutes": 24, "weekly_growth": 4},
    },
    {
        "student_code": "DS-001004",
        "full_name": "Shakti Kumar",
        "email": "shakti.kumar@careeriq.local",
        "department": "Mechanical Engineering",
        "cgpa": 8.1,
        "communication_score": 83,
        "attendance": 90,
        "resume_text": "Education Mechanical Engineering. Built simulation and analytics workflows for process optimization. Skills Python SQL MATLAB CAD. Internship experience in operations planning and industrial automation.",
        "coding": {"problems_solved": 160, "easy_solved": 102, "medium_solved": 44, "hard_solved": 14, "accuracy": 82, "avg_time_minutes": 22, "weekly_growth": 5},
    },
]


def seed_defaults(db: Session) -> None:
    db.query(Assessment).delete(synchronize_session=False)
    db.query(CodingScore).delete(synchronize_session=False)
    db.query(InterviewHistory).delete(synchronize_session=False)
    db.query(Recommendation).delete(synchronize_session=False)
    db.query(PlacementPrediction).delete(synchronize_session=False)
    db.query(Resume).delete(synchronize_session=False)
    db.query(Skill).delete(synchronize_session=False)
    db.query(Company).delete(synchronize_session=False)
    db.query(Student).delete(synchronize_session=False)
    db.commit()

    for company_data in DEFAULT_COMPANIES:
        db.add(Company(**company_data))
    db.commit()

    now = datetime.utcnow()
    for index, student_data in enumerate(DEFAULT_STUDENTS, start=1):
        student = Student(
            student_code=student_data["student_code"],
            full_name=student_data["full_name"],
            email=student_data["email"],
            password_hash=get_password_hash("ChangeMe@123"),
            department=student_data["department"],
            cgpa=student_data["cgpa"],
            communication_score=student_data["communication_score"],
            attendance=student_data["attendance"],
            is_active=True,
        )
        db.add(student)
        db.flush()

        analysis = score_resume(student_data["resume_text"])
        skills = analysis["extracted_skills"]
        project_names = [f"{student.full_name} Portal", f"{student.full_name} Analytics"]
        certifications = ["AWS Cloud Practitioner"] if index != 2 else ["Google Data Analytics"]

        db.add(
            Resume(
                student_id=student.id,
                raw_text=student_data["resume_text"],
                extracted_skills=skills,
                education=[student.department],
                projects=project_names,
                certifications=certifications,
                experience=["Software engineering internship"],
                resume_score=analysis["resume_score"],
                parsed_summary=analysis["parsed_summary"],
                created_at=now - timedelta(days=index * 3),
                updated_at=now - timedelta(days=index * 3),
            )
        )

        for skill_name in skills:
            db.add(Skill(student_id=student.id, skill_name=skill_name, proficiency=82.0, source="resume"))

        for project_name in project_names:
            db.add(
                PlacementPrediction(
                    student_id=student.id,
                    probability=predict_placement_probability(
                        {
                            "cgpa": student.cgpa,
                            "dsa_score": student_data["coding"]["medium_solved"],
                            "aptitude_score": 78 + index,
                            "communication_score": student.communication_score,
                            "resume_score": analysis["resume_score"],
                            "projects": len(project_names),
                            "certifications": len(certifications),
                            "internship": True,
                            "attendance": student.attendance,
                        }
                    )["probability"],
                    label="Placed" if index != 3 else "Likely",
                    model_name="heuristic-logistic-v1",
                    feature_snapshot={"project": project_name},
                    predicted_at=now - timedelta(days=index),
                    created_at=now - timedelta(days=index),
                    updated_at=now - timedelta(days=index),
                )
            )

        recommendation_data = recommend_companies_for_seed(student, analysis["resume_score"], skills, len(project_names))
        for rank, recommendation in enumerate(recommendation_data, start=1):
            db.add(
                Recommendation(
                    student_id=student.id,
                    company_name=recommendation["company_name"],
                    eligibility_score=recommendation["eligibility_score"],
                    reason=recommendation["reason"],
                    recommended_at=now - timedelta(days=rank),
                    created_at=now - timedelta(days=rank),
                    updated_at=now - timedelta(days=rank),
                )
            )

        interview = analyze_interview(
            {
                "interview_type": "technical" if index != 2 else "hr",
                "weak_areas": ["dsa", "communication"] if index == 3 else ["dsa"],
                "coding_topics": skills[:4],
                "communication_score": student.communication_score,
                "resume_score": analysis["resume_score"],
            }
        )
        db.add(
            InterviewHistory(
                student_id=student.id,
                interview_type="technical" if index != 2 else "hr",
                performance_score=interview["performance_score"],
                questions=interview["question_suggestions"],
                weak_areas=interview["weak_areas"],
                created_at=now - timedelta(days=index * 2),
                updated_at=now - timedelta(days=index * 2),
            )
        )

        db.add(
            CodingScore(
                student_id=student.id,
                problems_solved=student_data["coding"]["problems_solved"],
                easy_solved=student_data["coding"]["easy_solved"],
                medium_solved=student_data["coding"]["medium_solved"],
                hard_solved=student_data["coding"]["hard_solved"],
                accuracy=student_data["coding"]["accuracy"],
                avg_time_minutes=student_data["coding"]["avg_time_minutes"],
                weekly_growth=student_data["coding"]["weekly_growth"],
            )
        )

        for offset, assessment_type in enumerate(["Aptitude", "Coding", "Problem Solving"], start=1):
            db.add(
                Assessment(
                    student_id=student.id,
                    assessment_type=assessment_type,
                    score=78 + index * 3 + offset,
                    max_score=100,
                    attempts=1,
                    completed_at=now - timedelta(days=index + offset),
                )
            )

    db.commit()


def recommend_companies_for_seed(student: Student, resume_score: float, skills: list[str], projects: int) -> list[dict[str, object]]:
    from app.services.company_recommendation import recommend_companies

    return recommend_companies(
        {
            "cgpa": student.cgpa,
            "skills": skills,
            "resume_score": resume_score,
            "projects": projects,
            "internships": 1,
        }
    )["recommendations"]
