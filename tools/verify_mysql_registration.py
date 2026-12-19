"""역할: 실제 회원가입 API의 계정이 로컬 MySQL에 저장되는지 직접 확인한다.
검증 전용 계정 1개가 추가된다. 계정 비밀번호·DB 비밀번호·이메일은 출력하지 않는다.
"""
import http.cookiejar
import json
import secrets
import urllib.request
from check_mysql_connection import ROOT,check

client=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
base='http://localhost:5173/api/v1'
with client.open(base+'/health',timeout=10) as response:
    health=json.load(response)
assert health.get('status')=='UP' and health.get('database')=='MySQL'
with client.open(base+'/auth/csrf',timeout=10) as response:csrf=json.load(response)
email='db-check-'+secrets.token_hex(12)+'@example.com'
body=json.dumps({'email':email,'password':secrets.token_urlsafe(24),'displayName':'DB connection check'}).encode()
request=urllib.request.Request(base+'/auth/register',data=body,headers={'Content-Type':'application/json',csrf['headerName']:csrf['token']})
with client.open(request,timeout=15) as response:assert response.status==201
report=check(ROOT/'backend/.env.mysql.local',verification_email=email)
assert report['apiRegistrationPersisted']
print(json.dumps(report,ensure_ascii=True))
