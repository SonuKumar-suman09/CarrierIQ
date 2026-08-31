# Setup Notes

## Backend

- Copy `backend/.env.example` to `backend/.env`.
- Start PostgreSQL.
- Run `uvicorn app.main:app --reload` from the `backend/` folder.

## Frontend

- Install dependencies in `frontend/`.
- Set `VITE_API_URL` if your backend URL differs.

## ML scripts

- Point the scripts at the dataset folder.
- Save trained artifacts into `ml_models/artifacts/`.
