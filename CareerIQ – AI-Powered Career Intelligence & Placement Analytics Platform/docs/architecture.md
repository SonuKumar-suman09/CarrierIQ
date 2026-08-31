# CareerIQ Architecture

CareerIQ is organized into four layers:

1. Frontend dashboard built with React, Tailwind CSS, and Chart.js.
2. Backend API built with FastAPI and SQLAlchemy.
3. ML utilities for scoring, prediction, recommendations, and resume parsing.
4. PostgreSQL persistence for student, resume, assessment, and analytics records.

## Request flow

- Student registers or logs in.
- Resume content is analyzed for skills and resume score.
- Assessments and coding metrics update the readiness feature set.
- Placement probability and company recommendations are computed.
- Interview analytics and dashboards aggregate the stored data.

## Dataset integration

The external synthetic dataset path is configured through `CAREERIQ_DATASET_PATH`.
Use it to train models or seed realistic records.
