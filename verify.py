"""Run an isolated end-to-end smoke check: python verify.py"""
import json
import re
import secrets
import tempfile
import threading
import urllib.error
import urllib.request
import zipfile
from http.server import ThreadingHTTPServer
from io import BytesIO
from pathlib import Path

import server

def main():
    checks=[]
    with tempfile.TemporaryDirectory(prefix='careeriq-check-') as temp:
        server.DB_PATH=Path(temp)/'test.sqlite3'
        server.init_db()
        http=ThreadingHTTPServer(('127.0.0.1',0),server.Handler)
        threading.Thread(target=http.serve_forever,daemon=True).start()
        base=f'http://127.0.0.1:{http.server_address[1]}'
        def request(path,body=None,token=None,extra_headers=None):
            headers={'Content-Type':'application/json'}
            if token: headers['Authorization']='Bearer '+token
            if extra_headers: headers.update(extra_headers)
            req=urllib.request.Request(base+path,data=json.dumps(body).encode() if body is not None else None,headers=headers)
            try:
                with urllib.request.urlopen(req,timeout=8) as response:
                    raw=response.read()
                    try: data=json.loads(raw)
                    except ValueError: data=raw.decode(errors='replace')
                    return response.status,data
            except urllib.error.HTTPError as exc: return exc.code,json.loads(exc.read())
        def response_headers(path):
            with urllib.request.urlopen(base+path,timeout=8) as response: return response.headers
        try:
            bank=json.loads(server.QUESTIONS_PATH.read_text(encoding='utf-8'))
            normalized={tuple(''.join(c.lower() if c.isalnum() else ' ' for c in q['question']).split()) for q in bank}
            checks.append(('Question bank: 3,100 unique items with answers and explanations',len(bank)==3100 and len(normalized)==3100 and all(q['correct_answer'] in q['options'] and q['explanation'] for q in bank)))
            checks.append(('Application health',request('/api/health')[1]['status']=='ready'))
            checks.append(('Google sign-in setup is optional by default',request('/api/auth/google/config')[1]['enabled'] is False and request('/api/auth/google',{'credential':'test'})[0]==503))
            old_client_id=server.GOOGLE_CLIENT_ID; old_verifier=server.google_claims
            try:
                server.GOOGLE_CLIENT_ID='smoke-client-id.apps.googleusercontent.com'
                server.google_claims=lambda credential:{'sub':'google-sub-smoke','email':'google-smoke@gmail.com','email_verified':True,'name':'Google Smoke','iss':'https://accounts.google.com','aud':server.GOOGLE_CLIENT_ID}
                google_config=request('/api/auth/google/config')[1]
                checks.append(('Google sign-in rejects cross-origin requests',request('/api/auth/google',{'credential':'mock' },extra_headers={'Origin':'https://attacker.example'})[0]==403))
                google_status,google_auth=request('/api/auth/google',{'credential':'mock'},extra_headers={'Origin':base})
                checks.append(('Google sign-in creates a verified account and app session',google_status==200 and request('/api/me',token=google_auth.get('token'))[1]['email']=='google-smoke@gmail.com' and google_config['enabled'] and google_config['client_id']==server.GOOGLE_CLIENT_ID))
            finally:
                server.GOOGLE_CLIENT_ID=old_client_id; server.google_claims=old_verifier
            checks.append(('Static app entry point',request('/')[0]==200))
            static_headers=response_headers('/'); api_headers=response_headers('/api/health')
            checks.append(('Static and API responses include browser security headers',static_headers.get('X-Content-Type-Options')=='nosniff' and static_headers.get('Content-Security-Policy') and api_headers.get('X-Frame-Options')=='DENY'))
            html=(server.STATIC/'index.html').read_text(encoding='utf-8')
            js=(server.STATIC/'app.js').read_text(encoding='utf-8')
            theme=(server.STATIC/'theme.js').read_text(encoding='utf-8')
            css=(server.STATIC/'styles.css').read_text(encoding='utf-8')
            checks.append(('Light and dark theme toggle loads before styles and persists preference','/theme.js' in html and 'ciq-theme' in theme and 'data-theme="dark"' in css and 'toggleTheme' in js))
            nav_pages=set(re.findall(r'data-page="([^"]+)"',html))
            render_pages=set(re.findall(r'const pages=\{([^}]+)\}',js)[0].replace(' ', '').split(','))
            render_pages={item.split(':',1)[0] for item in render_pages if ':' in item}
            actions=set(re.findall(r'data-action="([^"]+)"',js))
            handled_actions=set(re.findall(r"action==='([^']+)'",js))
            checks.append(('Every navigation destination and delegated action is wired',nav_pages<=render_pages and actions<=handled_actions and "closest('[data-page]')" in js and "closest('[data-go]')" in js and "closest('[data-action]')" in js and 'data-page="dashboard"' in html and 'href="/"' in html))
            checks.append(('Create-account button opens a live registration form', 'data-action="auth"' in js and "if(action==='auth')return authPrompt()" in js and 'id="auth-form"' in html and "addEventListener('submit',submitAuth)" in js and "api(mode==='register'?'/register':'/login'" in js))
            coding_catalog=request('/api/coding/problems')[1]
            sql_catalog=request('/api/sql/problems')[1]
            coding_topics=' '.join(p['topic'] for p in coding_catalog['items']).lower()
            checks.append(('36 DSA compiler problems cover requested topic families with hidden tests server-side',len(coding_catalog['items'])>=36 and all(p.get('samples') and p.get('constraints') and 'tests' not in p for p in coding_catalog['items']) and all(term in coding_topics for term in ['array','string','searching','sorting','recursion','linked list','stack','queue','tree','graph','dynamic programming'])))
            checks.append(('Compiler input validates languages and challenge ids before execution',request('/api/coding/run',{'problem_id':1,'language':'javascript','source_code':'print(1)'})[0]==400 and request('/api/coding/run',{'problem_id':9999,'language':'python','source_code':'print(1)','submit':True})[0]==404 and server.judge_status(6)=='Compilation Error' and server.judge_status(5)=='Time Limit Exceeded'))
            sql_topics=' '.join(p['topic'] for p in sql_catalog['items']).lower()
            checks.append(('SQL exercise bank includes joins, grouping, subqueries, CTEs and window functions',len(sql_catalog['items'])>=20 and {'employees','departments','orders','products'}<=set(t['name'] for t in sql_catalog['tables']) and all(term in sql_topics for term in ['group by','join','subqueries','ctes','window'])))
            checks.append(('AI hint endpoint labels curated fallback when no AI key is configured',request('/api/coding/hint',{'problem_id':1,'step':0})[1]['source']=='curated'))
            companies=request('/api/companies')[1]['items']; required_companies={'TCS','Infosys','Wipro','Accenture','Cognizant','Capgemini','IBM','Tech Mahindra','HCL','Deloitte','Amazon','Microsoft','Google','Oracle'}
            checks.append(('All 14 company profiles are searchable and available',required_companies<={c['name'] for c in companies} and bool(request('/api/companies?search=Cloud')[1]['items'])))
            company_profile=request('/api/companies/1')[1]
            checks.append(('Company profile includes categories, role focus and a mock test',len(company_profile['mock_test'])==5 and {'Aptitude','Logical reasoning','Verbal ability','Technical MCQ','Coding','SQL','Technical interview','HR interview'}<={q['category'] for q in company_profile['questions']} and 'verified previous' in company_profile['provenance']))
            guest_mock=request('/api/companies/mock-submit',{'company_id':1,'answers':{q['id']:q['answer'] for q in company_profile['mock_test']}})
            checks.append(('Guest company mock test is graded without saving',guest_mock[0]==200 and guest_mock[1]['score']==5 and not guest_mock[1]['saved']))
            checks.append(('Guest navigation stays open and interview room has real browser media controls', "if(!state.user&&state.page" not in js and 'id="start-interview"' in js and 'navigator.mediaDevices?.getUserMedia' in js and 'SpeechRecognition' in js and 'speechSynthesis.speak' in js and 'stopInterviewMedia' in js))
            guest_q=json.loads(server.QUESTIONS_PATH.read_text(encoding='utf-8'))[0]
            guest_resume=request('/api/resume/analyze',{'text':'Taylor Morgan\nEDUCATION\nB.Tech Computer Science\nPROJECTS\nCreated a Python campus app using SQL and React with measurable user feedback.'})
            guest_attempt=request('/api/attempt',{'question_id':guest_q['id'],'answer':guest_q['correct_answer']})
            guest_assessment=request('/api/assessment/submit',{'kind':'Guest baseline','answers':[{'question_id':guest_q['id'],'answer':guest_q['correct_answer']}]})
            guest_sql=request('/api/sql/execute',{'query':'SELECT COUNT(*) AS n FROM candidates'})
            guest_interview=request('/api/interview/evaluate',{'answer':'For example, I checked the data carefully, compared two approaches, and measured the result before making a recommendation.'})
            with server.connect() as db: no_guest_rows=db.execute('SELECT COUNT(*) FROM attempts').fetchone()[0]==0 and db.execute('SELECT COUNT(*) FROM resumes').fetchone()[0]==0
            checks.append(('Guests can analyze a resume, practice, assess, use SQL, and get interview feedback without saving',guest_resume[0]==200 and guest_resume[1]['saved'] is False and guest_attempt[0]==200 and guest_attempt[1]['saved'] is False and guest_assessment[0]==200 and guest_assessment[1]['percent']==100 and guest_sql[0]==200 and guest_interview[0]==200 and no_guest_rows))
            test_email=f'{secrets.token_hex(5)}@example.test'; test_password='correct horse battery staple'
            _,auth=request('/api/register',{'name':'Smoke Student','email':test_email,'password':test_password})
            token=auth['token']; zero=request('/api/dashboard',token=token)[1]
            checks.append(('New account starts with zero progress',zero['questions_attempted']==0 and zero['assessment_count']==0 and zero['placement_readiness'] is None))
            checks.append(('Authentication bounds oversized passwords before hashing',request('/api/register',{'name':'Oversize','email':f'{secrets.token_hex(5)}@example.test','password':'x'*257})[0]==400 and request('/api/login',{'email':test_email,'password':'x'*257})[0]==401))
            profile='Alex Morgan\nalex@example.com\nEDUCATION\nB.Tech Computer Science, North Institute, CGPA: 8.1, 2025\nSKILLS\nPython SQL React\nPROJECTS\nCampus planning portal built with Python and React\nEXPERIENCE\nSoftware intern'
            resume_response=request('/api/resume/analyze',{'text':profile,'job_description':'Python SQL React Java data analyst dashboard'},token)[1]
            r=resume_response['resume']
            checks.append(('Resume facts and missing-data labels',r['name']=='Alex Morgan' and {'Python','SQL','React'}.issubset(r['skills']) and 'Java' not in r['skills'] and r['education_details']['cgpa']=='8.1' and r['education_details']['percentage']=='Not mentioned in resume' and r['sections']['Projects']))
            ats=resume_response['ats']
            checks.append(('Evidence-based resume and job match scores persist without returning raw resume text',ats['overall_score']<=100 and ats['job_match_score'] is not None and {'python','sql','react'}<=set(ats['matched_keywords']) and 'java' in ats['missing_keywords'] and 'raw_text' not in resume_response and len(request('/api/resume/history',token=token)[1]['items'])==1))
            sparse=request('/api/resume/analyze',{'text':'Jordan Lee\njordan@example.com\nSkills: JavaScript, SQL. I am seeking a first role and learning web development.'},token)[1]['resume']
            checks.append(('Resume without project, CGPA, or Java stays explicit',not sparse['sections']['Projects'] and sparse['projects']=='Not mentioned in resume' and sparse['education_details']['cgpa']=='Not mentioned in resume' and 'Java' not in sparse['skills'] and 'JavaScript' in sparse['skills']))
            checks.append(('Invalid resume upload rejected by API',request('/api/resume/analyze',{'file_name':'resume.exe','hex':'74657374'},token)[0]==400))
            docx=BytesIO()
            with zipfile.ZipFile(docx,'w') as z: z.writestr('word/document.xml','<w:document xmlns:w="x"><w:body><w:p><w:r><w:t>Alex Morgan, education experience skills projects Python software engineering candidate with complete work history information.</w:t></w:r></w:p></w:body></w:document>')
            checks.append(('DOCX text extraction',len(server.extract_file('resume.docx',docx.getvalue()))>40))
            pdf=b'%PDF-1.4\nstream\nBT (Alex Morgan education projects skills Python SQL experience and substantial readable resume text) Tj ET\nendstream\n%%EOF'
            checks.append(('Text PDF extraction',len(server.extract_file('resume.pdf',pdf))>40))
            try: server.extract_file('resume.exe',b'not a resume'); invalid=False
            except ValueError: invalid=True
            checks.append(('Invalid resume type rejected',invalid))
            q=bank[0]; public=request('/api/questions?limit=1')[1]
            checks.append(('Question answer hidden before attempt','correct_answer' not in public['items'][0]))
            checks.append(('Correct answer recorded',request('/api/attempt',{'question_id':q['id'],'answer':q['correct_answer']},token)[1]['correct']))
            checks.append(('Wrong answer recorded',not request('/api/attempt',{'question_id':q['id'],'answer':'wrong'},token)[1]['correct']))
            checks.append(('Wrong answer review saved',len(request('/api/wrong',token=token)[1]['items'])==1))
            checks.append(('Bookmark add and remove',request('/api/bookmarks/toggle',{'question_id':q['id']},token)[1]['saved'] and not request('/api/bookmarks/toggle',{'question_id':q['id']},token)[1]['saved']))
            checks.append(('Question report saved',request('/api/reports',{'question_id':q['id'],'reason':'Ambiguous'},token)[0]==201))
            checks.append(('Question filters and pagination',request('/api/questions?type=sql&difficulty=Easy&limit=10')[1]['total']>0))
            sql=request('/api/sql/execute',{'query':'SELECT department, COUNT(*) AS n FROM candidates GROUP BY department'},token)
            checks.append(('SQL executes against sample data',sql[0]==200 and sql[1]['row_count']>0))
            checks.append(('SQL write blocked',request('/api/sql/execute',{'query':'DELETE FROM candidates'},token)[0]==400))
            sql_expected=request('/api/sql/execute',{'problem_id':1,'query':server.read_json(server.SQL_PATH)['questions'][0]['solution_sql'],'submit':True},token)
            checks.append(('SQL check compares actual SQLite rows and records private history',sql_expected[0]==200 and sql_expected[1]['status']=='Accepted' and len(request('/api/sql/history',token=token)[1]['items'])>=1))
            sql_error=request('/api/sql/execute',{'problem_id':1,'query':'SELEC broken','submit':True},token)
            checks.append(('SQL syntax errors are returned by SQLite and saved in history',sql_error[0]==400 and request('/api/sql/history',token=token)[1]['items'][0]['status']=='Error'))
            sql_solutions=server.read_json(server.SQL_PATH)['questions']
            sql_solution_results=[request('/api/sql/execute',{'problem_id':q['id'],'query':q['solution_sql'],'submit':True},token) for q in sql_solutions]
            checks.append(('All 23 SQL reference queries execute and match actual SQLite output',len(sql_solution_results)==23 and all(status==200 and response.get('status')=='Accepted' for status,response in sql_solution_results)))
            mock_auth=request('/api/companies/mock-submit',{'company_id':1,'answers':{q['id']:q['answer'] for q in company_profile['mock_test']}},token)
            checks.append(('Signed-in company mock test saves account history',mock_auth[0]==200 and mock_auth[1]['saved'] and len(request('/api/companies/mock-history',token=token)[1]['items'])==1))
            last=None
            for kind,typ in [('Aptitude','aptitude'),('SQL','sql'),('Technical','technical')]:
                questions=[x for x in bank if x['type']==typ][:10]
                last=request('/api/assessment/submit',{'kind':kind,'answers':[{'question_id':q['id'],'answer':q['correct_answer']} for q in questions]},token)[1]
            dashboard=request('/api/dashboard',token=token)[1]
            checks.append(('Assessment scores saved and readiness gate opens after 3 areas',last['score']==10 and dashboard['assessment_count']==3 and dashboard['placement_readiness'] is not None))
            checks.append(('Dashboard practice counters reflect account-scoped completed submissions',dashboard['coding_problems']==0 and dashboard['sql_problems']>=1 and dashboard['resume_analysis_count']==2))
            interview=request('/api/interview/evaluate',{'answer':'For example, I reviewed the slow query plan, added a measured index, and improved response time from 900ms to 240ms. I compared the result under the same workload.','kind':'Technical','role':'Backend Developer'},token)
            request('/api/interview/save',{'kind':'Technical','answer':'A real interview reflection.'},token)
            checks.append(('Interview rubric and saved activity',interview[0]==200 and 0<=interview[1]['score']<=10 and request('/api/dashboard',token=token)[1]['interview_sessions']==1))
            checks.append(('Company preparation catalog',len(request('/api/companies')[1]['items'])>=5))
            checks.append(('Logout and login',request('/api/logout',{},token)[0]==200 and request('/api/me',token=token)[0]==401 and request('/api/login',{'email':test_email,'password':test_password})[0]==200))
            import time
            server._RATE_BUCKETS[('auth','127.0.0.1')]=[time.monotonic()]*12
            checks.append(('Authentication throttling returns 429 after the configured limit',request('/api/login',{'email':test_email,'password':'bad'})[0]==429))
            server._RATE_BUCKETS.pop(('auth','127.0.0.1'),None)
        finally:
            http.shutdown(); http.server_close()
    for title,ok in checks: print(f"{'PASS' if ok else 'FAIL'}  {title}")
    if not all(ok for _,ok in checks): raise SystemExit(1)
    print(f'\n{len(checks)} checks passed.')

if __name__=='__main__': main()
