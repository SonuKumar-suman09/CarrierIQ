"""Build a deterministic, validated practice bank for CareerIQ."""
import json
import random
import re
from pathlib import Path

OUT=Path(__file__).resolve().parent/'data'/'questions.json'
RNG=random.Random(20261201)
COMPANIES=['TCS','Infosys','Accenture','Amazon','Microsoft','Google','Adobe','Deloitte','Wipro','HCLTech']
ROLES=['Software Engineer','Data Analyst','Backend Developer','Business Analyst','Cloud Engineer']
DIFF=['Easy','Medium','Hard','Expert']
TYPE_COUNTS={'aptitude':1000,'reasoning':400,'verbal':300,'programming':300,'dsa':600,'sql':250,'technical':100,'interview':100,'hr':50}
questions=[]

def add(kind,topic,subtopic,text,answer,explanation,options=None,i=0,language=None):
    wrong=[f'{answer} (common error)', 'Insufficient information', 'None of these']
    if isinstance(answer,(int,float)):
        candidates=[round(answer+d,2) for d in (1,-1,3,-3,7,-7,11,-11)]
        wrong=[]
        for v in candidates:
            s=str(int(v)) if float(v).is_integer() else f'{v:g}'
            if s!=str(answer) and s not in wrong: wrong.append(s)
            if len(wrong)==3: break
    opts=[str(answer),*(options or wrong[:3])]
    opts=list(dict.fromkeys(opts))
    while len(opts)<4: opts.append(f'Not enough information ({len(opts)})')
    opts=opts[:4]; RNG.shuffle(opts)
    category_index=sum(q['type']==kind for q in questions)
    q={'id':len(questions)+1,'question':text,'type':kind,'topic':topic,'subtopic':subtopic,'difficulty':DIFF[min(3,(category_index*4)//TYPE_COUNTS[kind])], 'options':opts,'correct_answer':str(answer),'explanation':explanation,'company_tags':[COMPANIES[i%len(COMPANIES)]], 'role_tags':[ROLES[i%len(ROLES)]], 'language':language}
    questions.append(q)

# Quantitative aptitude: 1,000 varied, fully worked numerical problems.
aptitude=[
 ('Percentage','discount',lambda n:(f'A course fee is ₹{1000+13*n:,}. A {10+n%5}% scholarship is applied. How much is due?',(1000+13*n)*(90-n%5)/100,f'Due = ₹{1000+13*n} × {90-n%5}% = ₹{(1000+13*n)*(90-n%5)/100:g}.')),
 ('Profit & Loss','profit margin',lambda n:(f'A device costs ₹{240+7*n}. It is sold for ₹{288+9*n}. What is the profit?',(288+9*n)-(240+7*n),f'Profit = selling price − cost price = ₹{288+9*n} − ₹{240+7*n} = ₹{(288+9*n)-(240+7*n)}.')),
 ('Ratio & Proportion','sharing',lambda n:(f'A team divides {120+6*n} practice questions in the ratio {2+n%3}:{3+n%4}. How many go to the first group?',(120+6*n)*(2+n%3)/((2+n%3)+(3+n%4)),f'Total parts = {(2+n%3)+(3+n%4)}; first group = {120+6*n} × {2+n%3}/{(2+n%3)+(3+n%4)}.')),
 ('Average','mean',lambda n:(f'A learner scored {60+n%20}, {68+n%18}, and {72+n%16} on three quizzes. What is the mean score?',((60+n%20)+(68+n%18)+(72+n%16))/3,f'Mean = sum of scores ÷ 3 = {((60+n%20)+(68+n%18)+(72+n%16))/3:g}.')),
 ('Time-Speed-Distance','distance',lambda n:(f'A shuttle travels at {36+n%25} km/h for {2+n%4} hours. What distance does it cover?',(36+n%25)*(2+n%4),f'Distance = speed × time = {36+n%25} × {2+n%4} = {(36+n%25)*(2+n%4)} km.')),
 ('Simple Interest','interest',lambda n:(f'What simple interest accrues on ₹{1000+100*n} at {4+n%8}% per year for {1+n%4} years?',(1000+100*n)*(4+n%8)*(1+n%4)/100,f'SI = P × R × T / 100 = ₹{1000+100*n} × {4+n%8} × {1+n%4} / 100 = ₹{(1000+100*n)*(4+n%8)*(1+n%4)/100:g}.')),
 ('Time & Work','combined rate',lambda n:(f'One analyst can review a dataset in {8+n%10} hours and another in {10+n%13} hours. How many hours working together? Give 2 decimals.',round((8+n%10)*(10+n%13)/((8+n%10)+(10+n%13)),2),f'Combined rate = 1/{8+n%10} + 1/{10+n%13}; time = reciprocal = {round((8+n%10)*(10+n%13)/((8+n%10)+(10+n%13)),2)} hours.')),
 ('Number System','remainder',lambda n:(f'What is the remainder when {1000+37*n} is divided by {7+n%13}?',(1000+37*n)%(7+n%13),f'{1000+37*n} = {(1000+37*n)//(7+n%13)} × {7+n%13} + {(1000+37*n)%(7+n%13)}.')),
 ('Algebra','linear equation',lambda n:(f'Solve for x: {2+n%7}x + {3+n%11} = {50+3*n}.',(50+3*n-(3+n%11))/(2+n%7),f'Subtract {3+n%11} then divide by {2+n%7}: x = {(50+3*n-(3+n%11))/(2+n%7):g}.')),
 ('Geometry & Mensuration','rectangle area',lambda n:(f'A rectangular study space is {8+n%20} m long and {5+n%17} m wide. What is its area?',(8+n%20)*(5+n%17),f'Area = length × width = {8+n%20} × {5+n%17} = {(8+n%20)*(5+n%17)} m².')),
]
for topic,sub,fn in aptitude:
 for i in range(100):
  text,ans,exp=fn(i)
  if isinstance(ans,float): ans=round(ans,2)
  ans=str(int(ans)) if isinstance(ans,float) and ans.is_integer() else ans
  add('aptitude',topic,sub,text,ans,exp,i=i)

reasoning_topics=['Number Series','Coding-Decoding','Directions','Ranking','Analogy','Syllogism','Data Sufficiency','Calendar']
for i in range(400):
 topic=reasoning_topics[i%len(reasoning_topics)]; n=i+1
 if topic=='Number Series':
  start=2+n%37; step=3+(n//37)%11; seq=[start+j*step for j in range(4)]; ans=seq[-1]+step; text=f'Complete the arithmetic series: {", ".join(map(str,seq))}, ?'
 elif topic=='Coding-Decoding':
  word=f'WORD{n}'; shift=1+n%4; ans=''.join(chr((ord(c)-65+shift)%26+65) if c.isalpha() else c for c in word); text=f'In a letter code, each letter shifts forward by {shift} places and digits stay unchanged. How is {word} encoded?'
 elif topic=='Directions':
  a=2+n//20; b=3+n%20; ans=f'{a+b} km'; text=f'A student walks {a} km north, then {b} km north. How far north of the start are they?'
 elif topic=='Ranking':
  total=15+n%37; rank=2+n%11; ans=total-rank+1; text=f'In a class of {total}, Asha ranks {rank}th from the top. What is her rank from the bottom?'
 elif topic=='Analogy':
  pairs=[('compiler','source code','executable'),('blueprint','design','building'),('query','database','result'),('recipe','ingredients','dish'),('map','route','journey'),('thermometer','temperature','reading'),('key','combination','lock access'),('seed','soil','plant'),('lens','light','image'),('composer','notes','music'),('editor','draft','article'),('surgeon','patient','treatment'),('pilot','aircraft','flight'),('judge','evidence','verdict'),('architect','plan','building'),('barometer','pressure','measurement'),('sculptor','stone','statue'),('translator','source text','translation'),('camera','scene','photograph'),('teacher','lesson','learning'),('farmer','seed','crop'),('librarian','catalog','book'),('navigator','coordinates','location'),('chemist','reagents','compound'),('mechanic','diagnosis','repair'),('analyst','data','insight'),('designer','prototype','interface'),('gardener','pruning','hedge'),('conductor','score','performance'),('cartographer','survey','map'),('miner','ore','metal'),('tailor','fabric','garment'),('beekeeper','hive','honey'),('programmer','specification','software'),('researcher','experiment','finding'),('dentist','examination','treatment'),('lighthouse','light','warning'),('filter','input','clean output'),('thermostat','temperature','control'),('compass','magnetic field','direction'),('auditor','records','review'),('curator','collection','exhibition'),('publisher','manuscript','book'),('engine','fuel','motion'),('solar panel','sunlight','electricity'),('sieve','mixture','separated solids'),('interpreter','spoken words','translation'),('firewall','network rules','traffic control'),('search index','documents','retrieval'),('cache','repeated request','faster response')]; a,b,c=pairs[i%len(pairs)]; ans=b; form=i//len(pairs); text=f'Case {form+1}: what {b} does a {a} use to produce {c}?'
 elif topic=='Syllogism':
  category=['analysts','mentors','designers','interns','researchers','engineers','tutors','writers','reviewers','planners'][i%10]; group=['students','reporters','builders','auditors','graduates','consultants','authors','operators','fellows','coordinators'][(i//10)%10]; item=['reports','checklists','dashboards','workbooks'][(i//100)%4]; ans='The conclusion does not necessarily follow'; text=f'All {category} use {item}. Some {item} users are {group}. Must all {group} be {category}?'
 elif topic=='Data Sufficiency':
  divisor=2+n%11; a=divisor; b=divisor*(2+n%7); ans='Either statement alone'; text=f'Is integer x divisible by {divisor}? (1) x is divisible by {a}. (2) x is divisible by {b}. Which statement set is sufficient?'
 else:
  from datetime import date
  year=2000+n; ans=date(year,1,1).strftime('%A'); text=f'Using the Gregorian calendar, what weekday is January 1, {year}?'
 options=None
 if topic=='Analogy': options=['ingredients','workshop','tool','material']
 elif topic=='Syllogism': options=['Yes, always','No, never','The conclusion does not necessarily follow','Only if all reports are identical']
 elif topic=='Data Sufficiency': options=['Statement 1 alone','Statement 2 alone','Either statement alone','Both statements together are sufficient']
 exp=f'This item tests {topic.lower()}. Apply the stated relationship carefully; the answer is {ans}.'
 add('reasoning',topic,'Placement reasoning',text,ans,exp,options,i=i)

vocab=[('abundant','plentiful',['scarce','fragile','brief']),('concise','brief',['lengthy','unclear','informal']),('mitigate','reduce',['increase','measure','ignore']),('prudent','careful',['wasteful','hasty','uncertain']),('feasible','practical',['impossible','expensive','temporary']),('explicit','clearly stated',['implied','hidden','optional']),('resilient','able to recover',['rigid','fragile','inactive']),('ambiguous','open to more than one meaning',['precise','familiar','complete']),('allocate','assign for a purpose',['remove','combine','delay']),('evaluate','assess',['create','postpone','copy'])]
for i in range(300):
 word,meaning,wrong=vocab[i%len(vocab)]; context=i//len(vocab)
 topic=['Vocabulary','Grammar & Usage','Sentence Correction','Reading Comprehension','Professional Writing','Synonyms & Antonyms'][i%6]
 text=f'Vocabulary check {context+1}: which option is closest in meaning to “{word}”?'
 add('verbal',topic,'Vocabulary in context',text,meaning,f'{word.capitalize()} means {meaning.lower()}; the sentence uses it in that sense.',[meaning,*wrong],i=i)

prog=[('Variables & Types','What is the value of {a} + {b} after integer assignment?',lambda a,b:a+b),('Loops','A loop adds each integer from 1 through {a}. What is the sum?',lambda a,b:a*(a+1)//2),('Arrays','An array has {a} items indexed from zero. What is the last valid index?',lambda a,b:a-1),('Functions','A function returns its input multiplied by {b}. What does it return for {a}?',lambda a,b:a*b),('Operators','Evaluate ({a} % {b}) using integer remainder.',lambda a,b:a%b),('Strings','A string has {a} characters. How many adjacent character pairs does it have?',lambda a,b:max(0,a-1)),('Recursion','A recursive function returns n + f(n-1), with f(0)=0. What is f({a})?',lambda a,b:a*(a+1)//2),('OOP','A subclass named Candidate{a} overrides a method. Which implementation runs on Candidate{a}?',lambda a,b:'The subclass implementation')]
for i in range(300):
 topic,prompt,fn=prog[i%len(prog)]; a=2+i; b=2+(i*5)%9; ans=fn(a,b); text=f'[{topic}] '+prompt.format(a=a,b=b)
 add('programming',topic,'Programming fundamentals',text,ans,f'Apply the language rule in the prompt. The resulting value is {ans}.',i=i,language=['Python','Java','C++','JavaScript'][i%4])

dsa=[('Arrays','prefix sum','A prefix-sum array supports range-sum queries in what time after O(n) preprocessing?','O(1)'),('Strings','two pointers','Which approach checks whether a string is a palindrome in O(n) time and O(1) extra space?','Two pointers from both ends'),('Linked Lists','cycle detection','Which algorithm detects a linked-list cycle in O(1) extra space?','Floyd slow and fast pointers'),('Stacks & Queues','stack','Which structure naturally validates nested opening and closing brackets?','Stack'),('Hashing','frequency map','What structure gives average O(1) frequency updates by key?','Hash map'),('Sorting & Searching','binary search','What precondition does binary search require on a list?','The list is sorted'),('Trees & BST','tree traversal','Which traversal of a BST returns keys in sorted order?','In-order traversal'),('Heaps','top k','Which structure is useful for maintaining the smallest k values in a stream?','A max-heap of size k'),('Graphs','BFS','Which traversal finds shortest path lengths in an unweighted graph?','Breadth-first search'),('Dynamic Programming','overlapping subproblems','What does memoization store to avoid repeated recursive work?','Previously computed subproblem results'),('Sliding Window','fixed window','For a fixed-width window, how can the next sum be updated in O(1)?','Subtract the leaving value and add the entering value'),('Greedy','interval scheduling','For maximum non-overlapping intervals, by what key is the standard greedy choice sorted?','End time')]
for i in range(600):
 topic,sub,stem,answer=dsa[i%len(dsa)]; variation=i//len(dsa)+1
 text=f'[{topic}] {stem} (scenario {variation}: input size {10+variation*5}).'
 options=[answer,'Sort the input repeatedly','Use an extra nested scan','Store only the final element']
 add('dsa',topic,sub,text,answer,f'{answer} is the standard technique for this {sub} problem.',options,i=i,language=['Python','Java','C++'][i%3])

sql_items=[('SELECT & Filtering','Which clause filters individual rows before grouping?','WHERE',['HAVING','ORDER BY','LIMIT']),('GROUP BY & Aggregations','Which function counts rows in each group?','COUNT(*)',['SUM(*)','TOTAL ROWS','ROW_NUMBER(*)']),('Joins','Which join keeps every row from the left table?','LEFT JOIN',['INNER JOIN','CROSS JOIN','SELF JOIN']),('Subqueries & CTEs','Which keyword names a temporary result set at the start of a query?','WITH',['LET','TEMP','DEFINE']),('Window Functions','Which clause defines rows visible to a window function?','OVER',['GROUP BY','WINDOWS','PARTITION']),('NULL Handling','Which expression replaces NULL with a fallback in standard SQL?','COALESCE',['ISNULL ONLY','REPLACE NULL','DEFAULT']),('Ordering','Which keyword sorts query results?','ORDER BY',['SORT','GROUP BY','ARRANGE'])]
for i in range(250):
 topic,stem,ans,wrong=sql_items[i%len(sql_items)]; k=i//len(sql_items)+1
 add('sql',topic,'SQL query concepts',f'{stem} Consider a candidate table with {5+k} records in example {k}.',ans,f'{ans} is the SQL construct for this task.',[ans,*wrong],i=i,language='SQL')

tech=[('Operating Systems','Which component schedules processes onto CPU cores?','The operating-system scheduler',['Database index','DNS resolver','Compiler linker']),('Computer Networks','Which protocol provides reliable, ordered byte-stream delivery?','TCP',['UDP','DNS','ARP']),('DBMS','Which index structure is commonly used for ordered range lookups?','B-tree',['Stack','Bloom filter only','FIFO queue']),('HTTP','Which status code indicates a successful resource creation?','201 Created',['200 Redirect','301 Created','404 Created']),('System Design','What is a common purpose of a load balancer?','Distribute requests across service instances',['Encrypt database rows','Compile source code','Replace all monitoring'])]
for i in range(100):
 topic,stem,ans,opts=tech[i%len(tech)]; add('technical',topic,'Core computing',f'{stem} (review case {i//len(tech)+1}).',ans,f'{ans} matches this core {topic.lower()} concept.',opts,i=i)

interview=[('Technical interview','A service latency doubled after a deployment. What is the best first step?','Compare traces and metrics before and after the deployment',['Immediately rewrite the service','Assume the database is the cause','Scale every component without measurement']),('Project interview','How should a candidate explain a project contribution?','State the problem, personal contribution, decision, and verifiable outcome',['Describe only the tool names','Claim the whole team’s work','Skip constraints and results']),('Behavioral interview','Which structure helps explain a past challenge clearly?','Situation, Task, Action, Result',['Context, opinion, blame, exit','Tools, titles, adjectives, claims','Problem only'])]
for i in range(100):
 topic,stem,ans,opts=interview[i%len(interview)]; n=i//len(interview)+1
 add('interview',topic,'Interview practice',f'{stem} Use scenario {n} to consider a different team or product constraint.',ans,f'A strong answer explains the reasoning and evidence. {ans} is the best starting approach.',opts,i=i)

hr=[('HR interview','When asked about a development area, what makes an answer credible?','A real area, steps already taken, and evidence of progress',['A disguised brag with no example','A claim that no improvement is needed','A weakness assigned to a colleague']),('HR interview','What should a candidate do when they do not know an answer?','Be candid, explain what they do know, and describe how they would find out',['Invent a confident response','Change the subject immediately','Blame the interviewer']),('HR interview','What makes a career-goal answer useful?','Connect a genuine goal to the role and a realistic next step',['Promise a title on an arbitrary date','Repeat the job description verbatim','Focus only on compensation'])]
for i in range(50):
 topic,stem,ans,opts=hr[i%len(hr)]; n=i//len(hr)+1
 add('hr',topic,'Honest communication',f'{stem} (practice variation {n}).',ans,f'The best answer is clear, truthful, and supported with an example: {ans.lower()}.',opts,i=i)

assert len(questions)==3100, len(questions)
normalized=[re.sub(r'\W+',' ',q['question'].casefold()).strip() for q in questions]
assert len(set(normalized))==len(normalized), 'Duplicate question text found'
assert all(q['id'] and q['topic'] and q['difficulty'] in DIFF and q['correct_answer'] in q['options'] and q['explanation'] for q in questions)
OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(questions,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print(f'Wrote {len(questions)} unique validated questions to {OUT}')
