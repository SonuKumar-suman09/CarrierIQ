# CareerIQ

CareerIQ is an AI-powered career intelligence and placement analytics platform for students.
It combines resume parsing, skill-gap analysis, placement prediction, company recommendations, interview analytics, and admin dashboards.

## Current status

The project is now implemented and verified end to end.
The backend serves seeded student analytics data, the frontend renders a working dashboard and profile experience, and the app is reachable locally at:

- Backend: http://127.0.0.1:8000
- Frontend: http://127.0.0.1:5173

## What is included

- FastAPI backend with SQLite-backed local demo data and seeded student records
- React + Tailwind + Chart.js frontend dashboard with multi-page analytics views
- ML-oriented service modules for resume scoring, placement prediction, interview analytics, and company recommendations
- Docker Compose support for an optional PostgreSQL-based deployment
- Dataset integration hooks for the external synthetic dataset folder

## Verified run steps

1. Start the backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

2. Start the frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

3. Open the app in your browser:

- http://127.0.0.1:5173
- API health check: http://127.0.0.1:8000/api/v1/health

## Demo highlights

The current demo includes:

- A live dashboard with placement rate, CGPA, resume, and coding metrics
- Seeded student profiles with analytics cards and detail views
- Resume analysis, skill-gap analysis, placement prediction, coding analytics, interview analytics, and company recommendation pages
- Real API-backed data from the backend seed process

## Backend notes

The default local configuration uses SQLite for a simple demo setup.
If you want to switch to PostgreSQL later, update the database URL in the backend settings and run the Docker Compose stack.

## Main folders

- backend/ FastAPI application, ORM models, and services
- frontend/ React dashboard and UI
- ml_models/ training and scoring utilities
- database/ SQL schema and migration-ready DDL
- docs/ architecture and setup notes
- tests/ service-level tests
