from __future__ import annotations

import re

SKILL_PATTERNS = [
    "python",
    "java",
    "c++",
    "sql",
    "fastapi",
    "flask",
    "react",
    "nlp",
    "machine learning",
    "deep learning",
    "docker",
    "git",
    "linux",
]


def parse_resume(text: str) -> dict:
    normalized = re.sub(r"\s+", " ", text.lower())
    skills = [skill for skill in SKILL_PATTERNS if skill in normalized]
    sections = {
        "education": bool(re.search(r"education|academics", normalized)),
        "projects": bool(re.search(r"project", normalized)),
        "experience": bool(re.search(r"experience|internship", normalized)),
        "certifications": bool(re.search(r"certification|certificate", normalized)),
    }
    score = min(100, len(skills) * 6 + sum(7 for value in sections.values() if value) + (10 if len(normalized.split()) > 120 else 0))
    return {"skills": skills, "sections": sections, "score": float(score)}
