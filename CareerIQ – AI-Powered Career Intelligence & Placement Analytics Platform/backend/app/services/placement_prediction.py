from __future__ import annotations

import math
from typing import Any


FEATURE_WEIGHTS = {
    "cgpa": 0.22,
    "dsa_score": 0.18,
    "aptitude_score": 0.12,
    "communication_score": 0.10,
    "resume_score": 0.18,
    "projects": 0.10,
    "certifications": 0.04,
    "internship": 0.03,
    "attendance": 0.03,
}


def _sigmoid(value: float) -> float:
    return 1 / (1 + math.exp(-value))


def predict_placement_probability(features: dict[str, Any]) -> dict[str, Any]:
    normalized = {
        "cgpa": min(float(features.get("cgpa", 0.0)) / 10.0, 1.0),
        "dsa_score": min(float(features.get("dsa_score", 0.0)) / 100.0, 1.0),
        "aptitude_score": min(float(features.get("aptitude_score", 0.0)) / 100.0, 1.0),
        "communication_score": min(float(features.get("communication_score", 0.0)) / 100.0, 1.0),
        "resume_score": min(float(features.get("resume_score", 0.0)) / 100.0, 1.0),
        "projects": min(float(features.get("projects", 0.0)) / 10.0, 1.0),
        "certifications": min(float(features.get("certifications", 0.0)) / 10.0, 1.0),
        "internship": 1.0 if features.get("internship") else 0.0,
        "attendance": min(float(features.get("attendance", 0.0)) / 100.0, 1.0),
    }

    weighted_score = sum(normalized[key] * weight for key, weight in FEATURE_WEIGHTS.items())
    probability = round(_sigmoid((weighted_score - 0.45) * 6.0) * 100, 2)
    label = "Placed" if probability >= 70 else "Likely" if probability >= 50 else "At Risk"

    return {
        "probability": probability,
        "label": label,
        "model_name": "heuristic-logistic-v1",
        "feature_snapshot": normalized,
    }
