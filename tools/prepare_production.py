"""역할: 비밀을 출력하지 않고 운영 환경 파일을 생성한다. 기존 파일은 절대 덮어쓰지 않는다.
사용: python tools/prepare_production.py --domain code.example.com --email admin@example.com
실제 배포·DNS 변경·포트 공개는 이 도구가 수행하지 않는다.
"""
import argparse
import ipaddress
from pathlib import Path
import re
import secrets

def validate_domain(value):
    value = value.strip().lower()
    if len(value) > 253 or not re.fullmatch(r'(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}',value):
        raise ValueError('프로토콜/포트/경로가 없는 공개 도메인을 지정하세요.')
    try:
        ipaddress.ip_address(value)
    except ValueError:
        pass
    else:
        raise ValueError('IP 대신 공개 도메인이 필요합니다.')
    if value.endswith(('.localhost','.local','.internal','.test','.example')):
        raise ValueError('운영 인증서용 공개 도메인이 필요합니다.')
    return value

def prepare(path, domain, email):
    domain = validate_domain(domain)
    if not re.fullmatch(r'[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,63}',email):
        raise ValueError('인증서 연락용 이메일을 확인하세요.')
    content = '\n'.join([
        '# 자동 생성된 운영 전용 비밀 파일. Git에 추가하지 마세요.',
        'SITE_DOMAIN='+domain,'ACME_EMAIL='+email,
        'MYSQL_DATABASE=campuscode','MYSQL_USER=campuscode',
        'MYSQL_PASSWORD='+secrets.token_hex(32),'MYSQL_ROOT_PASSWORD='+secrets.token_hex(32),
        'COOKIE_SECURE=true','JUDGE_MODE=simulation',
        '# 첫 스테이징 검증 후 승인한 이미지 digest로 고정할 수 있습니다.',
        'CADDY_IMAGE=caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0',''])
    # x 모드는 기존 비밀번호와 DB 설정의 우발적인 교체를 막는다.
    with path.open('x',encoding='utf-8') as handle:
        path.chmod(0o600)
        handle.write(content)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--domain',required=True)
    parser.add_argument('--email',required=True)
    args = parser.parse_args()
    target = Path(__file__).resolve().parents[1]/'.env.production'
    prepare(target,args.domain,args.email)
    print('Production environment created. No secrets printed. Deployment has not started.')

if __name__ == '__main__': main()
