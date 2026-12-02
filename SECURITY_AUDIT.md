# CareerIQ security review

**Review date:** 2026-12-02  
**Scope:** Source review and local smoke tests of the existing Python HTTP server, vanilla JavaScript client, SQLite data layer, resume parser, compiler integration, and SQL practice engine. This is not a penetration test or a production certification.

## Findings and changes

| Severity | Finding | Affected area | Status |
|---|---|---|---|
| Medium | Responses lacked a restrictive browser policy and common security headers. | `server.py` `Handler.send_json` and static route | Fixed with CSP, frame denial, MIME sniffing protection, referrer policy, and camera/microphone permissions policy. |
| Medium | Authentication, compiler, SQL, AI interview, and resume endpoints had no request throttling. | `server.py` POST routes | Added per-IP, in-memory limits and `429` responses for expensive/sensitive endpoints. This is best-effort for the single-process local server, not distributed abuse protection. |
| Medium | Resume parsing trusted file suffixes and could accept malformed or oversized document payloads. DOCX decompression and PDF stream work were not bounded. | `server.py` `extract_file` | Added 2 MB upload/text caps, signature checks, DOCX entry/expanded-size limits, and bounded PDF stream extraction. |
| Low | Password inputs had no upper bound, permitting unnecessarily expensive password hashing work on very large values. | `/api/register`, `/api/login` | Passwords are now capped at 256 characters. |
| Low | Dashboard coding completion was hardcoded to zero, and several requested history/match metrics were absent. | `/api/dashboard`, resume module | Counts now use user-scoped accepted submissions and saved resume evaluation rows. |

## Controls confirmed in source

- SQLite writes use bound parameters in reviewed request paths; user-specific queries scope by the authenticated session user ID.
- The SQL practice endpoint runs queries against a newly created in-memory SQLite database, permits read-only queries, and applies a query execution timeout/progress handler. It does not connect to the application database.
- User code is sent to the configured Judge0 service rather than executed by the application process. The app cannot guarantee the remote provider's isolation policy; users should review that provider's terms before submitting sensitive code.
- Passwords are salted and hashed; session tokens are random and stored hashed server-side. Private features require a valid session. The browser currently keeps the bearer token in `sessionStorage`.
- Resume results are based on extracted text. Resume/job matching is a deterministic keyword heuristic and explicitly is not a commercial ATS score or a hiring prediction. Saved evaluation history is scoped to the account and excludes raw resume text in the history response.

## Remaining risks and deployment work

- The default app is a local demo bound to loopback. Do not expose this server directly to the public internet. Production requires HTTPS, secure deployment configuration, and a reviewed reverse-proxy setup.
- The rate limiter is in-memory, per-process, and uses the request's peer address. A multi-worker deployment needs a shared store and trusted-proxy configuration; do not blindly trust forwarded IP headers.
- Authentication is a single candidate account model, not a general role-based authorization system. There is no administrator role or account recovery flow. Add these only with explicit product requirements and server-side authorization tests.
- Bearer tokens in `sessionStorage` can be read by script executing in the origin. A production deployment should evaluate an `HttpOnly`, `Secure`, `SameSite` cookie session and corresponding CSRF protections.
- CSP allows the existing Google Identity, OpenAI, and Judge0 integrations. Review this allowlist when integrations change, and consider a nonce/hash policy before removing existing inline styles.
- Resume parsing uses a lightweight text extractor, not a full layout parser or malware scanner. Scanned PDFs require OCR. The current heuristic may miss facts and can produce false matches; users should review every extracted fact and keyword.
- No dependency manifest or automated dependency vulnerability scan is present in this repository. Add pinned dependency management and recurring scanning before deployment.
- No production HTTPS, secure-cookie, load, or browser-device audit was possible in this source-only verification pass.

## Verification

`python -m py_compile server.py verify.py` and `python -B verify.py` exercise local routes, authentication, privacy scoping, SQLite SQL restrictions, resume parsing, company mocks, and practice workflows. These checks do not replace a penetration test, a deployment configuration review, or manual browser testing of real camera/microphone hardware.
