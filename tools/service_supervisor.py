"""역할: 이 도구가 시작한 개발 서버만 감시하고 종료 시 재시작한다.
수정 위치: 포트/점검 간격은 아래 상수. DB 값은 backend/.env.mysql.local.
운영 배포는 Compose 사용. 웹 브라우저에 서버 실행 권한을 부여하지 않는다.
"""
import json
import msvcrt
import os
from pathlib import Path
import socket
import subprocess
import time
import urllib.request
from mysql_target import database_target, load_settings

ROOT = Path(__file__).resolve().parents[1]
RUNTIME = ROOT / '.tools/service'
RUNTIME.mkdir(parents=True, exist_ok=True)
lock = (RUNTIME / 'supervisor.lock').open('a+b')
lock.seek(0)
try:
    msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
except OSError:
    raise SystemExit('CodeAxis supervisor is already running.')

def port_open(port,host='127.0.0.1'):
    try:
        with socket.create_connection((host, port), timeout=1): return True
    except OSError: return False

def healthy(url):
    try:
        with urllib.request.urlopen(url, timeout=3) as response:
            return response.status == 200 and json.load(response).get('status') == 'UP'
    except Exception: return False

services = {
    # DB는 별도 자식으로 기동한다. 백엔드 프로세스 트리 종료 시 DB까지 종료되지 않도록 분리한다.
    'backend': {'port':8080, 'command':['powershell.exe','-NoProfile','-ExecutionPolicy','Bypass','-File',str(ROOT/'tools/Start-Backend.ps1'),'-SkipMySqlStart'], 'cwd':ROOT},
    'frontend': {'port':5173, 'command':['cmd.exe','/d','/c','npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort'], 'cwd':ROOT/'frontend'},
}
# 검증 후 실제 채점을 활성화한 PC에서만 Judge0 자동 시작을 추가한다. 비밀 값은 출력하지 않는다.
settings = ROOT/'backend/.env.mysql.local'
database = database_target(load_settings(settings))
if settings.exists() and any(line.strip()=='JUDGE_MODE=judge0' for line in settings.read_text(encoding='utf-8-sig').splitlines()):
    services['judge'] = {'port':2358,'command':['powershell.exe','-NoProfile','-ExecutionPolicy','Bypass','-File',str(ROOT/'tools/Start-Judge0.ps1')],'cwd':ROOT,'keepalive':True}
for item in services.values(): item.update(process=None, log=None, failures=0, retry_at=0, started_at=0, external=False)
stop = RUNTIME/'stop.request'
stop.unlink(missing_ok=True)
env = os.environ.copy()
env['VITE_API_MODE'] = 'server'
# 실제 설치된 JDK 17을 우선 선택한다. Start-Backend는 JAVA_HOME이 유효한지 재검사한다.
jdk = Path(r'C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot')
if jdk.exists(): env['JAVA_HOME'] = str(jdk)
flags = subprocess.CREATE_NO_WINDOW
mysql_retry_at = 0
mysql_recovery = None
try:
    while not stop.exists():
        now = time.time()
        state = {'supervisorPid':os.getpid(), 'checkedAt':now, 'services':{}}
        state['database'] = {**database,'listening':port_open(database['port'],database['host'])}
        for name, item in services.items():
            process = item['process']
            if process is not None and process.poll() is not None:
                item['log'].close()
                item['process'] = None
                item['failures'] = item['failures'] + 1 if now-item['started_at'] < 120 else 1
                item['retry_at'] = now + min(60, 2 ** min(item['failures'], 6))
                process = None
            if process is None:
                # 다른 터미널에서 이미 실행한 프로세스는 인계받거나 종료하지 않는다.
                item['external'] = port_open(item['port']) and not item.get('keepalive',False)
                if not item['external'] and now >= item['retry_at']:
                    path = RUNTIME/(name+'.log')
                    if path.exists() and path.stat().st_size > 5*1024*1024:
                        path.replace(RUNTIME/(name+'.previous.log'))
                    item['log'] = path.open('ab', buffering=0)
                    item['log'].write(b'\n--- CodeAxis supervisor start ---\n')
                    process = subprocess.Popen(item['command'],cwd=item['cwd'],env=env,stdout=item['log'],stderr=subprocess.STDOUT,creationflags=flags)
                    item['process'] = process
                    item['started_at'] = now
            state['services'][name] = {'pid':process.pid if process else None,'external':item['external'], 'listening':port_open(item['port']), 'retryAt':item['retry_at']}
        state['apiReady'] = healthy('http://127.0.0.1:8080/api/v1/health')
        state['proxyReady'] = healthy('http://127.0.0.1:5173/api/v1/health')
        # DB 프로세스만 종료된 경우에도 기존 데이터 디렉터리로 재기동한다. 초기화/삭제는 수행하지 않는다.
        if database['managedLocal'] and not port_open(database['port'],database['host']) and now >= mysql_retry_at and (mysql_recovery is None or mysql_recovery.poll() is not None):
            mysql_recovery = subprocess.Popen(['powershell.exe','-NoProfile','-ExecutionPolicy','Bypass','-File',str(ROOT/'tools/Start-MySql.ps1')],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,creationflags=flags)
            mysql_retry_at = now+60
        temporary = RUNTIME/'status.tmp'
        temporary.write_text(json.dumps(state,indent=2),encoding='utf-8')
        temporary.replace(RUNTIME/'status.json')
        time.sleep(5)
finally:
    # 명시적인 종료 요청에도 이 감시 도구가 시작한 자식 프로세스만 종료한다.
    for item in services.values():
        process = item['process']
        if process and process.poll() is None:
            subprocess.run(['taskkill.exe','/PID',str(process.pid),'/T','/F'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,creationflags=flags)
        if item['log']: item['log'].close()
    lock.close()
