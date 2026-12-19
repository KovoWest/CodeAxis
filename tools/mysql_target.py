"""역할: 실제 DB_URL로 서버 주소와 자동 관리 범위를 판정한다. 비밀번호를 출력하지 않는다."""
import json
from pathlib import Path
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parents[1]

def load_settings(path):
    return dict(line.split('=',1) for line in path.read_text(encoding='utf-8-sig').splitlines() if '=' in line and not line.lstrip().startswith('#'))

def database_target(settings):
    url=settings.get('DB_URL','')
    if not url.startswith('jdbc:mysql://'):raise ValueError('MySQL JDBC 설정이 필요합니다.')
    parsed=urlsplit(url.removeprefix('jdbc:'))
    if not parsed.hostname or parsed.username or parsed.password:raise ValueError('MySQL 주소 형식을 확인하세요.')
    port=parsed.port or 3306
    # 자동 생성/재기동 권한은 프로젝트 전용 3308 인스턴스에만 한정한다.
    # 사용자의 3306 Windows 서비스나 원격 DB는 읽기 점검만 하고 시작/종료하지 않는다.
    managed=parsed.hostname in ('127.0.0.1','localhost') and port==3308
    if settings.get('MYSQL_MANAGED_LOCAL','').lower()=='false':managed=False
    return {'host':parsed.hostname,'port':port,'database':parsed.path.strip('/'),'managedLocal':managed}

if __name__=='__main__':
    try: print(json.dumps(database_target(load_settings(ROOT/'backend/.env.mysql.local'))))
    except Exception:raise SystemExit('DB target configuration is invalid. No secrets printed.')
