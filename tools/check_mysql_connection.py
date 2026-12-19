"""역할: 비밀번호를 출력하거나 프로세스 인자에 넣지 않고 MySQL 접속과 테이블을 확인한다.
설정은 Spring이 읽는 로컬 properties 형식이며 비밀 파일은 Git 제외 경로에만 보관한다.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parents[1]

def settings(path):
    return dict(line.split('=',1) for line in path.read_text(encoding='utf-8-sig').splitlines() if '=' in line and not line.lstrip().startswith('#'))

def mysql_query(config,sql):
    url=config.get('DB_URL','')
    if not url.startswith('jdbc:mysql://'): raise ValueError('MySQL JDBC 주소가 필요합니다.')
    parsed=urlsplit(url.removeprefix('jdbc:'))
    client=Path(r'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe')
    if not client.is_file(): raise ValueError('MySQL CLI 설치 경로를 확인하세요.')
    runtime=ROOT/'.tools/mysql-connection-check';runtime.mkdir(parents=True,exist_ok=True)
    def option(value):
        return '"'+str(value).replace('\\','\\\\').replace('"','\\"').replace('\n','\\n').replace('\r','\\r')+'"'
    with tempfile.TemporaryDirectory(dir=runtime) as folder:
        options=Path(folder)/'connection.cnf'
        content={'host':parsed.hostname,'port':parsed.port or 3306,'user':config.get('MYSQL_USER',''),'password':config.get('MYSQL_PASSWORD',''),'protocol':'TCP','default-character-set':'utf8mb4'}
        options.write_text('[client]\n'+'\n'.join(key+'='+option(value) for key,value in content.items())+'\n',encoding='utf-8')
        options.chmod(0o600)
        # SQL도 stdin으로 보내 신규 계정 생성 시 비밀번호가 프로세스 인자에 나타나지 않게 한다.
        result=subprocess.run([str(client),'--defaults-file=connection.cnf','--connect-timeout=3','--batch','--skip-column-names'],input=sql.encode('utf-8'),cwd=folder,capture_output=True,timeout=15)
        if result.returncode:
            error=result.stderr.decode('utf-8',errors='replace').lower()
            code='ACCESS_DENIED' if 'access denied' in error else 'UNREACHABLE' if "can't connect" in error else 'DATABASE_ERROR'
            raise RuntimeError(code)
        return result.stdout.decode('utf-8',errors='replace').strip()

def check(path,ensure_database=False,verification_email=None):
    config=settings(path)
    parsed=urlsplit(config.get('DB_URL','').removeprefix('jdbc:'))
    database=parsed.path.strip('/')
    if not re.fullmatch(r'[A-Za-z][A-Za-z0-9_]{0,63}',database) or parsed.username or parsed.password:
        raise ValueError('DB 이름 또는 JDBC 주소를 확인하세요. 비밀번호를 URL에 넣지 마세요.')
    def query(sql):return mysql_query(config,sql)
    query('SELECT 1')
    exists=query("SELECT COUNT(*) FROM information_schema.schemata WHERE schema_name='"+database+"'")=='1'
    if not exists and ensure_database:
        query('CREATE DATABASE `'+database+'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci')
        exists=True
    tables=query("SELECT table_name FROM information_schema.tables WHERE table_schema='"+database+"' ORDER BY table_name").splitlines() if exists else []
    migrations=query('SELECT version FROM `'+database+'`.flyway_schema_history WHERE success=1 ORDER BY installed_rank').splitlines() if 'flyway_schema_history' in tables else []
    report={'connected':True,'host':parsed.hostname,'port':parsed.port or 3306,'database':database,'databaseExists':exists,'tables':tables,'migrationVersions':migrations}
    if verification_email:
        if not re.fullmatch(r'db-check-[a-f0-9]+@example\.com',verification_email):raise ValueError('검증 계정 형식을 확인하세요.')
        report['apiRegistrationPersisted']=query('SELECT COUNT(*) FROM `'+database+"`.app_users WHERE email='"+verification_email+"'")=='1'
    return report

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config',type=Path,default=ROOT/'backend/.env.mysql.local')
    parser.add_argument('--ensure-database',action='store_true')
    args=parser.parse_args()
    try: result=check(args.config,args.ensure_database)
    except Exception as error:
        # 원본 JDBC URL·옵션 파일·비밀번호·드라이버 stderr를 출력하지 않는다.
        code=str(error) if isinstance(error,RuntimeError) and str(error) in ('ACCESS_DENIED','UNREACHABLE','DATABASE_ERROR') else 'INVALID_CONFIGURATION' if isinstance(error,ValueError) else type(error).__name__
        result={'connected':False,'error':code}
    print(json.dumps(result,ensure_ascii=True))
    return 0 if result.get('connected') else 1

if __name__=='__main__':raise SystemExit(main())
