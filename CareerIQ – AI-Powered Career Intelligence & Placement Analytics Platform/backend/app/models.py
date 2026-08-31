from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from app.core.database import Base


class TimestampMixin:
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


class Student(Base, TimestampMixin):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    student_code = Column(String(50), unique=True, index=True, nullable=False)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    department = Column(String(100), nullable=True)
    cgpa = Column(Float, default=0.0)
    communication_score = Column(Float, default=0.0)
    attendance = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)

    resumes = relationship("Resume", back_populates="student", cascade="all, delete-orphan")


class Resume(Base, TimestampMixin):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    raw_text = Column(Text, nullable=False)
    extracted_skills = Column(JSON, default=list)
    education = Column(JSON, default=list)
    projects = Column(JSON, default=list)
    certifications = Column(JSON, default=list)
    experience = Column(JSON, default=list)
    resume_score = Column(Float, default=0.0)
    parsed_summary = Column(Text, default="")

    student = relationship("Student", back_populates="resumes")


class Skill(Base, TimestampMixin):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    skill_name = Column(String(100), nullable=False)
    proficiency = Column(Float, default=0.0)
    source = Column(String(50), default="resume")


class Project(Base, TimestampMixin):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    technologies = Column(JSON, default=list)
    impact_score = Column(Float, default=0.0)


class Company(Base, TimestampMixin):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)
    role = Column(String(120), nullable=False)
    min_cgpa = Column(Float, default=0.0)
    required_skills = Column(JSON, default=list)
    sectors = Column(JSON, default=list)
    package_low = Column(Float, default=0.0)
    package_high = Column(Float, default=0.0)
    hiring_stage = Column(String(60), default="open")


class Assessment(Base, TimestampMixin):
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    assessment_type = Column(String(60), nullable=False)
    score = Column(Float, default=0.0)
    max_score = Column(Float, default=100.0)
    attempts = Column(Integer, default=1)
    completed_at = Column(DateTime, nullable=True)


class CodingScore(Base, TimestampMixin):
    __tablename__ = "coding_scores"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    problems_solved = Column(Integer, default=0)
    easy_solved = Column(Integer, default=0)
    medium_solved = Column(Integer, default=0)
    hard_solved = Column(Integer, default=0)
    accuracy = Column(Float, default=0.0)
    avg_time_minutes = Column(Float, default=0.0)
    weekly_growth = Column(Float, default=0.0)


class PlacementPrediction(Base, TimestampMixin):
    __tablename__ = "placement_predictions"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    probability = Column(Float, default=0.0)
    label = Column(String(20), default="Uncertain")
    model_name = Column(String(80), default="heuristic-v1")
    feature_snapshot = Column(JSON, default=dict)
    predicted_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class Recommendation(Base, TimestampMixin):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    company_name = Column(String(120), nullable=False)
    eligibility_score = Column(Float, default=0.0)
    reason = Column(Text, nullable=False)
    recommended_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class InterviewHistory(Base, TimestampMixin):
    __tablename__ = "interview_history"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    interview_type = Column(String(60), nullable=False)
    performance_score = Column(Float, default=0.0)
    questions = Column(JSON, default=list)
    weak_areas = Column(JSON, default=list)


class LearningRoadmap(Base, TimestampMixin):
    __tablename__ = "learning_roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    target_role = Column(String(120), nullable=False)
    missing_skills = Column(JSON, default=list)
    roadmap = Column(JSON, default=list)
    progress_score = Column(Float, default=0.0)


class Certification(Base, TimestampMixin):
    __tablename__ = "certifications"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    name = Column(String(150), nullable=False)
    issuer = Column(String(150), nullable=True)
    level = Column(String(60), default="beginner")
    verified = Column(Boolean, default=False)


class Question(Base, TimestampMixin):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(Text, nullable=False)
    type = Column(String(50), nullable=False)  # aptitude, reasoning, verbal, programming, dsa, sql, technical, interview, hr
    topic = Column(String(100), nullable=False)
    subtopic = Column(String(100), nullable=True)
    difficulty = Column(String(30), default="Medium")  # Easy, Medium, Hard, Expert
    options = Column(JSON, default=list)
    correct_answer = Column(String(255), nullable=False)
    explanation = Column(Text, nullable=True)
    company_tags = Column(JSON, default=list)
    role_tags = Column(JSON, default=list)
    language = Column(String(50), nullable=True)


class QuestionAttempt(Base, TimestampMixin):
    __tablename__ = "question_attempts"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    question_id = Column(Integer, ForeignKey("questions.id", ondelete="CASCADE"), index=True, nullable=False)
    selected_option = Column(String(255), nullable=False)
    is_correct = Column(Boolean, default=False)
    time_taken_seconds = Column(Integer, default=0)


class Bookmark(Base, TimestampMixin):
    __tablename__ = "bookmarks"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    item_type = Column(String(50), nullable=False)  # question, coding, sql, company, interview
    item_id = Column(Integer, nullable=False)


class SqlProblem(Base, TimestampMixin):
    __tablename__ = "sql_problems"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    difficulty = Column(String(30), default="Medium")
    sample_schema = Column(JSON, default=dict)
    initial_query = Column(Text, nullable=True)
    solution_query = Column(Text, nullable=False)
    expected_output = Column(JSON, default=list)
    explanation = Column(Text, nullable=True)
    company_tags = Column(JSON, default=list)


class SqlAttempt(Base, TimestampMixin):
    __tablename__ = "sql_attempts"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), index=True, nullable=False)
    problem_id = Column(Integer, ForeignKey("sql_problems.id", ondelete="CASCADE"), index=True, nullable=False)
    submitted_query = Column(Text, nullable=False)
    passed = Column(Boolean, default=False)
    output_result = Column(JSON, default=list)

