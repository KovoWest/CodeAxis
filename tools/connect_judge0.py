"""검증을 통과한 개발용 Judge0 설정을 로컬 백엔드 환경 파일에 연결한다.
비밀은 출력하지 않으며 기존 환경 파일은 무시된 .tools 아래에 보존한다.
실행: python tools/connect_judge0.py (Windows, WSL Ubuntu 필요)
"""
import datetime
import json
from pathlib import Path
import subprocess
import urllib.request

root = Path(__file__).resolve().parent.parent
def read_wsl(path):
    return subprocess.check_output(['wsl.exe','-d','Ubuntu','-u','root','--','cat',path]).decode('utf-8')

report = json.loads(read_wsl('/opt/codeaxis-judge0/probe.json'))
required = {'python','time_limit','memory_limit','network','process_limit','filesystem','c_stdio','c_compile_error','c_time_limit','c_runtime_error','c_memory_limit','c_process_limit','c_network'}
if {row['name'] for row in report} != required:
    raise SystemExit('격리 실행 검증을 먼저 완료하세요.')
settings = dict(line.split('=',1) for line in read_wsl('/opt/codeaxis-judge0/judge0.conf').splitlines() if '=' in line and not line.startswith('#'))
token = settings['AUTHN_TOKEN']
if not token: raise SystemExit('인증 토큰이 필요합니다.')
request = urllib.request.Request('http://127.0.0.1:2358/config_info',headers={'X-Auth-Token':token})
with urllib.request.urlopen(request,timeout=10) as response:
    config = json.load(response)
if config.get('enable_network') is not False or config.get('allow_enable_network') is not False:
    raise SystemExit('실행 네트워크 차단 설정을 확인하세요.')
target = root/'backend/.env.mysql.local'
if not target.exists(): raise SystemExit('기존 MySQL 환경 파일이 필요합니다.')
original = target.read_text(encoding='utf-8-sig')
backup = root/'.tools/judge-backups'/datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')
backup.mkdir(parents=True)
(backup/'env.mysql.local').write_text(original,encoding='utf-8')
updates = {'JUDGE_MODE':'judge0','JUDGE0_URL':'http://127.0.0.1:2358','JUDGE0_TOKEN':token,'JUDGE0_LANGUAGES':'Python=71,C=50','JUDGE_ENABLED_LANGUAGES':'Python','JUDGE_ENABLED_PROBLEMS':'1001'}
lines = [line for line in original.splitlines() if line.split('=',1)[0] not in updates]
target.write_text('\n'.join(lines+['']+[key+'='+value for key,value in updates.items()])+'\n',encoding='utf-8')
print('Local Judge0 connection saved. Restart backend. Existing configuration backed up; secrets were not printed.')
