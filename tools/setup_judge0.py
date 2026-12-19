"""허용된 개발용 Judge0 설정을 생성한다. Docker 설치는 이 스크립트에서 수행하지 않는다.

WSL Ubuntu에서 실행: python3 setup_judge0.py --directory /opt/codeaxis-judge0
기존 암호는 유지하며 비밀을 출력하지 않는다. 파일·볼륨 삭제나 기존 서비스 중단은 하지 않는다.
"""
import argparse
import os
from pathlib import Path
import secrets
import shutil

parser=argparse.ArgumentParser()
parser.add_argument('--directory',required=True)
args=parser.parse_args()
root=Path(__file__).resolve().parents[1]
directory=Path(args.directory).resolve()
directory.mkdir(parents=True,exist_ok=True)
os.chmod(directory,0o700)
config=directory/'judge0.conf'
if not config.exists():
    template=(root/'infra/judge0/judge0.conf.example').read_text(encoding='utf-8')
    for key in ['AUTHN_TOKEN','POSTGRES_PASSWORD','REDIS_PASSWORD']:
        template=template.replace(key+'=\n',key+'='+secrets.token_hex(32)+'\n')
    config.write_text(template,encoding='utf-8')
    # 상위 폴더 0700이 호스트 접근을 막는다. 컨테이너의 non-root 서비스는 읽기 전용 bind 파일을 읽어야 한다.
    os.chmod(config,0o644)
shutil.copyfile(root/'infra/judge0/compose.yml',directory/'compose.yml')
for filename in ['Dockerfile','seeds.rb']:
    shutil.copyfile(root/'infra/judge0'/filename,directory/filename)
print('Judge0 runtime configuration prepared. Existing secrets preserved.')
