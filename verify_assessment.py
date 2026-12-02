"""Integration checks for Baseline Assessment selection, persistence, and grading."""
import json, secrets, tempfile, threading, urllib.error, urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path
import server

def main():
    old=server.DB_PATH; checks=[]
    with tempfile.TemporaryDirectory(prefix='careeriq-assessment-') as folder:
        server.DB_PATH=Path(folder)/'assessment.sqlite3';server.init_db()
        http=ThreadingHTTPServer(('127.0.0.1',0),server.Handler);threading.Thread(target=http.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{http.server_address[1]}'
        def req(path,body=None,token=None):
            headers={'Content-Type':'application/json'}
            if token:headers['Authorization']='Bearer '+token
            request=urllib.request.Request(base+path,data=json.dumps(body).encode() if body is not None else None,headers=headers)
            try:
                with urllib.request.urlopen(request,timeout=15) as response:return response.status,json.loads(response.read())
            except urllib.error.HTTPError as error:return error.code,json.loads(error.read())
        try:
            _,auth=req('/api/register',{'name':'Assessment Tester','email':f'{secrets.token_hex(4)}@example.test','password':'correct horse battery staple'});token=auth['token']
            _,first=req('/api/assessment/start',{},token);a=first['attempt'];qs=a['questions'];ids=[q['id'] for q in qs]
            categories={c:sum(q['assessment_category']==c for q in qs) for c in ['Aptitude','Logical Reasoning','Verbal Ability','Quantitative Ability','Technical Fundamentals']}
            normalized=[' '.join(''.join(ch.lower() if ch.isalnum() else ' ' for ch in q['question']).split()) for q in qs]
            checks.append(('10 unique questions with distinct topics and balanced category/difficulty mix',len(qs)==10 and len(set(ids))==10 and len(set(normalized))==10 and len({q["topic"] for q in qs})==10 and all(n==2 for n in categories.values()) and sum(q['difficulty']=='Easy' for q in qs)==4 and sum(q['difficulty']=='Medium' for q in qs)==4 and sum(q['difficulty'] in ('Hard','Expert') for q in qs)==2))
            correct=next(x for x in server.read_json(server.QUESTIONS_PATH) if x['id']==ids[0])['correct_answer']
            code,progress=req('/api/assessment/progress',{'attempt_id':a['attempt_id'],'answers':{str(ids[0]):correct},'skipped':[ids[1]],'current_index':5},token)
            _,restored=req('/api/assessment/current',token=token);active=restored['attempt']
            checks.append(('Refresh restores selected answer, skipped state, and current position',code==200 and active['answers'].get(str(ids[0]))==correct and ids[1] in active['skipped'] and active['current_index']==5))
            _,history=req('/api/assessment/history',token=token);record=history['items'][0]
            checks.append(('In-progress attempt history tracks attempted, skipped, and unattempted',record['status']=='in_progress' and record['attempted']==1 and record['skipped']==1 and record['unattempted']==8))
            _,result=req('/api/assessment/submit',{'attempt_id':a['attempt_id'],'answers':[{'question_id':ids[0],'answer':correct}],'skipped':[ids[1]]},token)
            checks.append(('Skipped questions remain ungraded and score uses answered questions',result['score']==1 and result['total']==1 and result['question_total']==10 and result['skipped']==1 and result['unanswered']==8 and result['percent']==100))
            _,history=req('/api/assessment/history',token=token);record=history['items'][0]
            checks.append(('Completed attempt persists score and per-question status',record['status']=='completed' and record['attempted']==1 and record['skipped']==1 and record['unattempted']==8))
            _,second=req('/api/assessment/start',{},token);qs2=second['attempt']['questions'];ids2=[q['id'] for q in qs2]
            checks.append(('Second attempt excludes every question shown in the first attempt',len(ids2)==10 and not(set(ids)&set(ids2)) and len(set(ids2))==10))
            wrong=next(o for o in qs2[0]['options'] if o!=next(x['correct_answer'] for x in server.read_json(server.QUESTIONS_PATH) if x['id']==ids2[0]))
            _,result2=req('/api/assessment/submit',{'attempt_id':second['attempt']['attempt_id'],'answers':[{'question_id':ids2[0],'answer':wrong}]},token)
            checks.append(('Incorrect answers are scored correctly',result2['score']==0 and result2['total']==1 and result2['percent']==0))
            _,third=req('/api/assessment/start',{},token);ids3=[q['id'] for q in third['attempt']['questions']]
            checks.append(('Third attempt also remains fresh across consecutive runs',len(ids3)==10 and not(set(ids)&set(ids3)) and not(set(ids2)&set(ids3))))
            code,exhausted=req('/api/assessment/start',{'seen_ids':list(range(1,5000))})
            checks.append(('Insufficient unseen questions returns a clear conflict without repetition',code==409 and 'not enough unseen questions' in exhausted['error'].lower()))
            js=Path(server.STATIC/'app.js').read_text(encoding='utf-8')
            checks.append(('Skip, previous/next, direct revisit, exit confirmation, and final confirmation are wired',all(x in js for x in ['id="assessment-skip"','id="assessment-prev"','id="assessment-next"','data-assessment-jump','id="assessment-exit"','unanswered question'])))
        finally:http.shutdown();http.server_close()
    server.DB_PATH=old
    for title,ok in checks:print(('PASS' if ok else 'FAIL')+'  '+title)
    if not all(ok for _,ok in checks):raise SystemExit(1)
    print(f'\n{len(checks)} assessment checks passed.')
if __name__=='__main__':main()

