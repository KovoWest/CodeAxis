"""역할: 검증한 3306 설정만 앱에 적용한다. 3308 데이터는 복사/삭제하지 않는다.
관리자 root로 접속한 경우 DB 한 개에만 권한을 가진 신규 앱 계정을 생성한다.
"""
import datetime
import json
from pathlib import Path
import secrets
from urllib.parse import urlsplit
from check_mysql_connection import ROOT,settings,check,mysql_query

def main():
    candidate=ROOT/'backend/.env.mysql.3306.local'
    config=settings(candidate)
    parsed=urlsplit(config.get('DB_URL','').removeprefix('jdbc:'))
    if parsed.hostname not in ('127.0.0.1','localhost') or parsed.port!=3306:
        raise ValueError('Candidate must target local port 3306.')
    if not config.get('MYSQL_USER') or not config.get('MYSQL_PASSWORD'):
        raise ValueError('Enter working 3306 credentials in the private candidate file first.')
    report=check(candidate,ensure_database=True)
    if report['tables'] and 'flyway_schema_history' not in report['tables']:
        raise ValueError('Existing database has unrelated tables. Active configuration preserved.')
    if config['MYSQL_USER']=='root':
        # 기존 계정 암호는 변경하지 않는다. 임의 이름으로 생성해 다른 앱과의 충돌을 피한다.
        user='codeaxis_app_'+secrets.token_hex(4);password=secrets.token_hex(32)
        database=report['database']
        mysql_query(config,"CREATE USER '"+user+"'@'127.0.0.1' IDENTIFIED BY '"+password+"'; GRANT ALL PRIVILEGES ON `"+database+"`.* TO '"+user+"'@'127.0.0.1';")
        config.update(MYSQL_USER=user,MYSQL_PASSWORD=password)
    active=ROOT/'backend/.env.mysql.local'
    backup=ROOT/'.tools/mysql-switch-backups'/datetime.datetime.now().strftime('%Y%m%d%H%M%S%f')
    backup.mkdir(parents=True)
    (backup/'previous.env').write_bytes(active.read_bytes())
    # 이 단계에서 Judge0와 나머지 로컬 설정은 보존한다.
    updates={key:config[key] for key in ('DB_URL','MYSQL_USER','MYSQL_PASSWORD')}
    updates['MYSQL_MANAGED_LOCAL']='false'
    lines=[line for line in active.read_text(encoding='utf-8-sig').splitlines() if line.split('=',1)[0] not in updates]
    pending=backup/'verified.env'
    pending.write_text('\n'.join(lines+['']+[key+'='+value for key,value in updates.items()])+'\n',encoding='utf-8')
    pending.chmod(0o600)
    check(pending)
    # 짧은 쓰기 중에도 실행 설정이 반쯤 저장되지 않도록 같은 폴더에서 원자적으로 교체한다.
    replacement=active.with_name('.env.mysql.local.pending')
    replacement.write_bytes(pending.read_bytes());replacement.chmod(0o600)
    replacement.replace(active)
    print(json.dumps({'configuredPort':3306,'database':report['database'],'previousConfigurationBackedUp':True,'oldDatabasePreserved':True,'restartRequired':True}))

if __name__=='__main__':
    try:main()
    except Exception as error:
        # 드라이버 원문 오류나 SQL/비밀번호를 출력하지 않는다.
        print('3306 configuration not applied: '+(str(error) if isinstance(error,ValueError) else type(error).__name__))
        raise SystemExit(1)
