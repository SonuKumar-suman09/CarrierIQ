"""CareerIQ local-first learning platform. Run with: python server.py"""
from __future__ import annotations

import hashlib
import hmac
import json
import mimetypes
import os
import re
import secrets
import sqlite3
import threading
import time
import zipfile
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from contextlib import contextmanager
from io import BytesIO
from pathlib import Path
from urllib.parse import parse_qs, urlparse
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
# Load local development settings without an extra dependency.
def load_dotenv():
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                os.environ.setdefault(key.strip(), value.strip().strip("\"'"))

load_dotenv()
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "").strip()
DB_PATH = Path(os.environ.get("CAREERIQ_DB", ROOT / "data" / "careeriq.sqlite3"))
STATIC = ROOT / "static"
QUESTIONS_PATH = ROOT / "data" / "questions.json"
MAX_BODY = 5 * 1024 * 1024
SKILLS = ["Python", "Java", "C++", "C", "C#", "JavaScript", "TypeScript", "SQL", "PostgreSQL", "MySQL", "MongoDB", "React", "Node.js", "FastAPI", "Django", "Flask", "HTML", "CSS", "Tailwind", "Pandas", "NumPy", "scikit-learn", "TensorFlow", "PyTorch", "Machine Learning", "Deep Learning", "NLP", "Git", "Docker", "AWS", "Azure", "Linux", "DSA", "Data Structures", "Algorithms", "OOP", "DBMS", "Operating Systems", "Computer Networks", "Power BI", "Tableau", "Excel", "Figma"]
COMPANIES = [
    {"name":"TCS", "sector":"IT services", "skills":["Java","SQL","DSA","Communication"]},
    {"name":"Infosys", "sector":"IT services", "skills":["Java","Python","SQL","Communication"]},
    {"name":"Accenture", "sector":"Consulting and technology", "skills":["SQL","Python","Cloud","Communication"]},
    {"name":"Amazon", "sector":"Technology and commerce", "skills":["DSA","System Design","Java","Python"]},
    {"name":"Microsoft", "sector":"Technology and cloud", "skills":["DSA","System Design","C++","Azure"]},
    {"name":"Google", "sector":"Technology and cloud", "skills":["DSA","System Design","Python","C++"]},
    {"name":"Adobe", "sector":"Software and digital media", "skills":["DSA","Java","C++","React"]},
    {"name":"Deloitte", "sector":"Consulting and professional services", "skills":["SQL","Python","Analytics","Communication"]},
    {"name":"Wipro", "sector":"IT services", "skills":["Java","SQL","Cloud","Communication"]},
    {"name":"HCLTech", "sector":"IT services", "skills":["Java","C++","Cloud","Linux"]},
]

@contextmanager
def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH, timeout=15)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys=ON")
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

def init_db():
    with connect() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL, target_role TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, google_sub TEXT UNIQUE);
        CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS resumes(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, raw_text TEXT NOT NULL, analysis TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, question_id INTEGER NOT NULL, chosen TEXT NOT NULL, correct INTEGER NOT NULL, seconds INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS assessments(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL, score REAL NOT NULL, total INTEGER NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS interview_sessions(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL, answer TEXT NOT NULL, score INTEGER, created_at TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS bookmarks(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, question_id INTEGER NOT NULL, PRIMARY KEY(user_id,question_id));
        CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, question_id INTEGER NOT NULL, reason TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'open', created_at TEXT NOT NULL);
        """)
        columns = {row[1] for row in db.execute("PRAGMA table_info(users)")}
        if "google_sub" not in columns:
            db.execute("ALTER TABLE users ADD COLUMN google_sub TEXT")
            db.execute("CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub_unique ON users(google_sub)")

def now(): return datetime.now(timezone.utc).isoformat()
def pw_hash(password, salt): return hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 240000).hex()
def token_hash(token): return hashlib.sha256(token.encode()).hexdigest()

_GOOGLE_KEYS = {"expires": 0, "keys": {}}
def _b64url(data):
    import base64
    return base64.urlsafe_b64decode(data + "=" * (-len(data) % 4))

def google_claims(credential):
    """Verify a Google GIS ID token using Google's published RS256 signing keys."""
    import base64
    import urllib.request
    if not GOOGLE_CLIENT_ID: raise RuntimeError("Google sign-in is not configured on this server.")
    parts = credential.split(".")
    if len(parts) != 3: raise ValueError("Google returned an invalid sign-in credential.")
    header = json.loads(_b64url(parts[0])); claims = json.loads(_b64url(parts[1]))
    if header.get("alg") != "RS256" or not header.get("kid"): raise ValueError("Google credential uses an unsupported signature.")
    if _GOOGLE_KEYS["expires"] < time.time() or header["kid"] not in _GOOGLE_KEYS["keys"]:
        req = urllib.request.Request("https://www.googleapis.com/oauth2/v3/certs", headers={"User-Agent":"CareerIQ/1.0"})
        with urllib.request.urlopen(req, timeout=5) as response:
            key_data = json.loads(response.read())
            cache = response.headers.get("Cache-Control", "")
        _GOOGLE_KEYS["keys"] = {k["kid"]: k for k in key_data.get("keys", [])}
        match = re.search(r"max-age=(\d+)", cache)
        _GOOGLE_KEYS["expires"] = time.time() + min(int(match.group(1)) if match else 300, 3600)
    jwk = _GOOGLE_KEYS["keys"].get(header["kid"])
    if not jwk: raise ValueError("Google credential signing key was not recognized.")
    n, e = int.from_bytes(_b64url(jwk["n"]), "big"), int.from_bytes(_b64url(jwk["e"]), "big")
    sig = _b64url(parts[2]); size = (n.bit_length() + 7) // 8
    if len(sig) != size: raise ValueError("Google credential signature is invalid.")
    encoded = pow(int.from_bytes(sig, "big"), e, n).to_bytes(size, "big")
    digest_info = bytes.fromhex("3031300d060960864801650304020105000420") + hashlib.sha256((parts[0]+"."+parts[1]).encode()).digest()
    padding = b"\xff" * (size - len(digest_info) - 3)
    if len(padding) < 8 or not hmac.compare_digest(encoded, b"\x00\x01" + padding + b"\x00" + digest_info):
        raise ValueError("Google credential signature is invalid.")
    if claims.get("iss") not in ("accounts.google.com", "https://accounts.google.com") or claims.get("aud") != GOOGLE_CLIENT_ID:
        raise ValueError("Google credential was issued for a different app.")
    if int(claims.get("exp", 0)) <= time.time() or int(claims.get("iat", 0)) > time.time() + 60:
        raise ValueError("Google sign-in expired. Please try again.")
    if not claims.get("sub") or not claims.get("email") or claims.get("email_verified") is not True:
        raise ValueError("Google must provide a verified email address.")
    return claims

def extract_resume(text: str) -> dict:
    text = re.sub(r"[ \t]+", " ", text).strip()
    if len(text) < 30: raise ValueError("The file did not contain enough readable text. Try a text based PDF, DOCX, or paste your resume text.")
    low = text.lower()
    found = [s for s in SKILLS if re.search(r"(?<![\w+#.])" + re.escape(s.lower()) + r"(?![\w+#])", low)]
    email = re.search(r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}", text)
    phone = re.search(r"(?:\+?\d[\d\s().-]{7,}\d)", text)
    links = re.findall(r"(?:https?://)?(?:www\.)?(?:linkedin\.com/in|github\.com)/[\w-]+", text, re.I)
    sections = {}
    for title, keys in {"Education":["education","academic"],"Projects":["projects","project experience"],"Experience":["experience","internship","employment"],"Certifications":["certifications","certificates"],"Achievements":["achievements","awards"],"Publications":["publications","patents"]}.items():
        sections[title] = bool(re.search(r"\b(?:" + "|".join(map(re.escape, keys)) + r")\b", low))
    # Extract section lines only when the source contains a recognizable heading.
    headings = {"education": ["education", "academic"], "projects": ["projects", "project experience"], "experience": ["experience", "internship", "employment"], "certifications": ["certifications", "certificates"], "achievements": ["achievements", "awards"], "publications": ["publications", "patents"]}
    section_text = {}
    lines = [line.strip(" •\t-") for line in text.splitlines() if line.strip(" •\t-")]
    for key, terms in headings.items():
        start = next((i for i, line in enumerate(lines) if any(re.fullmatch(r"(?:#+\s*)?" + re.escape(term) + r"\s*:??", line, re.I) for term in terms)), None)
        if start is not None:
            end = next((i for i in range(start + 1, len(lines)) if any(re.fullmatch(r"(?:#+\s*)?" + re.escape(t) + r"\s*:??", lines[i], re.I) for group in headings.values() for t in group)), len(lines))
            section_text[key] = lines[start + 1:end]
        else: section_text[key] = []
    sections = {"Education": bool(section_text["education"]), "Projects": bool(section_text["projects"]), "Experience": bool(section_text["experience"]), "Certifications": bool(section_text["certifications"])}
    # A name is accepted only from a short, name-like first line, not a guessed account name.
    first_lines = [line for line in lines[:4] if "@" not in line and not re.search(r"https?://|linkedin|github|resume|curriculum vitae", line, re.I)]
    name = first_lines[0] if first_lines and 1 < len(first_lines[0].split()) <= 5 and re.fullmatch(r"[A-Za-z][A-Za-z .'-]+", first_lines[0]) else ""
    snippets = {}
    for skill in found:
        match = re.search(r"[^.\n]{0,70}\b" + re.escape(skill) + r"\b[^.\n]{0,90}", text, re.I)
        snippets[skill] = match.group(0).strip() if match else skill
    education_text = " ".join(section_text["education"])
    degree = re.search(r"\b(B\.?\s?Tech|B\.?\s?E\.?|M\.?\s?Tech|M\.?\s?E\.?|B\.?\s?Sc|M\.?\s?Sc|BCA|MCA|Bachelor(?:'s)?|Master(?:'s)?|Ph\.?D\.?)[^,;|\n]{0,90}", education_text, re.I)
    cgpa = re.search(r"\b(?:CGPA|GPA)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:/\s*\d+(?:\.\d+)?)?", education_text, re.I)
    percentage = re.search(r"\b(\d{1,3}(?:\.\d+)?)\s*%", education_text)
    year = re.search(r"\b(?:19|20)\d{2}\b", education_text)
    institution = re.search(r"(?:University|College|Institute)\s*(?:of\s+)?[:\-]?\s*([^,;|\n]{2,80})", education_text, re.I)
    def evidence_or_missing(match, group=0): return match.group(group).strip() if match else "Not mentioned in resume"
    list_facts = lambda key: section_text[key][:30] if section_text[key] else []
    return {"name": name or "Not mentioned in resume", "email": email.group(0) if email else "Not mentioned in resume", "phone": phone.group(0).strip() if phone else "Not mentioned in resume", "linkedin": next((u for u in links if "linkedin" in u.lower()), "Not mentioned in resume"), "github": next((u for u in links if "github" in u.lower()), "Not mentioned in resume"), "links": list(dict.fromkeys(links)), "location": "Not mentioned in resume", "skills": found, "skill_evidence": snippets, "sections": sections, "education_details": {"degree": evidence_or_missing(degree), "branch": "Not mentioned in resume", "university_or_college": evidence_or_missing(institution, 1), "cgpa": evidence_or_missing(cgpa, 1), "percentage": evidence_or_missing(percentage, 0), "graduation_year": evidence_or_missing(year, 0)}, "projects": list_facts("projects") or "Not mentioned in resume", "experience": list_facts("experience") or "Not mentioned in resume", "certifications": list_facts("certifications") or "Not mentioned in resume", "achievements": list_facts("achievements") or "Not mentioned in resume", "publications_patents": list_facts("publications") or "Not mentioned in resume", "resume_score": None, "score_note": "Resume completeness observations only; no employability score is inferred."}

def extract_file(name: str, raw: bytes) -> str:
    suffix = Path(name).suffix.lower()
    if suffix in (".txt", ".md"): return raw.decode("utf-8-sig", errors="replace")
    if suffix == ".docx":
        with zipfile.ZipFile(BytesIO(raw)) as z:
            root = ET.fromstring(z.read("word/document.xml"))
        return "\n".join(t.text or "" for t in root.iter() if t.tag.endswith("}t"))
    if suffix == ".pdf":
        # Extract readable literal text from uncompressed PDF text operators.
        import zlib
        chunks = []
        for match in re.finditer(rb"stream\r?\n(.*?)\r?\nendstream", raw, re.S):
            block = match.group(1)
            try: block = zlib.decompress(block)
            except zlib.error: pass
            for item in re.findall(rb"\(((?:\\.|[^\\)])*)\)\s*Tj", block):
                chunks.append(re.sub(rb"\\([()\\])", rb"\1", item).decode("utf-8", errors="replace"))
            for group in re.findall(rb"\[(.*?)\]\s*TJ", block, re.S):
                chunks.extend(x.decode("utf-8", errors="replace") for x in re.findall(rb"\(((?:\\.|[^\\)])*)\)", group))
        text = " ".join(chunks)
        if not text.strip(): raise ValueError("This PDF has no readable text layer. Run OCR or paste its text to analyze it.")
        return text
    raise ValueError("Supported resume formats are PDF, DOCX, TXT, and MD.")

class Handler(BaseHTTPRequestHandler):
    server_version = "CareerIQ/1.0"
    def log_message(self, fmt, *args): print(f"[{self.log_date_time_string()}] {fmt % args}")
    def send_json(self, code, data):
        raw = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(code); self.send_header("Content-Type","application/json; charset=utf-8"); self.send_header("Content-Length",str(len(raw))); self.send_header("Cache-Control","no-store"); self.end_headers(); self.wfile.write(raw)
    def body(self):
        n = int(self.headers.get("Content-Length", 0))
        if n > MAX_BODY: raise ValueError("Request is too large (5 MB maximum).")
        return json.loads(self.rfile.read(n) or b"{}")
    def auth(self, db):
        token = self.headers.get("Authorization", "").removeprefix("Bearer ")
        row = db.execute("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?",(token_hash(token),int(time.time()))).fetchone() if token else None
        return row
    def do_GET(self):
        url = urlparse(self.path); params = parse_qs(url.query); path = url.path
        if path == "/api/health": return self.send_json(200,{"status":"ready","product":"CareerIQ","version":"1.0"})
        if path == "/api/auth/google/config": return self.send_json(200,{"enabled":bool(GOOGLE_CLIENT_ID),"client_id":GOOGLE_CLIENT_ID})
        if path == "/api/companies": return self.send_json(200,{"items":COMPANIES,"basis":"Curated preparation profiles; hiring status and eligibility are not represented."})
        if path == "/api/questions":
            questions = json.loads(QUESTIONS_PATH.read_text(encoding="utf-8")) if QUESTIONS_PATH.exists() else []
            qtype=params.get("type",[""])[0]; diff=params.get("difficulty",[""])[0]; topic=params.get("topic",[""])[0]; search=params.get("search",[""])[0].casefold()
            items=[q for q in questions if (not qtype or q["type"]==qtype) and (not diff or q["difficulty"]==diff) and (not topic or q["topic"]==topic) and (not search or search in q["question"].casefold() or search in q["topic"].casefold())]
            page=max(1,int(params.get("page",[1])[0])); limit=min(50,max(1,int(params.get("limit",[20])[0]))); start=(page-1)*limit
            return self.send_json(200,{"items":[{k:v for k,v in q.items() if k not in ("correct_answer","explanation")} for q in items[start:start+limit]],"total":len(items),"page":page,"limit":limit,"pages":(len(items)+limit-1)//limit})
        if path.startswith("/api/"):
            with connect() as db:
                user=self.auth(db)
                if not user: return self.send_json(401,{"error":"Sign in to view your private progress."})
                if path=="/api/me": return self.send_json(200,{"id":user["id"],"name":user["name"],"email":user["email"],"target_role":user["target_role"]})
                if path=="/api/dashboard": return self.send_json(200,self.dashboard(db,user))
                if path=="/api/resume":
                    row=db.execute("SELECT analysis,created_at FROM resumes WHERE user_id=? ORDER BY id DESC LIMIT 1",(user["id"],)).fetchone()
                    return self.send_json(200,{"resume":json.loads(row["analysis"]),"created_at":row["created_at"]} if row else {"resume":None})
                if path=="/api/bookmarks":
                    ids=[r[0] for r in db.execute("SELECT question_id FROM bookmarks WHERE user_id=?",(user["id"],))]
                    return self.send_json(200,{"ids":ids})
                if path=="/api/reports":
                    rows=db.execute("SELECT question_id,reason,detail,status,created_at FROM reports WHERE user_id=? ORDER BY id DESC LIMIT 100",(user["id"],)).fetchall()
                    return self.send_json(200,{"items":[dict(r) for r in rows]})
                if path=="/api/wrong":
                    ids={r[0] for r in db.execute("SELECT question_id FROM attempts WHERE user_id=? AND correct=0",(user["id"],))}
                    questions=json.loads(QUESTIONS_PATH.read_text(encoding="utf-8")); by_id={q['id']:q for q in questions}; items=[]
                    for qid in sorted(ids,reverse=True):
                        q=by_id.get(qid)
                        attempt=db.execute("SELECT chosen FROM attempts WHERE user_id=? AND question_id=? AND correct=0 ORDER BY id DESC LIMIT 1",(user['id'],qid)).fetchone()
                        if q and attempt: items.append({"question_id":qid,"topic":q['topic'],"question":q['question'],"chosen":attempt['chosen'],"answer":q['correct_answer'],"explanation":q['explanation']})
                    return self.send_json(200,{"items":items[:100]})
                return self.send_json(404,{"error":"Route not found"})
        candidate = (STATIC / ("index.html" if path=="/" else path.lstrip("/"))).resolve()
        if not candidate.is_relative_to(STATIC.resolve()) or not candidate.is_file(): return self.send_json(404,{"error":"Not found"})
        raw=candidate.read_bytes(); self.send_response(200); self.send_header("Content-Type",mimetypes.guess_type(str(candidate))[0] or "application/octet-stream"); self.send_header("Content-Length",str(len(raw))); self.send_header("Cache-Control","no-store"); self.end_headers(); self.wfile.write(raw)
    def dashboard(self, db, user):
        uid=user["id"]; totals=db.execute("SELECT COUNT(*) attempts, COALESCE(SUM(correct),0) correct FROM attempts WHERE user_id=?",(uid,)).fetchone(); assessments=db.execute("SELECT kind,score,total FROM assessments WHERE user_id=?",(uid,)).fetchall(); interview_count=db.execute("SELECT COUNT(*) FROM interview_sessions WHERE user_id=?",(uid,)).fetchone()[0]
        questions=json.loads(QUESTIONS_PATH.read_text(encoding="utf-8")); topics={q['id']:q['topic'] for q in questions}; stats={}
        for row in db.execute("SELECT question_id,correct FROM attempts WHERE user_id=?",(uid,)):
            topic=topics.get(row['question_id'])
            if topic: stats.setdefault(topic,[0,0]); stats[topic][0]+=1; stats[topic][1]+=row['correct']
        weak=sorted((topic for topic,(count,right) in stats.items() if count>=3 and right/count<.6),key=lambda t:stats[t][1]/stats[t][0])[:5]
        assessed_kinds={r['kind'] for r in assessments}; readiness=round(sum(r['score']/r['total']*100 for r in assessments)/len(assessments)) if len(assessments)>=3 and len(assessed_kinds)>=3 else None
        return {"questions_attempted":totals["attempts"],"questions_correct":totals["correct"],"accuracy":round(100*totals["correct"]/totals["attempts"],1) if totals["attempts"] else None,"assessment_count":len(assessments),"coding_problems":0,"interview_sessions":interview_count,"placement_readiness":readiness,"target_role":user["target_role"] or None,"weak_topics":weak}
    def do_POST(self):
        try: payload=self.body()
        except Exception as e: return self.send_json(400,{"error":str(e)})
        path=urlparse(self.path).path
        try:
            with connect() as db:
                if path=="/api/auth/google":
                    if not GOOGLE_CLIENT_ID: return self.send_json(503,{"error":"Google sign-in is not configured. Add GOOGLE_CLIENT_ID to the app's .env file."})
                    origin=self.headers.get("Origin")
                    if origin and origin.rstrip("/") != f"http://{self.headers.get('Host','')}" and origin.rstrip("/") != f"https://{self.headers.get('Host','')}":
                        return self.send_json(403,{"error":"Sign-in request origin did not match this app."})
                    credential=str(payload.get("credential", ""))
                    if not credential or len(credential)>12000: return self.send_json(400,{"error":"Google sign-in credential is missing or invalid."})
                    try: claims=google_claims(credential)
                    except (ValueError, RuntimeError) as exc: return self.send_json(401,{"error":str(exc)})
                    except Exception: return self.send_json(503,{"error":"Google sign-in could not be verified right now. Check your connection and try again."})
                    email=str(claims["email"]).strip().lower(); sub=str(claims["sub"]); name=str(claims.get("name") or email.split("@")[0]).strip()[:100]
                    user=db.execute("SELECT * FROM users WHERE google_sub=?",(sub,)).fetchone()
                    if not user:
                        user=db.execute("SELECT * FROM users WHERE email=?",(email,)).fetchone()
                        if user:
                            domain=email.rsplit("@",1)[-1]
                            if domain not in ("gmail.com","googlemail.com") and claims.get("hd") != domain:
                                return self.send_json(409,{"error":"This email already has a password account. Sign in with your password first, then connect Google from account settings."})
                            db.execute("UPDATE users SET google_sub=? WHERE id=?",(sub,user["id"]))
                            user=db.execute("SELECT * FROM users WHERE id=?",(user["id"],)).fetchone()
                        else:
                            salt=secrets.token_hex(16); random_hash=secrets.token_hex(32)
                            cur=db.execute("INSERT INTO users(name,email,salt,password_hash,created_at,google_sub) VALUES(?,?,?,?,?,?)",(name,email,salt,random_hash,now(),sub))
                            user=db.execute("SELECT * FROM users WHERE id=?",(cur.lastrowid,)).fetchone()
                    profile={"id":user["id"],"name":user["name"],"email":user["email"],"target_role":user["target_role"]}
                    return self.issue_session(db,user["id"],profile)
                if path=="/api/register":
                    name=str(payload.get("name","")).strip()[:100]; email=str(payload.get("email","")).strip().lower(); password=str(payload.get("password",""))
                    if len(name)<2 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",email) or len(password)<10: return self.send_json(400,{"error":"Enter a name, valid email, and password of at least 10 characters."})
                    salt=secrets.token_hex(16); cur=db.execute("INSERT INTO users(name,email,salt,password_hash,created_at) VALUES(?,?,?,?,?)",(name,email,salt,pw_hash(password,salt),now())); uid=cur.lastrowid
                    return self.issue_session(db,uid,{"id":uid,"name":name,"email":email,"target_role":""})
                if path=="/api/login":
                    user=db.execute("SELECT * FROM users WHERE email=?",(str(payload.get("email"," ")).strip().lower(),)).fetchone()
                    if not user or not hmac.compare_digest(user["password_hash"],pw_hash(str(payload.get("password","")),user["salt"])): return self.send_json(401,{"error":"Email or password is incorrect."})
                    return self.issue_session(db,user["id"],{"id":user["id"],"name":user["name"],"email":user["email"],"target_role":user["target_role"]})
                user=self.auth(db)
                if not user and path=="/api/resume/analyze":
                    text=extract_file(payload["file_name"],bytes.fromhex(payload.get("hex",""))) if payload.get("file_name") else str(payload.get("text",""))
                    return self.send_json(200,{"resume":extract_resume(text),"created_at":now(),"saved":False})
                if not user and path=="/api/attempt":
                    q=self.find_question(int(payload.get("question_id",0)))
                    if not q:return self.send_json(404,{"error":"Question not found"})
                    correct=str(payload.get("answer",""))==q["correct_answer"]
                    return self.send_json(200,{"correct":correct,"answer":q["correct_answer"],"explanation":q["explanation"],"saved":False})
                if not user and path=="/api/assessment/submit":
                    graded=[]
                    for answer in payload.get("answers",[]):
                        q=self.find_question(int(answer.get("question_id",0)))
                        if q:graded.append(str(answer.get("answer",""))==q["correct_answer"])
                    total=len(graded); score=sum(graded)
                    return self.send_json(200,{"score":score,"total":total,"percent":round(score/total*100) if total else 0,"readiness":"Guest preview — not saved"})
                if not user and path=="/api/sql/execute": return self.execute_sql(payload)
                if not user and path=="/api/interview/evaluate": return self.evaluate_interview(payload)
                if path=="/api/logout":
                    token=self.headers.get("Authorization", "").removeprefix("Bearer "); db.execute("DELETE FROM sessions WHERE token_hash=?",(token_hash(token),)); return self.send_json(200,{"ok":True})
                if not user: return self.send_json(401,{"error":"Sign in first to save your work."})
                uid=user["id"]
                if path=="/api/target-role":
                    role=str(payload.get("role", "")).strip()[:100]; db.execute("UPDATE users SET target_role=? WHERE id=?",(role,uid)); return self.send_json(200,{"target_role":role})
                if path=="/api/resume/analyze":
                    if payload.get("file_name"):
                        raw=bytes.fromhex(payload.get("hex", "")); text=extract_file(payload["file_name"],raw)
                    else: text=str(payload.get("text",""))
                    analysis=extract_resume(text); db.execute("INSERT INTO resumes(user_id,raw_text,analysis,created_at) VALUES(?,?,?,?)",(uid,text,json.dumps(analysis,ensure_ascii=False),now())); return self.send_json(200,{"resume":analysis})
                if path=="/api/attempt":
                    qid=int(payload.get("question_id",0)); q=self.find_question(qid)
                    if not q:return self.send_json(404,{"error":"Question not found"})
                    correct=str(payload.get("answer",""))==q["correct_answer"]; db.execute("INSERT INTO attempts(user_id,question_id,chosen,correct,seconds,created_at) VALUES(?,?,?,?,?,?)",(uid,qid,str(payload.get("answer","")),int(correct),max(0,int(payload.get("seconds",0))),now()))
                    if not correct: db.execute("INSERT INTO reports(user_id,question_id,reason,detail,status,created_at) VALUES(?,?,?,?,?,?)",(uid,qid,"Wrong answer","Saved automatically to your review list.","review",now()))
                    return self.send_json(200,{"correct":correct,"answer":q["correct_answer"],"explanation":q["explanation"]})
                if path=="/api/assessment/submit":
                    answers=payload.get("answers",[]); graded=[]
                    saved=[]
                    for answer in answers:
                        q=self.find_question(int(answer.get("question_id",0)))
                        if q:
                            selected=str(answer.get("answer","")); correct=selected==q["correct_answer"]
                            graded.append(correct); saved.append((uid,q['id'],selected,int(correct),0,now()))
                    score=sum(graded); total=len(graded); kind=str(payload.get("kind","Initial assessment"))[:80]
                    if total:
                        db.execute("INSERT INTO assessments(user_id,kind,score,total,created_at) VALUES(?,?,?,?,?)",(uid,kind,score,total,now()))
                        db.executemany("INSERT INTO attempts(user_id,question_id,chosen,correct,seconds,created_at) VALUES(?,?,?,?,?,?)",saved)
                    return self.send_json(200,{"score":score,"total":total,"percent":round(score/total*100) if total else 0,"readiness":"Assessment Required" if total<10 else "Readiness evidence recorded"})
                if path=="/api/bookmarks/toggle":
                    qid=int(payload.get("question_id",0)); found=db.execute("SELECT 1 FROM bookmarks WHERE user_id=? AND question_id=?",(uid,qid)).fetchone()
                    if found: db.execute("DELETE FROM bookmarks WHERE user_id=? AND question_id=?",(uid,qid)); saved=False
                    else: db.execute("INSERT INTO bookmarks(user_id,question_id) VALUES(?,?)",(uid,qid)); saved=True
                    return self.send_json(200,{"saved":saved})
                if path=="/api/reports":
                    db.execute("INSERT INTO reports(user_id,question_id,reason,detail,created_at) VALUES(?,?,?,?,?)",(uid,int(payload.get("question_id",0)),str(payload.get("reason","Other"))[:50],str(payload.get("detail",""))[:500],now())); return self.send_json(201,{"ok":True})
                if path=="/api/interview/save":
                    answer=str(payload.get("answer",""))[:10000]; kind=str(payload.get("kind","Technical"))[:40]
                    db.execute("INSERT INTO interview_sessions(user_id,kind,answer,created_at) VALUES(?,?,?,?)",(uid,kind,answer,now())); return self.send_json(201,{"ok":True})
                if path=="/api/sql/execute": return self.execute_sql(payload)
                if path=="/api/interview/evaluate": return self.evaluate_interview(payload)
                return self.send_json(404,{"error":"Route not found"})
        except sqlite3.IntegrityError: return self.send_json(409,{"error":"An account with that email already exists."})
        except (ValueError, KeyError, zipfile.BadZipFile) as e: return self.send_json(400,{"error":str(e)})
        except Exception as e:
            print(f"Request error: {e}"); return self.send_json(500,{"error":"The request could not be completed."})
    def issue_session(self,db,uid,profile):
        token=secrets.token_urlsafe(36); db.execute("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)",(token_hash(token),uid,int(time.time())+60*60*24*7)); return self.send_json(200,{"token":token,"user":profile})
    def find_question(self,qid):
        qs=json.loads(QUESTIONS_PATH.read_text(encoding="utf-8")); return next((q for q in qs if q["id"]==qid),None)
    def execute_sql(self,payload):
        con=sqlite3.connect(":memory:"); con.row_factory=sqlite3.Row
        try:
            con.executescript("CREATE TABLE candidates(name TEXT,department TEXT,score INTEGER); INSERT INTO candidates VALUES ('Asha','Computer Science',82),('Noah','Electronics',74),('Mira','Computer Science',91),('Ishan','Information Technology',68),('Zoya','Electronics',88);")
            con.set_authorizer(lambda action,arg1,arg2,db,trigger: sqlite3.SQLITE_OK if action in (sqlite3.SQLITE_SELECT,sqlite3.SQLITE_READ,sqlite3.SQLITE_FUNCTION) else sqlite3.SQLITE_DENY)
            cur=con.execute(str(payload.get("query","")))
            if cur.description is None:return self.send_json(400,{"error":"Submit a SELECT query that returns rows."})
            rows=[dict(r) for r in cur.fetchmany(101)]; return self.send_json(200,{"columns":[c[0] for c in cur.description],"rows":rows,"row_count":len(rows)})
        except sqlite3.Error as e:return self.send_json(400,{"error":str(e)})
        finally:con.close()
    def evaluate_interview(self,payload):
        answer=str(payload.get("answer"," ")).strip(); words=re.findall(r"\b\w+\b",answer); role=str(payload.get("role","your target role")); kind=str(payload.get("kind","Technical"))
        if len(words)<5:return self.send_json(200,{"score":None,"feedback":"Add a few complete sentences. Your answer is too short for useful rubric feedback.","strengths":[],"improvements":["Explain your approach, a specific example, and the result."],"basis":"Local answer-structure rubric; no AI model was used."})
        terms=sum(1 for t in ["because","therefore","for example","measured","improved","trade-off","result"] if t in answer.lower()); structure=10 if len(words)>=25 else 6; evidence=min(10,4+terms); specificity=min(10,4+len(set(w.lower() for w in words))/12); score=round((structure+evidence+specificity)/3,1)
        return self.send_json(200,{"score":score,"feedback":f"Your {kind.lower()} response has {len(words)} words and {terms} evidence markers. Use a specific example related to {role}, and make the outcome explicit.","strengths":["You provided a complete response."],"improvements":["Add a concrete example and measurable outcome.","Explain one decision or trade-off you made."],"basis":"Local answer-structure rubric; no AI model was used."})

def main():
    init_db(); host=os.environ.get("CAREERIQ_HOST","127.0.0.1"); port=int(os.environ.get("CAREERIQ_PORT","8000")); print(f"CareerIQ ready at http://{host}:{port}"); ThreadingHTTPServer((host,port),Handler).serve_forever()

if __name__=="__main__": main()
