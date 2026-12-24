"""역할: 스테이징된 비밀 파일·예제의 실제 비밀번호·현재 로컬 비밀 유출을 커밋 전에 차단한다.
비밀 값과 파일 본문은 출력하지 않는다. 보조 검사이며 모든 형태의 비밀을 탐지하는 도구는 아니다.
"""
from pathlib import Path
import re
import subprocess

ROOT=Path(__file__).resolve().parents[1]
KEYS=re.compile(r'^[ \t]*(?:MYSQL_PASSWORD|MYSQL_ROOT_PASSWORD|DB_PASSWORD|JUDGE0_TOKEN|API_KEY|SECRET_KEY|ACCESS_TOKEN)[ \t]*=[ \t]*(.*?)[ \t]*$',re.M)

def inspect_file(name,content,known=()):
    parts=Path(name.replace('\\','/')).parts
    base=parts[-1] if parts else ''
    if '.tools' in parts or (base=='.env' or base.startswith('.env.')) and base!='.env.example':
        return 'private configuration/cache file'
    if base in ('admin.cnf','client.cnf') or base.endswith(('.pem','.key','.p12','.pfx')):
        return 'private credential/key file'
    text=content.decode('utf-8',errors='replace')
    # Windows CRLF의 CR을 비밀번호 값으로 오인하지 않는다. 실제 공백 외 내용이 있으면 차단한다.
    if base=='.env.example' and any(match.group(1).strip() for match in KEYS.finditer(text)):
        return 'example secret values must be empty'
    if re.search(r'-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----',text):
        return 'private key content'
    if any(len(value)>=8 and value.encode() in content for value in known):
        return 'local credential found in staged content'
    return None

def git(*args):
    return subprocess.check_output(['git','-c','safe.directory='+ROOT.as_posix(),*args],cwd=ROOT,stderr=subprocess.DEVNULL)

def main():
    known=[]
    paths=[ROOT/'backend/.env.mysql.local',ROOT/'.env.production',ROOT/'.env']
    # 3306 전환용 관리자 설정 등 추가 로컬 파일의 비밀도 함께 보호한다.
    paths.extend((ROOT/'backend').glob('.env.*.local'))
    recovery=ROOT/'.tools/credential-recovery'
    if recovery.exists(): paths.extend(recovery.glob('*/env.example.private'))
    for path in paths:
        if path.is_file(): known.extend(match.group(1) for match in KEYS.finditer(path.read_text(encoding='utf-8-sig')) if match.group(1))
    names=git('diff','--cached','--name-only','--diff-filter=ACMR','-z').decode('utf-8').split('\0')
    blocked=[]
    for name in filter(None,names):
        reason=inspect_file(name,b'',known)
        if not reason: reason=inspect_file(name,git('show',':'+name),known)
        if reason: blocked.append((name,reason))
    for name,reason in blocked: print('BLOCKED: '+name+' ('+reason+')')
    if blocked:
        print('Commit blocked. Keep secrets in ignored local configuration. Secret values were not printed.')
        return 1
    print('Staged credential check passed. No secret values printed.')
    return 0

if __name__=='__main__':
    try: raise SystemExit(main())
    except subprocess.CalledProcessError:
        print('Cannot inspect staged files. Commit blocked; verify Git configuration.')
        raise SystemExit(1)
