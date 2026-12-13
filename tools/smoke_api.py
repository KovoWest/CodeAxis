"""기동한 API에서 세션·CSRF·영속 학습 흐름을 검사한다. 비밀번호는 실행마다 생성한다."""
import http.cookiejar
import json
import os
import secrets
import urllib.parse
import urllib.request

base=os.environ.get('API_SMOKE_URL','http://localhost:8080')+'/api/v1'
client=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
def call(path,method='GET',body=None):
    headers={}
    if method!='GET':
        token=call('/auth/csrf')
        headers[token['headerName']]=token['token']
    data=None
    if body is not None:
        if isinstance(body,bytes):data=body;headers['Content-Type']='application/x-www-form-urlencoded'
        else:data=json.dumps(body).encode();headers['Content-Type']='application/json'
    with client.open(urllib.request.Request(base+path,data=data,headers=headers,method=method),timeout=20) as response:
        text=response.read()
        return json.loads(text) if text else None
email='smoke-'+secrets.token_hex(8)+'@example.com'
password=secrets.token_urlsafe(24)
call('/auth/register','POST',dict(email=email,password=password,displayName='검증 사용자'))
credentials=urllib.parse.urlencode(dict(username=email,password=password)).encode()
call('/auth/login','POST',credentials)
assert call('/auth/me')['role']=='STUDENT'
call('/me/bookmarks/1001','PUT',dict(saved=True))
call('/me/notes/1001','PUT',dict(content='persistent learning note'))
call('/submissions','POST',dict(problemId=1001,language='Python',source='print(0, 1)'))
call('/auth/logout','POST')
call('/auth/login','POST',credentials)
state=call('/me/learning')
assert 1001 in state['bookmarks'] and state['notes']['1001']=='persistent learning note'
assert state['submissions'][0]['status']=='SIMULATED'
call('/auth/logout','POST')
print('API smoke passed: registration, session, CSRF, bookmarks, notes, submissions, relogin restore')
