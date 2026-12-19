"""역할: 운영 Compose DB를 일관된 SQL로 백업하고, 신규 복구 DB에서만 복원을 검증한다.
비밀번호는 컨테이너 환경에서 읽으며 인자/로그로 출력하지 않는다. 자동 삭제·운영 DB 덮어쓰기는 하지 않는다.
"""
import argparse
import datetime
import gzip
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]

def checksum(path):
    digest = hashlib.sha256()
    with path.open('rb') as handle:
        for block in iter(lambda:handle.read(1024*1024),b''): digest.update(block)
    return digest.hexdigest()

def restore_name(value):
    # 운영 DB 이름을 잘못 입력해도 그 DB에 복원하지 못하도록 강제한다.
    if not re.fullmatch(r'[a-z][a-z0-9_]{0,47}_restore',value):
        raise ValueError('복구 DB 이름은 소문자/숫자/_ 조합이며 _restore로 끝나야 합니다.')
    return value

def verify_backup(path):
    manifest = json.loads(path.with_name(path.name+'.json').read_text(encoding='utf-8'))
    if manifest.get('file') != path.name or manifest.get('sha256') != checksum(path):
        raise ValueError('백업 무결성 확인 실패. 복원을 시작하지 않습니다.')
    # 손상된 gzip은 DB를 만들기 전에 검사한다.
    with gzip.open(path,'rb') as handle:
        for _ in iter(lambda:handle.read(1024*1024),b''): pass

def cli(args):
    return ['docker','compose','--env-file',str(args.env_file),'-p',args.project,'-f',str(ROOT/'compose.yml'),'-f',str(ROOT/'compose.production.yml')]

def backup(args):
    args.output.mkdir(parents=True,exist_ok=True)
    args.output.chmod(0o700)
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    target = args.output/('codeaxis-'+stamp+'.sql.gz')
    partial = target.with_name(target.name+'.partial')
    # --single-transaction은 InnoDB의 일관된 스냅샷을 생성한다. 백업 중 스키마 변경은 금지한다.
    command = cli(args)+['exec','-T','db','sh','-ec','export MYSQL_PWD="$MYSQL_PASSWORD"; exec mysqldump -h127.0.0.1 -u"$MYSQL_USER" --single-transaction --quick --no-tablespaces --set-gtid-purged=OFF --hex-blob "$MYSQL_DATABASE"']
    with partial.open('xb') as raw:
        partial.chmod(0o600)
        # stderr는 별도 파일에 저장해 파이프 교착을 피하고 DB 비밀을 터미널에 출력하지 않는다.
        with target.with_name(target.name+'.errors.log').open('xb') as errors:
            os.chmod(errors.name,0o600)
            with subprocess.Popen(command,stdout=subprocess.PIPE,stderr=errors,cwd=ROOT) as process:
                with gzip.GzipFile(fileobj=raw,mode='wb') as compressed:
                    for block in iter(lambda:process.stdout.read(1024*1024),b''): compressed.write(block)
                if process.wait() != 0: raise RuntimeError('백업 실패. partial 파일을 복원에 사용하지 마세요. 오류 로그를 확인하세요.')
    partial.replace(target)
    manifest = target.with_name(target.name+'.json')
    with manifest.open('x',encoding='utf-8') as handle:
        manifest.chmod(0o600)
        json.dump({'file':target.name,'sha256':checksum(target),'createdAt':stamp,'format':'mysql-single-transaction-sql-gzip'},handle,indent=2)
    print('Backup completed: '+str(target))

def restore(args):
    name = restore_name(args.database)
    verify_backup(args.file)
    # CREATE DATABASE는 이미 존재하면 실패한다. DROP/IF NOT EXISTS를 사용하지 않는다.
    create = 'export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"; exec mysql -h127.0.0.1 -uroot -e "CREATE DATABASE '+name+' CHARACTER SET utf8mb4"'
    subprocess.run(cli(args)+['exec','-T','db','sh','-ec',create],check=True,cwd=ROOT,stdout=subprocess.DEVNULL)
    command = cli(args)+['exec','-T','db','sh','-ec','export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"; exec mysql -h127.0.0.1 -uroot --binary-mode "$1"','restore',name]
    # 실패하면 부분 복원 DB를 남겨 조사할 수 있도록 한다. 운영 연결 URL은 변경하지 않는다.
    with gzip.open(args.file,'rb') as source:
        with subprocess.Popen(command,stdin=subprocess.PIPE,cwd=ROOT) as process:
            try:
                for block in iter(lambda:source.read(1024*1024),b''): process.stdin.write(block)
            finally: process.stdin.close()
            if process.wait()!=0: raise RuntimeError('복원 실패. 신규 복구 DB를 확인하세요. 운영 DB는 변경하지 않았습니다.')
    print('Restored to separate database: '+name+'. Application connection was not changed.')

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--env-file',type=Path,default=ROOT/'.env.production')
    parser.add_argument('--project',default='codeaxis-production')
    commands = parser.add_subparsers(dest='action',required=True)
    create = commands.add_parser('backup'); create.add_argument('--output',type=Path,default=ROOT/'.tools/backups')
    load = commands.add_parser('restore'); load.add_argument('--file',type=Path,required=True); load.add_argument('--database',required=True)
    args = parser.parse_args()
    if not args.env_file.is_file(): parser.error('운영 환경 파일이 필요합니다.')
    if args.action=='backup': backup(args)
    else: restore(args)

if __name__=='__main__':
    try: main()
    except Exception as error:
        print('Operation failed: '+str(error),file=sys.stderr)
        raise SystemExit(1)
