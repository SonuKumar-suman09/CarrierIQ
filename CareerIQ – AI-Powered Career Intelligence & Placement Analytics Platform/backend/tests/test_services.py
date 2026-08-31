from app.services.company_recommendation import recommend_companies
from app.services.interview_analytics import analyze_interview
from app.services.placement_prediction import predict_placement_probability
from app.services.resume_analyzer import score_resume
from app.services.skill_gap import generate_skill_gap


def test_resume_scoring_returns_skills() -> None:
    result = score_resume(
        """
        Education
        Project: built a FastAPI resume analyzer with React dashboard.
        Experience: internship in software development.
        Skills: Python, SQL, React, Docker
        """
    )
    assert result["resume_score"] > 0
    assert "python" in result["extracted_skills"]


def test_skill_gap_marks_missing_items() -> None:
    result = generate_skill_gap("Software Engineer", ["c++", "sql"])
    assert "dsa" in result["missing_skills"]
    assert result["roadmap"]


def test_prediction_probability_is_bounded() -> None:
    result = predict_placement_probability(
        {
            "cgpa": 8.6,
            "dsa_score": 82,
            "aptitude_score": 76,
            "communication_score": 81,
            "resume_score": 84,
            "projects": 4,
            "certifications": 2,
            "internship": True,
            "attendance": 95,
        }
    )
    assert 0 <= result["probability"] <= 100
    assert result["label"] in {"Placed", "Likely", "At Risk"}


def test_recommendation_engine_returns_matches() -> None:
    result = recommend_companies(
        {"cgpa": 8.0, "skills": ["dsa", "sql", "python"], "resume_score": 80, "projects": 3, "internships": 1}
    )
    assert result["recommendations"]


def test_recommendation_engine_trims_skills() -> None:
    result = recommend_companies(
        {"cgpa": 8.0, "skills": [" DSA ", " SQL ", " Python "], "resume_score": 80, "projects": 3, "internships": 1}
    )
    assert result["recommendations"]
    assert any(item["company_name"] == "TCS" and item["eligibility_score"] >= 60 for item in result["recommendations"])


def test_interview_analysis_returns_questions() -> None:
    result = analyze_interview({"interview_type": "technical", "weak_areas": ["dsa"], "resume_score": 72, "communication_score": 68})
    assert result["question_suggestions"]
    assert "arrays" in result["topics_to_practice"]


def test_interview_analysis_normalizes_inputs() -> None:
    result = analyze_interview(
        {"interview_type": " Technical ", "weak_areas": [" DSA ", " Communication "], "coding_topics": [" Arrays "], "resume_score": 72, "communication_score": 68}
    )
    assert result["question_suggestions"]
    assert "arrays" in result["topics_to_practice"]
    assert "self introduction" in result["topics_to_practice"]
