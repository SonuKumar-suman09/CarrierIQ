from __future__ import annotations

import re
from collections import Counter
from typing import Any

RESUME_SKILL_KEYWORDS = {
    "python", "java", "c++", "c", "sql", "postgresql", "mysql", "fastapi", "flask",
    "django", "react", "tailwind", "javascript", "typescript", "node", "html", "css",
    "nlp", "machine learning", "deep learning", "pandas", "numpy", "scikit-learn",
    "xgboost", "git", "docker", "aws", "linux", "system design", "oops", "oop",
    "dsa", "dbms", "os", "power bi", "matlab", "cad", "c#", "spring boot"
}


def normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower()).strip()


def extract_skills(text: str) -> list[str]:
    normalized = normalize_text(text)
    found = [skill for skill in RESUME_SKILL_KEYWORDS if skill in normalized]
    return sorted(set(found))


def extract_contact_info(text: str) -> dict[str, str]:
    email_match = re.search(r"[\w\.-]+@[\w\.-]+\.\w+", text)
    phone_match = re.search(r"(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}", text)
    linkedin_match = re.search(r"linkedin\.com/in/[\w-]+", text, re.IGNORECASE)
    github_match = re.search(r"github\.com/[\w-]+", text, re.IGNORECASE)

    return {
        "email": email_match.group(0) if email_match else "Not mentioned in resume",
        "phone": phone_match.group(0) if phone_match else "Not mentioned in resume",
        "linkedin": linkedin_match.group(0) if linkedin_match else "Not mentioned in resume",
        "github": github_match.group(0) if github_match else "Not mentioned in resume",
    }


def score_resume(text: str) -> dict[str, Any]:
    normalized = normalize_text(text)
    skills = extract_skills(text)
    contact_info = extract_contact_info(text)

    has_edu = any(k in normalized for k in ["education", "degree", "b.tech", "btech", "m.tech", "university", "college"])
    has_projects = any(k in normalized for k in ["project", "built", "developed", "portfolio"])
    has_exp = any(k in normalized for k in ["experience", "internship", "worked at", "developer at"])
    has_cert = any(k in normalized for k in ["certification", "certified", "certificate"])

    education = ["B.Tech Candidate / Academic Record"] if has_edu else ["Not mentioned in resume"]
    projects = ["Personal / Academic Portfolio Projects"] if has_projects else ["Not mentioned in resume"]
    experience = ["Internship / Work Experience"] if has_exp else ["Not mentioned in resume"]
    certifications = ["Verified Professional Certifications"] if has_cert else ["Not mentioned in resume"]

    word_count = len(re.findall(r"\b\w+\b", normalized))
    coverage_score = min(50, len(skills) * 5)
    section_score = (15 if has_edu else 0) + (15 if has_projects else 0) + (10 if has_exp else 0) + (10 if has_cert else 0)
    length_score = 10 if word_count > 200 else 5
    resume_score = min(100, float(coverage_score + section_score + length_score))

    evidence_skills = [{"name": skill, "source": "✓ Found in Resume"} for skill in skills]

    return {
        "extracted_skills": skills,
        "evidence_skills": evidence_skills,
        "contact_info": contact_info,
        "education": education,
        "projects": projects,
        "experience": experience,
        "certifications": certifications,
        "resume_score": resume_score,
        "parsed_summary": f"Extracted {len(skills)} verified resume skills with {len([s for s in [has_edu, has_projects, has_exp, has_cert] if s])}/4 section coverage.",
        "has_resume": True,
    }
