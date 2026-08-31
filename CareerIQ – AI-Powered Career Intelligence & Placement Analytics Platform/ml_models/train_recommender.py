from __future__ import annotations

import argparse
from pathlib import Path

import joblib
import pandas as pd

from feature_engineering import load_dataset, normalize_column_names


def build_company_profile_table(dataset_path: str) -> pd.DataFrame:
    frame = normalize_column_names(load_dataset(dataset_path))
    expected = ["company", "role", "cgpa", "skills"]
    for column in expected:
        if column not in frame.columns:
            frame[column] = "" if column == "skills" else 0.0
    grouped = frame.groupby(["company", "role"], dropna=False).agg({"cgpa": "mean"}).reset_index()
    return grouped


def train_recommender(dataset_path: str, output_path: str) -> dict:
    table = build_company_profile_table(dataset_path)
    output_file = Path(output_path)
    output_file.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"company_profiles": table.to_dict(orient="records")}, output_file)
    return {"companies": len(table), "output": str(output_file)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build CareerIQ recommendation profiles")
    parser.add_argument("--dataset", required=True)
    parser.add_argument("--output", default="artifacts/recommender.joblib")
    args = parser.parse_args()
    print(train_recommender(args.dataset, args.output))
