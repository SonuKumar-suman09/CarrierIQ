from __future__ import annotations

from collections import Counter, defaultdict
from statistics import mean


def build_dashboard_metrics(students: list[dict], resumes: list[dict], predictions: list[dict], recommendations: list[dict], coding_scores: list[dict]) -> dict:
    total_students = len(students)
    placement_rate = round((sum(1 for prediction in predictions if prediction.get("label") == "Placed") / max(len(predictions), 1)) * 100, 2)
    average_resume_score = round(mean([float(resume.get("resume_score", 0.0)) for resume in resumes]) if resumes else 0.0, 2)
    average_coding_score = round(mean([float(score.get("accuracy", 0.0)) for score in coding_scores]) if coding_scores else 0.0, 2)

    skill_counter = Counter()
    for resume in resumes:
        skill_counter.update([skill.lower() for skill in resume.get("extracted_skills", [])])

    company_counter = Counter(rec.get("company_name") for rec in recommendations)

    department_bucket: dict[str, list[float]] = defaultdict(list)
    for student in students:
        department_bucket[student.get("department", "Unknown")].append(float(student.get("cgpa", 0.0)))

    department_analytics = {
        department: {"average_cgpa": round(mean(values), 2), "count": float(len(values))}
        for department, values in department_bucket.items()
    }

    return {
        "total_students": total_students,
        "placement_rate": placement_rate,
        "average_resume_score": average_resume_score,
        "average_coding_score": average_coding_score,
        "skill_distribution": dict(skill_counter.most_common(10)),
        "company_wise_selection": dict(company_counter.most_common(10)),
        "department_analytics": department_analytics,
    }
