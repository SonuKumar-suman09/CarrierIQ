from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import Student, Resume
from app.schemas import (
    CodingAnalyticsDetailResponse,
    CompanyRecommendationDetailResponse,
    DashboardOverviewResponse,
    EvaluateInterviewRequest,
    EvaluateInterviewResponse,
    ExecuteCodeRequest,
    ExecuteCodeResponse,
    InterviewAnalyticsDetailResponse,
    LiveFeedEvent,
    PlacementPredictionDetailResponse,
    ResumeAnalysisDetailResponse,
    ResumeAnalyzeRequest,
    SimulatePredictionRequest,
    SimulatePredictionResponse,
    SkillGapDetailResponse,
    StudentCreate,
    StudentProfileDetail,
    StudentProfileSummary,
    StudentUpdate,
)
from app.services.live_api import (
    build_coding_detail,
    build_company_recommendation_detail,
    build_dashboard_overview,
    build_interview_detail,
    build_prediction_detail,
    build_public_student_profile,
    build_public_student_profiles,
    build_resume_analysis,
    build_skill_gap_detail,
    evaluate_mock_interview,
    execute_coding_submission,
    get_live_activity_feed,
    simulate_placement,
)
from app.services.resume_analyzer import score_resume

router = APIRouter(prefix="/api", tags=["public-api"])


@router.get("/dashboard", response_model=DashboardOverviewResponse, summary="Get dashboard analytics")
def get_dashboard(db: Session = Depends(get_db)) -> DashboardOverviewResponse:
    return DashboardOverviewResponse(**build_dashboard_overview(db))


@router.get(
    "/skills/gap/{student_id}",
    response_model=SkillGapDetailResponse,
    summary="Get student skill gap analysis",
)
def get_skill_gap(student_id: int, db: Session = Depends(get_db)) -> SkillGapDetailResponse:
    return SkillGapDetailResponse(**build_skill_gap_detail(db, student_id))


@router.get(
    "/resume/{student_id}",
    response_model=ResumeAnalysisDetailResponse,
    summary="Get student resume analysis",
)
def get_resume(student_id: int, db: Session = Depends(get_db)) -> ResumeAnalysisDetailResponse:
    return ResumeAnalysisDetailResponse(**build_resume_analysis(db, student_id))


@router.post(
    "/resume/analyze",
    response_model=ResumeAnalysisDetailResponse,
    summary="Live analyze custom resume text",
)
def analyze_custom_resume(payload: ResumeAnalyzeRequest, db: Session = Depends(get_db)) -> ResumeAnalysisDetailResponse:
    analysis = score_resume(payload.raw_text)
    resume = Resume(
        student_id=payload.student_id,
        raw_text=payload.raw_text,
        extracted_skills=analysis["extracted_skills"],
        education=analysis["education"],
        projects=analysis["projects"],
        certifications=analysis["certifications"],
        experience=analysis["experience"],
        resume_score=analysis["resume_score"],
        parsed_summary=analysis["parsed_summary"],
    )
    db.add(resume)
    db.commit()
    return ResumeAnalysisDetailResponse(**build_resume_analysis(db, payload.student_id))


@router.get(
    "/prediction/{student_id}",
    response_model=PlacementPredictionDetailResponse,
    summary="Get student placement prediction",
)
def get_prediction(student_id: int, db: Session = Depends(get_db)) -> PlacementPredictionDetailResponse:
    return PlacementPredictionDetailResponse(**build_prediction_detail(db, student_id))


@router.post(
    "/prediction/simulate",
    response_model=SimulatePredictionResponse,
    summary="Simulate placement prediction with live parameters",
)
def simulate_prediction(payload: SimulatePredictionRequest) -> SimulatePredictionResponse:
    result = simulate_placement(payload.model_dump())
    return SimulatePredictionResponse(**result)


@router.get(
    "/interview/{student_id}",
    response_model=InterviewAnalyticsDetailResponse,
    summary="Get student interview analytics",
)
def get_interview(student_id: int, db: Session = Depends(get_db)) -> InterviewAnalyticsDetailResponse:
    return InterviewAnalyticsDetailResponse(**build_interview_detail(db, student_id))


@router.post(
    "/interview/evaluate",
    response_model=EvaluateInterviewResponse,
    summary="Evaluate mock interview answer in real-time",
)
def evaluate_interview(payload: EvaluateInterviewRequest, db: Session = Depends(get_db)) -> EvaluateInterviewResponse:
    res = evaluate_mock_interview(
        db,
        student_id=payload.student_id,
        role=payload.role,
        topic=payload.topic,
        question=payload.question,
        user_answer=payload.user_answer,
    )
    return EvaluateInterviewResponse(**res)


@router.get(
    "/coding/{student_id}",
    response_model=CodingAnalyticsDetailResponse,
    summary="Get student coding analytics",
)
def get_coding(student_id: int, db: Session = Depends(get_db)) -> CodingAnalyticsDetailResponse:
    return CodingAnalyticsDetailResponse(**build_coding_detail(db, student_id))


@router.post(
    "/coding/execute",
    response_model=ExecuteCodeResponse,
    summary="Execute code submission in sandbox",
)
def execute_code(payload: ExecuteCodeRequest, db: Session = Depends(get_db)) -> ExecuteCodeResponse:
    res = execute_coding_submission(
        db,
        student_id=payload.student_id,
        language=payload.language,
        problem_id=payload.problem_id,
        code=payload.code,
    )
    return ExecuteCodeResponse(**res)


@router.get(
    "/recommendation/{student_id}",
    response_model=CompanyRecommendationDetailResponse,
    summary="Get student company recommendations",
)
def get_recommendation(student_id: int, db: Session = Depends(get_db)) -> CompanyRecommendationDetailResponse:
    return CompanyRecommendationDetailResponse(**build_company_recommendation_detail(db, student_id))


@router.get(
    "/live-feed",
    response_model=list[LiveFeedEvent],
    summary="Get live real-time activity feed",
)
def get_live_feed(db: Session = Depends(get_db)) -> list[LiveFeedEvent]:
    return [LiveFeedEvent(**item) for item in get_live_activity_feed(db)]


@router.get(
    "/students",
    response_model=list[StudentProfileSummary],
    summary="List public student profiles",
)
def get_students(db: Session = Depends(get_db)) -> list[StudentProfileSummary]:
    return [StudentProfileSummary(**student) for student in build_public_student_profiles(db)]


@router.post(
    "/students",
    response_model=StudentProfileDetail,
    summary="Create student profile",
)
def create_student(payload: StudentCreate, db: Session = Depends(get_db)) -> StudentProfileDetail:
    import uuid
    code = f"STU-{uuid.uuid4().hex[:6].upper()}"
    student = Student(
        student_code=code,
        full_name=payload.full_name,
        email=payload.email,
        hashed_password="hashed_placeholder",
        department=payload.department or "Computer Science",
        cgpa=payload.cgpa,
        communication_score=payload.communication_score,
        attendance=payload.attendance,
    )
    db.add(student)
    db.commit()
    db.refresh(student)
    return StudentProfileDetail(**build_public_student_profile(db, student.id))


@router.put(
    "/students/{student_id}",
    response_model=StudentProfileDetail,
    summary="Update student profile",
)
def update_student(student_id: int, payload: StudentUpdate, db: Session = Depends(get_db)) -> StudentProfileDetail:
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    for k, v in payload.model_dump(exclude_unset=True).items():
        if v is not None:
            setattr(student, k, v)

    db.commit()
    db.refresh(student)
    return StudentProfileDetail(**build_public_student_profile(db, student.id))


@router.get(
    "/students/{student_id}",
    response_model=StudentProfileDetail,
    summary="Get a public student profile",
)
def get_student(student_id: int, db: Session = Depends(get_db)) -> StudentProfileDetail:
    student = build_public_student_profile(db, student_id)
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return StudentProfileDetail(**student)


# 📍 3000+ QUESTION BANK ENDPOINTS
@router.get("/questions", summary="Get paginated practice questions")
def get_questions(
    page: int = 1,
    limit: int = 20,
    type: str | None = None,
    difficulty: str | None = None,
    company: str | None = None,
    search: str | None = None,
):
    from app.services.question_bank import get_all_questions

    all_q = get_all_questions()

    if type and type != "all":
        all_q = [q for q in all_q if q["type"] == type]
    if difficulty and difficulty != "all":
        all_q = [q for q in all_q if q["difficulty"].lower() == difficulty.lower()]
    if company and company != "all":
        all_q = [q for q in all_q if company.lower() in [c.lower() for c in q["company_tags"]]]
    if search:
        s = search.lower()
        all_q = [q for q in all_q if s in q["question"].lower() or s in q["topic"].lower()]

    total = len(all_q)
    start = (page - 1) * limit
    end = start + limit
    items = all_q[start:end]

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit if limit > 0 else 1,
    }


# In-Memory Wrong Questions Notebook Storage for candidate sessions
_WRONG_QUESTIONS_NOTEBOOK: dict[int, list[dict]] = {}

@router.post("/questions/attempt", summary="Submit a question attempt")
def submit_question_attempt(payload: dict):
    student_id = payload.get("student_id", 1)
    question_id = payload.get("question_id")
    selected_option = payload.get("selected_option")
    
    from app.services.question_bank import get_all_questions
    all_q = get_all_questions()
    q = next((item for item in all_q if item["id"] == question_id), None)

    if not q:
        raise HTTPException(status_code=404, detail="Question not found")

    is_correct = selected_option == q["correct_answer"]

    if not is_correct:
        if student_id not in _WRONG_QUESTIONS_NOTEBOOK:
            _WRONG_QUESTIONS_NOTEBOOK[student_id] = []
        if not any(item["question_id"] == question_id for item in _WRONG_QUESTIONS_NOTEBOOK[student_id]):
            _WRONG_QUESTIONS_NOTEBOOK[student_id].append({
                "question_id": question_id,
                "question": q["question"],
                "type": q["type"],
                "topic": q["topic"],
                "difficulty": q["difficulty"],
                "selected_option": selected_option,
                "correct_answer": q["correct_answer"],
                "explanation": q["explanation"],
                "attempted_at": "Just now",
            })

    return {
        "is_correct": is_correct,
        "correct_answer": q["correct_answer"],
        "explanation": q["explanation"],
        "saved_to_wrong_notebook": not is_correct,
    }


@router.get("/questions/wrong/{student_id}", summary="Get student's wrong questions notebook")
def get_wrong_questions(student_id: int):
    return _WRONG_QUESTIONS_NOTEBOOK.get(student_id, [])


# In-Memory Bookmarks Storage
_STUDENT_BOOKMARKS: dict[int, list[dict]] = {}

@router.get("/bookmarks/{student_id}", summary="Get candidate bookmarks")
def get_bookmarks(student_id: int):
    return _STUDENT_BOOKMARKS.get(student_id, [])


@router.post("/bookmarks", summary="Add or toggle candidate bookmark")
def toggle_bookmark(payload: dict):
    student_id = payload.get("student_id", 1)
    item = payload.get("item", {})
    
    if student_id not in _STUDENT_BOOKMARKS:
        _STUDENT_BOOKMARKS[student_id] = []

    exists = any(b.get("id") == item.get("id") for b in _STUDENT_BOOKMARKS[student_id])
    if exists:
        _STUDENT_BOOKMARKS[student_id] = [b for b in _STUDENT_BOOKMARKS[student_id] if b.get("id") != item.get("id")]
        bookmarked = False
    else:
        _STUDENT_BOOKMARKS[student_id].append(item)
        bookmarked = True

    return {"bookmarked": bookmarked, "bookmarks": _STUDENT_BOOKMARKS[student_id]}


# 📍 SQL PLAYGROUND ENDPOINTS
@router.get("/sql/problems", summary="Get SQL practice problem catalog")
def get_sql_problems():
    from app.services.sql_engine import DEFAULT_SQL_PROBLEMS
    return DEFAULT_SQL_PROBLEMS


@router.post("/sql/execute", summary="Execute user query against sandboxed SQL engine")
def execute_sql(payload: dict):
    user_query = payload.get("query", "")
    problem_id = payload.get("problem_id", 1)

    from app.services.sql_engine import DEFAULT_SQL_PROBLEMS, execute_sandboxed_sql
    prob = next((p for p in DEFAULT_SQL_PROBLEMS if p["id"] == problem_id), DEFAULT_SQL_PROBLEMS[0])

    res = execute_sandboxed_sql(user_query, prob["sample_schema"])
    return res


# 📍 RESUME-BASED INTERVIEW QUESTIONS
@router.get("/interview/resume-questions/{student_id}", summary="Generate technical interview questions based strictly on candidate resume")
def get_resume_interview_questions(student_id: int, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.student_id == student_id).order_by(Resume.created_at.desc()).first()
    
    if not resume or not resume.extracted_skills:
        return {
            "has_resume": False,
            "message": "Upload candidate resume to unlock evidence-backed technical & project interview questions.",
            "questions": [],
            "project_questions": [],
        }

    skills = resume.extracted_skills
    projects = resume.projects or []

    skill_questions = [
        {
            "skill": skill,
            "source": "✓ Found in Resume",
            "basic_question": f"Explain the core principles of {skill.capitalize()} and how you applied it in your projects.",
            "deep_question": f"What were the memory/performance trade-offs when optimizing your {skill.capitalize()} code?",
        }
        for skill in skills[:5]
    ]

    project_questions = [
        {
            "project": proj if isinstance(proj, str) else proj.get("title", "Portfolio Project"),
            "source": "✓ Found in Resume",
            "basic": f"Describe the architecture and primary user problem solved by {proj}.",
            "technical": f"What database schemas and backend APIs did you design for {proj}?",
            "deep_followup": f"If user load scaled 100x on {proj}, what bottleneck would fail first?",
        }
        for proj in projects[:3]
    ]

    return {
        "has_resume": True,
        "extracted_skills": skills,
        "skill_questions": skill_questions,
        "project_questions": project_questions,
    }
