from __future__ import annotations

from statistics import mean


QUESTION_BANK = {
    "technical": [
        "Explain the time complexity of your latest project.",
        "Walk through the data structures you used and why.",
        "How would you optimize a slow API endpoint?",
    ],
    "hr": [
        "Tell me about a challenge you solved in a team.",
        "Why are you interested in this role?",
        "What is your biggest strength and weakness?",
    ],
    "coding": [
        "Solve a two-sum style problem and explain the edge cases.",
        "Design a function with optimal time and space complexity.",
        "How would you test your solution?",
    ],
}

TOPIC_MAP = {
    "dsa": ["arrays", "strings", "linked lists", "trees", "graphs"],
    "sql": ["joins", "group by", "indexes", "query optimization"],
    "communication": ["self introduction", "project explanation", "scenario questions"],
    "system design": ["scalability", "caching", "load balancing"],
}


def analyze_interview(request: dict) -> dict:
    interview_type = str(request.get("interview_type", "technical")).strip().lower()
    weak_areas = [str(area).strip().lower() for area in request.get("weak_areas", []) if str(area).strip()]
    coding_topics = [str(topic).strip().lower() for topic in request.get("coding_topics", []) if str(topic).strip()]
    communication_score = float(request.get("communication_score", 0.0))
    resume_score = float(request.get("resume_score", 0.0))

    base_score = mean([min(100.0, resume_score), min(100.0, communication_score), 70.0]) if resume_score or communication_score else 65.0
    penalty = len(weak_areas) * 4 + max(0, 60 - communication_score) * 0.2
    performance_score = round(max(0.0, min(100.0, base_score - penalty)), 2)

    questions = QUESTION_BANK.get(interview_type, QUESTION_BANK["technical"])
    topic_suggestions = []
    for area in weak_areas or ["dsa", "communication"]:
        topic_suggestions.extend(TOPIC_MAP.get(area, [area]))

    return {
        "performance_score": performance_score,
        "question_suggestions": questions,
        "weak_areas": weak_areas,
        "topics_to_practice": sorted(set(topic_suggestions + coding_topics)),
    }
