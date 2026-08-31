from __future__ import annotations

import argparse
from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score

from feature_engineering import FEATURE_COLUMNS, prepare_training_matrix


def train_model(dataset_path: str, output_path: str) -> dict:
    bundle = prepare_training_matrix(dataset_path)
    if bundle.target is None:
        raise ValueError("The dataset must contain a 'placed' target column.")

    X_train, X_test, y_train, y_test = train_test_split(bundle.frame, bundle.target, test_size=0.2, random_state=42, stratify=bundle.target)
    model = Pipeline(
        steps=[
            ("scaler", StandardScaler()),
            ("classifier", RandomForestClassifier(n_estimators=200, random_state=42)),
        ]
    )
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    accuracy = accuracy_score(y_test, predictions)

    output_file = Path(output_path)
    output_file.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"model": model, "feature_columns": FEATURE_COLUMNS}, output_file)
    return {"accuracy": float(accuracy), "output": str(output_file)}


def main() -> None:
    parser = argparse.ArgumentParser(description="Train the CareerIQ placement model")
    parser.add_argument("--dataset", required=True, help="Path to the CareerIQ dataset CSV or folder")
    parser.add_argument("--output", default="artifacts/placement_model.joblib", help="Where to save the trained model")
    args = parser.parse_args()

    result = train_model(args.dataset, args.output)
    print(result)


if __name__ == "__main__":
    main()
