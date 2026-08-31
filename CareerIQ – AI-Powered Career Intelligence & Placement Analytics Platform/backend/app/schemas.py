from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field, ConfigDict


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    sub: str | None = None


class StudentBase(BaseModel):
    full_name: str
    email: str
    department: str | None = None
    cgpa: float = 0.0
    communication_score: float = 0.0
    attendance: float = 0.0


class StudentCreate(StudentBase):
    password: str = Field(min_length=8)


class StudentLogin(BaseModel):
    email: str
    password: str



class StudentUpdate(BaseModel):
    full_name: str | None = None
    department: str | None = None
    cgpa: float | None = None
    communication_score: float | None = None
    attendance: float | None = None
    is_active: bool | None = None


class StudentRead(StudentBase):
    id: int
    student_code: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ResumeAnalyzeRequest(BaseModel):
    student_id: int
    raw_text: str
    target_role: str | None = None


class ResumeRead(BaseModel):
    id: int
    student_id: int
    raw_text: str
    extracted_skills: list[str]
    education: list[Any]
    projects: list[Any]
    certifications: list[Any]
    experience: list[Any]
    resume_score: float
    parsed_summary: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AssessmentCreate(BaseModel):
    student_id: int
    assessment_type: str
    score: float
    max_score: float = 100.0
    attempts: int = 1


class AssessmentRead(BaseModel):
    id: int
    student_id: int
    assessment_type: str
    score: float
    max_score: float
    attempts: int
    completed_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class CodingScoreUpsert(BaseModel):
    student_id: int
    problems_solved: int = 0
    easy_solved: int = 0
    medium_solved: int = 0
    hard_solved: int = 0
    accuracy: float = 0.0
    avg_time_minutes: float = 0.0
    weekly_growth: float = 0.0


class CodingScoreRead(BaseModel):
    student_id: int
    problems_solved: int
    easy_solved: int
    medium_solved: int
    hard_solved: int
    accuracy: float
    avg_time_minutes: float
    weekly_growth: float

    model_config = ConfigDict(from_attributes=True)


class SkillGapRequest(BaseModel):
    student_id: int
    target_role: str
    skills: list[str]


class SkillGapResponse(BaseModel):
    target_role: str
    present_skills: list[str]
    missing_skills: list[str]
    roadmap: list[dict[str, Any]]
    progress_score: float


class PredictionRequest(BaseModel):
    student_id: int
    cgpa: float
    dsa_score: float
    aptitude_score: float
    communication_score: float
    resume_score: float
    projects: int
    certifications: int
    internship: bool = False
    attendance: float = 0.0


class PredictionResponse(BaseModel):
    student_id: int
    probability: float
    label: str
    model_name: str
    feature_snapshot: dict[str, Any]


class CompanyRecommendationRequest(BaseModel):
    student_id: int
    cgpa: float
    skills: list[str]
    resume_score: float
    projects: int
    internships: int = 0
    target_role: str | None = None


class CompanyRecommendationItem(BaseModel):
    company_name: str
    role: str
    eligibility_score: float
    reason: str


class CompanyRecommendationResponse(BaseModel):
    student_id: int
    recommendations: list[CompanyRecommendationItem]


class InterviewAnalyticsRequest(BaseModel):
    student_id: int
    interview_type: str = "technical"
    coding_topics: list[str] = Field(default_factory=list)
    weak_areas: list[str] = Field(default_factory=list)
    communication_score: float = 0.0
    resume_score: float = 0.0


class InterviewAnalyticsResponse(BaseModel):
    student_id: int
    performance_score: float
    question_suggestions: list[str]
    weak_areas: list[str]
    topics_to_practice: list[str]


class DashboardMetrics(BaseModel):
    total_students: int
    placement_rate: float
    average_resume_score: float
    average_coding_score: float
    skill_distribution: dict[str, int]
    company_wise_selection: dict[str, int]
    department_analytics: dict[str, dict[str, float]]


class DashboardCountItem(BaseModel):
    name: str
    value: float


class DashboardTrendItem(BaseModel):
    month: str
    placed_students: int
    total_students: int
    placement_percentage: float


class DashboardDepartmentItem(BaseModel):
    department: str
    placed_students: int
    total_students: int
    placement_rate: float


class DashboardPackageItem(BaseModel):
    bucket: str
    count: int
    average_package: float


class DashboardOverviewResponse(BaseModel):
    total_students: int
    placed_students: int
    placement_percentage: float
    average_cgpa: float
    average_resume_score: float
    average_coding_score: float
    average_aptitude_score: float
    average_interview_score: float
    top_skills: list[DashboardCountItem]
    top_companies: list[DashboardCountItem]
    placement_trend: list[DashboardTrendItem]
    department_wise_placements: list[DashboardDepartmentItem]
    package_distribution: list[DashboardPackageItem]


class SkillGapDetailResponse(BaseModel):
    current_skills: list[str] = Field(default_factory=list)
    missing_skills: list[str] = Field(default_factory=list)
    recommended_courses: list[str] = Field(default_factory=list)
    learning_roadmap: list[str] = Field(default_factory=list)
    estimated_completion_days: int = 0


class ResumeAnalysisDetailResponse(BaseModel):
    resume_score: float
    skills: list[str] = Field(default_factory=list)
    experience: str = ""
    projects: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    strengths: list[str] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)


class PlacementPredictionDetailResponse(BaseModel):
    placement_probability: float
    predicted_company: str = ""
    expected_package: float = 0.0
    confidence: float = 0.0


class InterviewAnalyticsDetailResponse(BaseModel):
    technical_score: float
    communication_score: float
    problem_solving_score: float
    confidence_score: float
    weak_areas: list[str] = Field(default_factory=list)
    recommended_questions: list[str] = Field(default_factory=list)
    recommended_topics: list[str] = Field(default_factory=list)


class CodingWeeklyProgressItem(BaseModel):
    week: str
    value: float


class CodingAnalyticsDetailResponse(BaseModel):
    easy: int
    medium: int
    hard: int
    accuracy: float
    contest_rating: float
    weekly_progress: list[CodingWeeklyProgressItem] = Field(default_factory=list)


class CompanyRecommendationDetailResponse(BaseModel):
    recommended_companies: list[str] = Field(default_factory=list)
    eligibility_score: list[float] = Field(default_factory=list)
    missing_skills: list[list[str]] = Field(default_factory=list)
    priority_rank: list[int] = Field(default_factory=list)


class StudentProfileSummary(BaseModel):
    id: int
    student_code: str
    full_name: str
    department: str | None = None
    cgpa: float = 0.0
    communication_score: float = 0.0
    attendance: float = 0.0


class StudentProfileDetail(StudentProfileSummary):
    email: str
    is_active: bool
    created_at: datetime


class GenericMessage(BaseModel):
    message: str


class SimulatePredictionRequest(BaseModel):
    cgpa: float
    coding_score: float
    aptitude_score: float
    resume_score: float
    projects: int
    internship: bool = False
    attendance: float = 80.0


class SimulatePredictionResponse(BaseModel):
    placement_probability: float
    predicted_company: str
    expected_package: float
    confidence: float
    tier: str
    recommendations: list[str]


class ExecuteCodeRequest(BaseModel):
    student_id: int
    language: str = "python"
    problem_id: str
    code: str


class ExecuteCodeResponse(BaseModel):
    success: bool
    output: str
    runtime_ms: float
    tests_passed: int
    total_tests: int
    updated_coding_score: CodingAnalyticsDetailResponse


class EvaluateInterviewRequest(BaseModel):
    student_id: int
    role: str
    topic: str
    question: str
    user_answer: str


class EvaluateInterviewResponse(BaseModel):
    overall_score: float
    technical_score: float
    communication_score: float
    problem_solving_score: float
    confidence_score: float
    feedback: str
    strengths: list[str]
    improvements: list[str]
    suggested_followup: str


class LiveFeedEvent(BaseModel):
    id: str
    timestamp: str
    student_name: str
    event_type: str
    description: str
    badge_tone: str

