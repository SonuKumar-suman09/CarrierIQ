from __future__ import annotations

import argparse
from pathlib import Path
import sys

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.core.database import SessionLocal, init_db  # noqa: E402
from app.services.dataset_importer import import_dataset  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Import the CareerIQ synthetic dataset into PostgreSQL")
    parser.add_argument("--dataset", required=True, help="Path to a CSV file or a dataset folder")
    args = parser.parse_args()

    init_db()
    db = SessionLocal()
    try:
        result = import_dataset(db, args.dataset)
        print(result)
    finally:
        db.close()


if __name__ == "__main__":
    main()