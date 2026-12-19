"""실제 API와 격리 Judge0의 평가 흐름을 검증한다. 사용자 코드를 로컬 프로세스로 실행하지 않는다.

앱/DB와 Judge0를 준비한 뒤 실행한다. 검증 전용 계정을 생성하고 결과·선택적 로그인 정보를 Git 제외 경로에 저장한다.
"""
import argparse
import http.cookiejar
import json
from pathlib import Path
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request

parser=argparse.ArgumentParser()
parser.add_argument('--url',default='http://localhost:8080')
parser.add_argument('--report',default='.tools/judge-smoke-result.json')
parser.add_argument('--credentials-out')
args=parser.parse_args()
base=args.url.rstrip('/')+'/api/v1'
client=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))

def call(path,method='GET',body=None):
    headers={}
    if method!='GET':
        csrf=call('/auth/csrf');headers[csrf['headerName']]=csrf['token']
    data=None
    if body is not None:
        if isinstance(body,bytes):data=body;headers['Content-Type']='application/x-www-form-urlencoded'
        else:data=json.dumps(body).encode();headers['Content-Type']='application/json'
    with client.open(urllib.request.Request(base+path,method=method,data=data,headers=headers),timeout=15) as response:
        result=response.read();return json.loads(result) if result else None

capabilities=call('/submissions/capabilities')
assert capabilities['mode']=='judge0' and capabilities['ready'], 'Actual isolated judge is not ready'
assert 1001 in capabilities['problemIds'] and 'Python' in capabilities['languages']
email='judge-smoke-'+secrets.token_hex(6)+'@example.com'
password=secrets.token_urlsafe(24)
call('/auth/register','POST',dict(email=email,password=password,displayName='자동채점 검증'))
call('/auth/login','POST',urllib.parse.urlencode(dict(username=email,password=password)).encode())

correct='''import sys
values = list(map(int, sys.stdin.buffer.read().split()))
n, target = values[:2]
seen = {}
for i, value in enumerate(values[2:2+n]):
    if target-value in seen:
        print(seen[target-value], i)
        break
    seen[value] = i
'''
scenarios=[('correct',correct,'ACCEPTED'),('wrong','print(-1, -1)','WRONG_ANSWER'),('timeout','while True:\n    pass','TIME_LIMIT'),('runtime','raise RuntimeError("fixture error")','RUNTIME_ERROR')]
results=[]
for name,source,expected in scenarios:
    job=call('/submissions','POST',dict(problemId=1001,language='Python',source=source))
    assert job['simulated'] is False
    deadline=time.monotonic()+120
    while True:
        result=call('/me/submissions/'+job['id'])
        if result['status'] not in ['QUEUED','RUNNING']:break
        if time.monotonic()>deadline:raise TimeoutError('Judging did not finish')
        time.sleep(.5)
    assert result['status']==expected, (name,result['status'],result['message'])
    assert result['totalCases']>=3
    if expected=='ACCEPTED':assert result['passedCases']==result['totalCases']
    results.append({key:result[key] for key in ['id','status','passedCases','totalCases','runtimeMs','memoryKb']})
    print(name+': '+result['status'],flush=True)

state=call('/me/learning')
real=[s for s in state['submissions'] if not s['simulated'] and s['status'] not in ['QUEUED','RUNNING','FAILED']]
assert len(real)==4 and len({s['problemId'] for s in real if s['status']=='ACCEPTED'})==1
assert all(s['source']=='' for s in state['submissions']), 'Summary response must not carry source code'
# C 자유 실행은 정답 채점과 구분한다. 표준 입력/출력과 오류를 실제 로그인 API로 확인한다.
native=[]
assert 'C' in call('/practice/capabilities')['languages']
for name,source,stdin,expected in [
    ('c_stdio','#include <stdio.h>\nint main(){int n;scanf("%d",&n);printf("value=%d\\n",n);return 0;}','42\n','EXECUTED'),
    ('c_compile_error','int main( {','','COMPILE_ERROR'),
    ('c_time_limit','int main(){for(;;){}return 0;}','','TIME_LIMIT'),
]:
    result=call('/practice/run','POST',dict(language='C',source=source,stdin=stdin))
    assert result['status']==expected,(name,result['status'],result['error'])
    if name=='c_stdio':assert result['output'].strip()=='value=42'
    native.append(dict(name=name,status=result['status']))
    print(name+': '+result['status'],flush=True)
report=Path(args.report);report.parent.mkdir(parents=True,exist_ok=True)
report.write_text(json.dumps({'results':results,'native':native,'solved':1,'accuracy':25,'ready':True},indent=2),encoding='utf-8')
if args.credentials_out:
    target=Path(args.credentials_out).resolve()
    if '.tools' not in target.parts:raise ValueError('Credentials output must be in ignored .tools directory')
    target.write_text(json.dumps(dict(email=email,password=password)),encoding='utf-8')
    target.chmod(0o600)
print('Actual judge flow passed. Solved=1, accuracy=25%. No source code ran on the web application server.')
