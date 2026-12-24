"""역할: C++ 격리 검증 성공 후에만 개발 PC의 검증된 문제·언어 범위를 확장한다.
기존 DB/토큰은 그대로 두며 로컬 설정을 백업한다. 운영 배포 설정은 변경하지 않는다.
"""
import datetime
import json
from pathlib import Path
import subprocess
ROOT=Path(__file__).resolve().parents[1]
report=json.loads(subprocess.check_output(['wsl.exe','-d','Ubuntu','-u','root','--','cat','/opt/codeaxis-judge0/more-languages.json']).decode('utf-8'))
if report.get('cppReady') is not True or len(report.get('checks',[]))!=6:raise SystemExit('C++ resource/isolation verification is required.')
target=ROOT/'backend/.env.mysql.local';original=target.read_text(encoding='utf-8-sig')
folder=ROOT/'.tools/language-expansion-backups'/datetime.datetime.now().strftime('%Y%m%d%H%M%S%f');folder.mkdir(parents=True)
(folder/'previous.env').write_text(original,encoding='utf-8')
updates={'JUDGE0_LANGUAGES':'Python=71,C=50,C++=54','JUDGE_ENABLED_LANGUAGES':'Python,C,C++','JUDGE_ENABLED_PROBLEMS':'1001,90001,90002,90003'}
lines=[line for line in original.splitlines() if line.split('=',1)[0] not in updates]
pending=target.with_name('.env.mysql.local.pending')
pending.write_text('\n'.join(lines+['']+[key+'='+value for key,value in updates.items()])+'\n',encoding='utf-8');pending.chmod(0o600);pending.replace(target)
print('Verified Python/C/C++ expansion saved. Java remains disabled. Restart backend.')
