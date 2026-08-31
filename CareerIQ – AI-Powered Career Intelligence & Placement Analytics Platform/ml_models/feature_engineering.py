from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

import pandas as pd


@dataclass
class FeatureBundle:
    frame: pd.DataFrame
    target: pd.Series | None = None


FEATURE_COLUMNS = [
    "cgpa",
    "dsa_score",
    "aptitude_score",
    "communication_score",
    "resume_score",
    "projects",
    "certifications",
    "internship",
    "attendance",
]


def normalize_column_names(frame: pd.DataFrame) -> pd.DataFrame:
    renamed = frame.copy()
    renamed.columns = [str(column).strip().lower().replace(" ", "_") for column in renamed.columns]
    return renamed


def load_dataset(path: str | Path) -> pd.DataFrame:
    source = Path(path)
    if source.is_file() and source.suffix.lower() in {".csv", ".tsv"}:
        delimiter = "\t" if source.suffix.lower() == ".tsv" else ","
        return normalize_column_names(pd.read_csv(source, sep=delimiter))

    csv_files = list(source.glob("**/*.csv"))
    if csv_files:
        return normalize_column_names(pd.read_csv(csv_files[0]))

    raise FileNotFoundError(f"No CSV dataset found under {source}")


def build_feature_frame(raw_frame: pd.DataFrame, target_column: str = "placed") -> FeatureBundle:
    frame = normalize_column_names(raw_frame)
    for column in FEATURE_COLUMNS:
        if column not in frame.columns:
            frame[column] = 0.0

    numeric = frame[FEATURE_COLUMNS].copy()
    numeric["internship"] = numeric["internship"].astype(float)
    numeric = numeric.fillna(0.0)

    target = frame[target_column].astype(int) if target_column in frame.columns else None
    return FeatureBundle(frame=numeric, target=target)


def prepare_training_matrix(path: str | Path, target_column: str = "placed") -> FeatureBundle:
    dataset = load_dataset(path)
    return build_feature_frame(dataset, target_column=target_column)
