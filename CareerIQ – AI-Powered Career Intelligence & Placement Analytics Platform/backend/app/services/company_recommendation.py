from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class CompanyProfile:
    name: str
    role: str
    min_cgpa: float
    skills: list[str]
    package_low: float
    package_high: float


COMPANIES = [
    CompanyProfile("TCS", "Software Engineer", 6.5, ["c++", "dsa", "sql", "communication"], 3.5, 7.0),
    CompanyProfile("Infosys", "Software Engineer", 6.0, ["java", "sql", "oop", "communication"], 4.0, 8.0),
    CompanyProfile("Accenture", "Associate Software Engineer", 6.5, ["python", "sql", "communication"], 4.5, 9.0),
    CompanyProfile("Amazon", "SDE", 7.5, ["dsa", "system design", "python", "java"], 18.0, 35.0),
    CompanyProfile("Microsoft", "SDE", 8.0, ["dsa", "system design", "oop", "sql"], 20.0, 40.0),
]


def recommend_companies(student_profile: dict) -> dict:
    student_skills = {str(skill).strip().lower() for skill in student_profile.get("skills", []) if str(skill).strip()}
    resume_score = float(student_profile.get("resume_score", 0.0))
    cgpa = float(student_profile.get("cgpa", 0.0))
    projects = float(student_profile.get("projects", 0))
    internships = float(student_profile.get("internships", 0))

    recommendations = []
    for company in COMPANIES:
        skill_overlap = len(student_skills.intersection(company.skills)) / max(len(company.skills), 1)
        academic_score = min(cgpa / max(company.min_cgpa, 1.0), 1.2)
        resume_component = resume_score / 100.0
        project_component = min((projects * 0.08) + (internships * 0.12), 1.0)
        eligibility = round((skill_overlap * 0.45 + academic_score * 0.20 + resume_component * 0.25 + project_component * 0.10) * 100, 2)

        if eligibility >= 40:
            missing = sorted(set(company.skills) - student_skills)
            recommendations.append(
                {
                    "company_name": company.name,
                    "role": company.role,
                    "eligibility_score": eligibility,
                    "reason": f"Overlap with {len(company.skills) - len(missing)} required skills; focus on {', '.join(missing[:3]) or 'advanced interview prep'}.",
                }
            )

    recommendations.sort(key=lambda item: item["eligibility_score"], reverse=True)
    return {"recommendations": recommendations[:5]}
