# CareerIQ

**Readiness, built from evidence.** CareerIQ is a private, local-first placement-preparation workspace. It separates resume facts, student-selected goals, assessment results, and recommendations so a suggestion cannot be mistaken for a verified skill or a placement promise.

## Start

Requires Python 3.10 or newer. No package install, cloud account, or API key is needed.

**Windows:** double-click `start.bat`.

**PowerShell:**

```powershell
python server.py
```

Open <http://127.0.0.1:8000>. The first run creates a private SQLite database in `data/careeriq.sqlite3` and loads the question bank. Stop the server with Ctrl+C.

## Included

- Account registration and sign-in with hashed passwords, optional Google Identity Services sign-in, seven-day local session tokens, and per-account progress. Google ID tokens are verified by the server against Google's rotating signing keys before an app session is issued.
- Resume analysis for text-based PDF, DOCX, TXT, and Markdown. Scanned PDFs need OCR. Unsupported or unreadable files produce an error rather than guessed facts.
- Evidence labels, missing-section checks, skill snippets, and separate role preparation guides.
- A generated bank of **3,100 questions** with topic, subtopic, four difficulty levels, options, answers, explanations, company and role tags, and optional language metadata. `generate_questions.py` validates unique question text and answer integrity.
- Paginated and searchable practice, saved attempts, wrong-answer review, bookmarks, and question issue reports.
- Ten-question assessments; scores are saved only after submission. Readiness remains “Assessment Required” until three distinct assessment areas have been completed.
- A read-only SQL workbench using a synthetic sample dataset. SQLite authorizer rules reject writes.
- 36 runnable DSA challenges across arrays, strings, searching, sorting, recursion, linked lists, stacks, queues, trees, graphs, and dynamic programming. C, C++, Java, and Python source is sent to a Judge0-compatible sandbox; code is never executed by CareerIQ itself. Submit runs the hidden exercise cases. A host/key may be configured in `.env`; execution errors are surfaced instead of simulated.
- 23 SQL interview exercises with sample schemas/data, SELECT-only SQLite execution, actual result checking, expected output and reference queries, difficulty/topic filters, and private signed-in query history.
- Searchable preparation pages for TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini, IBM, Tech Mahindra, HCL, Deloitte, Amazon, Microsoft, Google, and Oracle. Role-focused practice prompts and per-company mock tests are marked as practice; eligibility/process details advise students to verify the live job posting.
- An answer-structure rubric for interview practice. It is deterministic local feedback, not an AI evaluation.
- Guest mode lets people explore modules, practice questions, take assessments, analyze a resume for the current visit, use the read-only SQL workbench, and try the interview room without creating an account. Guest activity is not saved; sign in to keep private progress.
- A browser-based voice interview practice room with optional camera and microphone, speech recognition and spoken questions where supported, and resume-grounded question prompts when resume evidence is available. The room uses a local structure rubric, not a connected AI interviewer or hiring score.
- Curated company preparation themes with resume-skill overlap. The catalog makes no live hiring, salary, or eligibility claims.
- Responsive layout and activity-based XP and milestones. New accounts have no seeded student progress.

## Data and privacy

All data stays on the device running this server. SQLite data is stored in `data/careeriq.sqlite3`; it is ignored by Git. The default server binds to `127.0.0.1`. For a shared or public deployment, add HTTPS, CSRF protections, rate limits, account recovery, secure secret management, authorization review, backup/deletion tools, and a production database before exposing it to other people.

Resume extraction is heuristic and should be reviewed by the student. A section check means a recognizable heading was found, not that its contents were validated. Resume completeness is not placement readiness.

## Environment options

### Enable Google sign-in

Google sign-in is optional; email and password continue to work when it is not configured. To enable it:

1. In Google Cloud Console, configure the OAuth consent screen and create an OAuth client ID of type **Web application**.
2. Add the exact local origins you use under **Authorized JavaScript origins**, such as `http://127.0.0.1:8000` and `http://localhost:8000`.
3. Copy `.env.example` to `.env` beside `server.py` and set `GOOGLE_CLIENT_ID` to the web client ID. Restart CareerIQ.
4. If the consent screen is in testing mode, add your Google account as a test user.

The client ID is public configuration; a client secret is not used for GIS ID-token sign-in. CareerIQ checks Google's token signature, issuer, audience, expiration, and verified email server-side. Google-only accounts receive a CareerIQ session token just like password accounts. A matching verified Gmail or Google Workspace address can link to an existing account.

### Configure coding execution and AI hints

Copy `.env.example` to `.env` beside `server.py`. CareerIQ uses the Judge0 CE submissions API and polls the returned submission token until execution completes. For a private/self-hosted Judge0 instance, set `JUDGE0_API_URL` and (when enabled) `JUDGE0_API_KEY`. For Judge0 on RapidAPI, set `JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com` and `JUDGE0_RAPIDAPI_KEY`. Keep keys on the server; do not put them in browser code or commit `.env`. The public demo endpoint can be rate-limited or unavailable, so configure an endpoint for dependable use. Restart CareerIQ after changing `.env`.

To enable generated coding hints, set `OPENAI_API_KEY` and optionally `OPENAI_MODEL`. Without it, the app uses curated progressive hints and does not claim they were generated by AI.

```powershell
$env:CAREERIQ_HOST = '127.0.0.1'
$env:CAREERIQ_PORT = '8000'
$env:CAREERIQ_DB = 'C:\path\to\careeriq.sqlite3'
python server.py
```

## Current product boundaries

CareerIQ sends student source code to the configured Judge0-compatible service for sandboxed compilation and execution; source is not run by the CareerIQ server. Coding submissions require an available endpoint, and an authenticated/self-hosted Judge0 URL can be configured in `.env`. AI-generated coding hints call the OpenAI Responses API only when `OPENAI_API_KEY` is configured; otherwise the app shows a curated hint and says AI is unavailable. Browser speech recognition may be processed by the browser vendor; text-only interview practice is available. CareerIQ does not contact companies, claim live vacancies, or issue notifications.
