"""Focused contract checks for CareerIQ's adaptive AI interviewer."""
import io
import json
import server

class MockResponse:
    def __init__(self, payload): self.payload=payload
    def __enter__(self): return self
    def __exit__(self,*args): return False
    def read(self): return json.dumps(self.payload).encode()

def call(payload, model_result):
    handler=object.__new__(server.Handler)
    handler.send_json=lambda code,data:(code,data)
    old_key,old_open=server.OPENAI_API_KEY,server.urllib.request.urlopen
    captured={}
    def mocked_open(request,timeout):
        captured['request']=json.loads(request.data)
        return MockResponse({'output':[{'type':'message','content':[{'type':'output_text','text':json.dumps(model_result)}]}]})
    server.OPENAI_API_KEY='test-key'; server.urllib.request.urlopen=mocked_open
    try: result=handler.adaptive_interview_turn(payload)
    finally: server.OPENAI_API_KEY=old_key; server.urllib.request.urlopen=old_open
    return result,captured.get('request',{})

def output(quality,question,difficulty='Medium'):
    return {'done':False,'next_question':question,'question_type':'Follow-up','difficulty':difficulty,'evaluation':{'quality':quality,'score':7,'accuracy':'Evaluated against the answer.','feedback':'Useful feedback.','strengths':['Explained a key idea.'],'improvements':['Add a concrete example.']},'closing_message':''}

def main():
    base={'mode':'answer','ai_consent':True,'role':'Data Analyst','kind':'Technical','current_question':'How do you handle missing values?','answer':'', 'difficulty':'Medium','turn_number':2,'history':[{'question':'What tools have you used?','answer':'Python and Pandas','quality':'correct','feedback':'Good','question_type':'Technical','difficulty':'Easy'}],'resume_evidence':{'skills':['Python','Pandas'],'projects':['A sales dashboard built with SQL']}}
    scenarios=[('correct','I use fillna with a median for skewed numeric data.','Can you explain how you would choose between median and mean imputation?','Hard'),('partial','I sometimes remove null rows, depending on the data.','What factors would help you decide whether to remove or impute those rows?','Medium'),('incorrect','I replace every missing value with zero because it is simple.','What can go wrong when zero is not a meaningful value for a missing observation?','Easy'),('vague','I clean the data before using it.','Could you give a concrete example of a data cleaning decision you made?','Medium'),('unknown','I have not worked with missing values yet.','That is fine. What would you inspect first when a dataset has incomplete fields?','Easy')]
    for quality,answer,question,difficulty in scenarios:
        payload={**base,'answer':answer}; (code,result),request=call(payload,output(quality,question,difficulty))
        assert code==200 and result.get('ai_generated') and result['next_question']==question,(quality,result)
        sent=json.loads(request['input']); assert sent['previous_turns']==base['history'] and sent['candidate_answer']==answer and sent['resume_evidence']['project_details']==base['resume_evidence']['projects']
    (code,result),request=call({**base,'ai_consent':False},output('correct','x'))
    assert code==400 and not request
    js=open('static/interview.js',encoding='utf-8').read()
    assert "api(\"/interview/turn\"" in js and 'currentQuestion:initial.next_question' in js and 'interviewBuildQuestions(' not in js
    print('PASS  adaptive contract: correct, partial, incorrect, vague, and unknown answer paths preserve prior context')
    print('PASS  consent gate and frontend dynamic question loop')

if __name__=='__main__': main()
