"""역할: 신규 3문제×Python/C/C++의 실제 채점과 제출 보존을 검사한다. 검증 계정 1개를 생성한다.
소스는 HTTP로 격리 Judge0에만 전달하며 이 도구나 웹 서버에서 실행하지 않는다.
"""
import http.cookiejar
import json
from pathlib import Path
import secrets
import time
import urllib.parse
import urllib.request

base='http://localhost:8080/api/v1'
client=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
def call(path,method='GET',body=None):
    headers={};data=None
    if method!='GET':
        token=call('/auth/csrf');headers[token['headerName']]=token['token']
    if body is not None:
        if isinstance(body,bytes):data=body;headers['Content-Type']='application/x-www-form-urlencoded'
        else:data=json.dumps(body).encode();headers['Content-Type']='application/json'
    with client.open(urllib.request.Request(base+path,data=data,headers=headers,method=method),timeout=15) as response:
        result=response.read();return json.loads(result) if result else None

email='expansion-check-'+secrets.token_hex(10)+'@example.com';password=secrets.token_urlsafe(24)
capabilities=call('/submissions/capabilities')
assert capabilities['ready'] and all(id in capabilities['problemIds'] for id in [90001,90002,90003])
call('/auth/register','POST',dict(email=email,password=password,displayName='문제 확장 검증'))
call('/auth/login','POST',urllib.parse.urlencode(dict(username=email,password=password)).encode())
operations={90001:('print(sum(values))','long long result=0;for(int i=0;i<n;i++){long long x;scanf("%lld",&x);result+=x;}printf("%lld\\n",result);','long long result=0,x;for(int i=0;i<n;i++){std::cin>>x;result+=x;}std::cout<<result<<"\\n";'),
90002:('print(min(values),max(values))','int lo=1000001,hi=-1000001;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x<lo)lo=x;if(x>hi)hi=x;}printf("%d %d\\n",lo,hi);','int lo=1000001,hi=-1000001,x;for(int i=0;i<n;i++){std::cin>>x;if(x<lo)lo=x;if(x>hi)hi=x;}std::cout<<lo<<" "<<hi<<"\\n";'),
90003:('print(sum(x%2==0 for x in values))','int count=0;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(x%2==0)count++;}printf("%d\\n",count);','int count=0,x;for(int i=0;i<n;i++){std::cin>>x;if(x%2==0)count++;}std::cout<<count<<"\\n";')}
results=[]
for id,(python,c,cpp) in operations.items():
    sources={'Python':'import sys\nvalues=list(map(int,sys.stdin.read().split()))[1:]\n'+python,
        'C':'#include <stdio.h>\nint main(){int n;scanf("%d",&n);'+c+'return 0;}',
        'C++':'#include <iostream>\nint main(){int n;std::cin>>n;'+cpp+'return 0;}'}
    for language,source in sources.items():
        job=call('/submissions','POST',dict(problemId=id,language=language,source=source))
        deadline=time.monotonic()+120
        while True:
            result=call('/me/submissions/'+job['id'])
            if result['status'] not in ('QUEUED','RUNNING'):break
            if time.monotonic()>deadline:raise TimeoutError('채점 대기 시간 초과')
            time.sleep(.7)
        assert result['status']=='ACCEPTED',(id,language,result['status'],result['message'])
        assert result['passedCases']==result['totalCases']==3
        assert result['source']==source
        results.append(dict(problemId=id,language=language,status=result['status'],passedCases=3))
        print(str(id)+' '+language+': ACCEPTED',flush=True)
state=call('/me/learning');assert len(state['submissions'])==9
assert all(s['source']=='' for s in state['submissions'])
path=Path('.tools/expanded-learning-report.json');path.parent.mkdir(exist_ok=True);path.write_text(json.dumps(results,indent=2))
print('All nine language/problem combinations passed. Private inputs were not printed.')
