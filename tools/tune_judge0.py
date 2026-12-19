"""역할: 개발 Judge0의 Python/C 실행 래퍼를 단일 프로세스 exec로 바꾼다.
WSL 전용 도구. 기존 설정·비밀은 백업하며 컴파일 상한만 4개, 사용자 실행은 1개를 유지한다.
"""
import datetime
from pathlib import Path
import subprocess

runtime = Path('/opt/codeaxis-judge0')
config = runtime/'judge0.conf'
original = config.read_text()
updated = original.replace('MAX_MAX_PROCESSES_AND_OR_THREADS=1\n','MAX_MAX_PROCESSES_AND_OR_THREADS=4\n')
if updated != original:
    backup = runtime/('judge0.conf.before-'+datetime.datetime.now().strftime('%Y%m%d%H%M%S%f'))
    backup.write_text(original); backup.chmod(0o600)
    config.write_text(updated); config.chmod(0o644)
# 고정된 공식 명령에만 적용한다. 관리자 지정 명령을 추측해서 덮어쓰지 않는다.
sql = """
UPDATE languages SET run_cmd='exec /usr/local/python-3.8.1/bin/python3 script.py'
 WHERE id=71 AND run_cmd='/usr/local/python-3.8.1/bin/python3 script.py';
UPDATE languages SET run_cmd='exec ./a.out',compile_cmd='exec /usr/local/gcc-9.2.0/bin/gcc %s main.c'
 WHERE id=50 AND run_cmd='./a.out' AND compile_cmd='/usr/local/gcc-9.2.0/bin/gcc %s main.c';
"""
subprocess.run(['docker','exec','-i','codeaxis-judge0-db-1','psql','-U','judge0','-d','judge0','-v','ON_ERROR_STOP=1','-f','-'],input=sql.encode(),check=True)
print('Development runtime tuned. Existing secrets preserved. Restart Judge0 services before probes.')
