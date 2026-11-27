# CareerIQ — AI-Powered Career & Placement Preparation Platform

CareerIQ is a career-preparation platform intended to bring resume analysis, skill assessment, aptitude, coding, SQL, mock tests, company preparation, and interview practice into one student workspace.

Its goal is to help learners understand their current preparation level, identify skill gaps, and organize a more focused placement-preparation plan.

## The problem

Students often prepare across disconnected websites and manually track their progress. CareerIQ aims to consolidate these activities and connect preparation recommendations to the student's own resume, skills, target role, and assessment performance.

## Main product areas

The repository documentation and application modules cover the following areas. The exact availability of each capability depends on the current implementation and its configured data/providers.

- **Resume analysis:** Extract and organize education, skills, projects, experience, and certifications from a supplied resume.
- **Skill analysis:** Group technical skills across programming, databases, analytics, frameworks, and tools.
- **Personalized roadmaps:** Organize preparation around target roles and identified skill gaps.
- **Aptitude practice:** Quantitative aptitude, logical reasoning, and verbal ability.
- **Coding and DSA:** Programming fundamentals, data structures, and algorithmic practice.
- **SQL preparation:** Queries, joins, subqueries, CTEs, and window functions.
- **Assessments:** Practice tests and performance tracking.
- **Company preparation:** Organize preparation by role and company-specific topics.
- **Interview practice:** Technical, HR, resume-based, and project-focused preparation.
- **Analytics:** Progress, accuracy, strengths, and areas needing revision.

## Architecture overview

The repository is organized as a full-stack application with a frontend, Python backend, and relational database.

```mermaid
flowchart TD
    U[Student] --> FE[Frontend application]
    FE --> API[Backend API]
    API --> AUTH[Authentication]
    API --> RES[Resume analysis service]
    API --> SK[Skill gap and roadmap services]
    API --> AS[Assessments, coding and SQL modules]
    API --> AN[Placement and interview analytics]
    RES --> DB[(Relational database)]
    SK --> DB
    AS --> DB
    AN --> DB
```

## Technology stack

Based on the repository structure:

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, JavaScript |
| Backend | Python, FastAPI |
| Data | SQL database, schema and seed scripts |
| Services | Resume analysis, skill-gap analysis, roadmaps, assessments, SQL practice, analytics |
| Deployment/development | Docker, Docker Compose |

Check the current `frontend/package.json` and `backend/requirements.txt` for the precise dependency versions.

## Repository structure

The project files are contained in the `CareerIQ – AI-Powered Career Intelligence & Placement Analytics Platform/` directory.

```text
CareerIQ/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   └── services/
│   ├── tests/
│   └── requirements.txt
├── database/
│   └── schema.sql
├── docs/
│   ├── architecture.md
│   ├── dataset-integration.md
│   └── setup.md
├── frontend/
│   ├── src/
│   └── package.json
└── docker-compose.yml
```

## Setup

The repository includes dedicated setup instructions. Start with:

- [Local setup guide](CareerIQ%20%E2%80%93%20AI-Powered%20Career%20Intelligence%20%26%20Placement%20Analytics%20Platform/docs/setup.md)
- [Architecture documentation](CareerIQ%20%E2%80%93%20AI-Powered%20Career%20Intelligence%20%26%20Placement%20Analytics%20Platform/docs/architecture.md)
- [Dataset integration guide](CareerIQ%20%E2%80%93%20AI-Powered%20Career%20Intelligence%20%26%20Placement%20Analytics%20Platform/docs/dataset-integration.md)

The application uses separate frontend and backend environment configuration. Copy the relevant `.env.example` files to local environment files and add your own credentials. Never commit real API keys, passwords, or tokens.

## Screenshots and demo

No screenshot assets or verified public demo URL were found in the repository during this review. Add screenshots from a running build and a public demo link once deployment is available; do not use mock screenshots as proof of implemented functionality.

## Testing

A backend test directory is present. Run the test commands documented in the setup guide and add frontend build/type-check verification before presenting a release as production-ready.

## Current limitations to communicate

- Resume and placement recommendations should be checked by the student; they are guidance, not guarantees of selection.
- Company hiring criteria, openings, and assessment patterns can change and should be refreshed from reliable sources.
- Do not upload resumes containing sensitive information unless the deployment and data-handling practices are understood.

## Author

**Sonu Kumar Suman** · [GitHub](https://github.com/SonuKumar-suman09) · [Portfolio](https://sonu123.vercel.app/)
