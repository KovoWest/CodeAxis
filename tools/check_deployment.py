"""역할: HTTPS 인증서 검증과 실제 DB 준비 응답을 점검한다. 실패 시 0이 아닌 종료 코드를 반환한다.
알림 전송은 하지 않는다. 운영 모니터링은 이 종료 코드와 systemd journal을 수집하면 된다.
"""
import argparse
import json
import os
import sys
import urllib.parse
import urllib.request

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url',default='https://'+os.environ.get('SITE_DOMAIN',''))
    args=parser.parse_args()
    parsed=urllib.parse.urlsplit(args.url)
    if parsed.scheme!='https' or not parsed.hostname or parsed.username or parsed.password or parsed.query or parsed.fragment:
        parser.error('인증서 검증이 가능한 HTTPS 사이트 주소가 필요합니다.')
    url=args.url.rstrip('/')+'/api/v1/health'
    with urllib.request.urlopen(url,timeout=10) as response:
        if urllib.parse.urlsplit(response.geturl()).scheme!='https': raise RuntimeError('HTTPS 연결이 유지되지 않았습니다.')
        value=json.load(response)
        if response.status!=200 or value.get('status')!='UP' or value.get('mode')!='PERSISTENT':
            raise RuntimeError('API 또는 DB가 준비되지 않았습니다.')
    print('HTTPS and persistent API readiness: UP')

if __name__=='__main__':
    try: main()
    except Exception as error:
        print('Deployment check failed: '+str(error),file=sys.stderr)
        raise SystemExit(1)
