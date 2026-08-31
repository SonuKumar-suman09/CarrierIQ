from __future__ import annotations

from collections import deque

ROLE_SKILLS = {
    "software engineer": ["c++", "dsa", "oop", "sql", "dbms", "os"],
    "data analyst": ["sql", "excel", "python", "statistics", "power bi", "tableau"],
    "data scientist": ["python", "statistics", "machine learning", "pandas", "numpy", "sql"],
    "frontend developer": ["html", "css", "javascript", "react", "typescript", "tailwind"],
    "backend developer": ["python", "fastapi", "sql", "postgresql", "docker", "api design"],
}

SKILL_DEPENDENCIES = {
    "dsa": ["problem solving", "time complexity"],
    "oop": ["classes", "polymorphism"],
    "sql": ["database design", "joins"],
    "fastapi": ["python", "api design"],
    "react": ["javascript", "typescript"],
    "machine learning": ["python", "statistics"],
    "postgresql": ["sql", "database design"],
}


def _bfs_roadmap(start_skills: list[str], missing_skills: list[str]) -> list[dict[str, object]]:
    queue = deque([(skill, 1) for skill in missing_skills])
    visited: set[str] = set(start_skills)
    roadmap: list[dict[str, object]] = []

    while queue:
        skill, priority = queue.popleft()
        if skill in visited:
            continue
        visited.add(skill)
        roadmap.append(
            {
                "skill": skill,
                "priority": priority,
                "prerequisites": SKILL_DEPENDENCIES.get(skill, []),
                "practice_mode": "projects" if priority > 1 else "fundamentals",
            }
        )
        for prerequisite in SKILL_DEPENDENCIES.get(skill, []):
            if prerequisite not in visited:
                queue.append((prerequisite, priority + 1))

    return roadmap


def generate_skill_gap(target_role: str, skills: list[str]) -> dict[str, object]:
    normalized_role = target_role.strip().lower()
    required_skills = ROLE_SKILLS.get(normalized_role, [])
    present_skills = sorted({skill.strip().lower() for skill in skills if skill.strip()})
    missing_skills = [skill for skill in required_skills if skill not in present_skills]
    roadmap = _bfs_roadmap(present_skills, missing_skills)
    progress_score = round((len(required_skills) - len(missing_skills)) / max(len(required_skills), 1) * 100, 2)

    return {
        "target_role": target_role,
        "present_skills": present_skills,
        "missing_skills": missing_skills,
        "roadmap": roadmap,
        "progress_score": progress_score,
    }
