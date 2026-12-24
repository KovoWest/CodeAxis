"""역할: 브라우저 관리 기능 검증용 계정만 신규 생성하고 역할을 부여한다.
기존 계정의 역할은 변경하지 않는다. 자격 정보는 .tools에만 보관하며 출력하지 않는다.
"""
import http.cookiejar
import json
import secrets
import urllib.request
import re
from urllib.parse import urlsplit
from check_mysql_connection import ROOT,settings,mysql_query

base='http://localhost:8080/api/v1'
client=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
config=settings(ROOT/'backend/.env.mysql.local')
database=urlsplit(config['DB_URL'].removeprefix('jdbc:')).path.strip('/')
if not re.fullmatch(r'[A-Za-z][A-Za-z0-9_]{0,63}',database):raise SystemExit('Invalid database name.')
accounts={}
for role in ['INSTRUCTOR','ADMIN','STUDENT']:
    email='management-check-'+secrets.token_hex(12)+'@example.com';password=secrets.token_urlsafe(24)
    with client.open(base+'/auth/csrf',timeout=10) as response:token=json.load(response)
    body=json.dumps({'email':email,'password':password,'displayName':'관리검증 '+role}).encode()
    request=urllib.request.Request(base+'/auth/register',data=body,headers={'Content-Type':'application/json',token['headerName']:token['token']})
    with client.open(request,timeout=15) as response:assert response.status==201
    # 이메일은 이 도구가 생성한 고정 접두사+hex 형식이다. 외부 문자열을 SQL에 사용하지 않는다.
    mysql_query(config,"UPDATE `"+database+"`.app_users SET role='"+role+"' WHERE email='"+email+"' AND role='STUDENT'")
    accounts[role]={'email':email,'password':password}
target=ROOT/'.tools/management-test-accounts.json';target.parent.mkdir(exist_ok=True)
target.write_text(json.dumps(accounts),encoding='utf-8');target.chmod(0o600)
print('Created three isolated management verification accounts. Existing roles unchanged; credentials not printed.')
