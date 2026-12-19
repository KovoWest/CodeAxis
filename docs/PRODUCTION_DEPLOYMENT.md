# 외부 상시 서비스 배포 준비

현재는 외부 서버·도메인이 없어 **배포 파일과 검증 도구까지만 구성**했다. Windows 개발 서버를 인터넷에 공개하지 않는다. 실제 서비스는 상시 가동 Linux 서버의 Docker Engine/Compose v2, Python 3, Git과 공개 도메인을 준비한 뒤 아래 순서로 배포한다. 앱 서버와 제출 코드 실행 호스트는 분리한다.

## HTTPS 구성

기존 Nginx는 React 정적 파일과 API 프록시를 담당한다. `compose.production.yml`은 앞단에 Caddy HTTPS 진입점을 추가한다. 실제 검증한 버전은 Caddy 2.11.9이고 이미지 digest를 고정했다. [공식 자동 HTTPS 안내](https://caddyserver.com/docs/automatic-https)에 따라 인증서를 발급·갱신하고 HTTP를 HTTPS로 전환한다. 인증서 상태는 별도 볼륨에 보존한다.

1. 저장소를 서버 `/opt/codeaxis`에 배치한다. 이 경로를 바꾸면 systemd 파일도 수정한다.
2. 도메인의 A/AAAA 레코드를 서버로 연결한다. 사용하지 않는 잘못된 AAAA 레코드도 제거/수정한다.
3. 방화벽은 웹 80/443과 제한된 관리용 SSH만 허용한다. DB·API·Judge0 포트를 인터넷에 열지 않는다.
4. 아래 환경 생성·구문 검사·빌드/기동을 수행한다. 실제 도메인·이메일로 바꾸며 예시 주소로 배포하지 않는다.

```sh
cd /opt/codeaxis
python3 tools/prepare_production.py --domain code.your-domain.com --email admin@your-domain.com
docker compose --env-file .env.production -p codeaxis-production -f compose.yml -f compose.production.yml config --quiet
docker compose --env-file .env.production -p codeaxis-production -f compose.yml -f compose.production.yml up -d --build --wait
python3 tools/check_deployment.py --url https://code.your-domain.com
```

생성기는 기존 `.env.production`을 덮어쓰지 않는다. 생성 파일에는 랜덤 DB 비밀번호가 들어가며 터미널에는 출력하지 않는다. Linux에서는 파일 권한 600을 적용한다. Git에 추가하지 않는다. 기존 DB 볼륨의 암호는 파일만 바꿔도 변경되지 않으므로 기존 환경 파일을 보존한다. 배포는 예전 Windows MySQL 데이터를 자동 이전하지 않는다.

운영 오버레이는 `COOKIE_SECURE=true`를 강제한다. HTTP localhost:8088에서 운영 로그인 테스트를 하지 말고 HTTPS 도메인으로 접속한다. 서버의 Docker 데몬이 부팅 시 시작되도록 구성하고 실제 재부팅 후 복구를 검증한다. 컨테이너 `unhealthy`는 자동 재시작 조건이 아니므로 모니터링과 운영 대응이 필요하다.

## DB 백업과 신규 DB 복구 검사

```sh
# 앱과 같은 project/env/compose 조합을 사용한다.
python3 tools/database_backup.py backup --output /var/backups/codeaxis
# 생성된 파일과 같은 이름의 .json 무결성 파일을 함께 보관한다.
python3 tools/database_backup.py restore --file /var/backups/codeaxis/<백업파일>.sql.gz --database campuscode_check_restore
```

백업은 InnoDB `--single-transaction`, 압축, 파일 해시와 manifest를 사용한다. 백업 중 DDL/마이그레이션을 실행하지 않는다. SQL은 개인정보와 제출 코드를 포함할 수 있으므로 접근을 제한하고 별도 저장소에는 암호화해서 보관한다. 이 도구는 원격 전송·암호화를 자동 수행하지 않는다. SHA-256은 손상 검사이며 출처 인증이 아니므로 **직접 생성해 신뢰할 수 있는 백업만 복원**한다.

복원은 `_restore`로 끝나는 신규 DB만 생성한다. 이미 존재하는 DB면 실패하며 DROP이나 운영 DB URL 변경은 하지 않는다. 실패하면 부분 복원 DB를 남긴다. 성공 후 테이블별 행 수, Flyway 버전, 회원 로그인·제출 조회를 격리된 스테이징에서 비교하고 승인 후에만 전환한다. 서버가 없어 현재 운영 MySQL 8.4 컨테이너에서의 실제 dump/복원은 미검증이다. 백업 보관 기간·용량 알림·오프사이트 복사 정책을 별도로 정해야 한다. 이 도구는 오래된 파일을 자동 삭제하지 않는다.

## 정기 실행과 상태 확인

실제 Linux 서버에 배포한 뒤에만 등록한다. 현재 PC에는 이 systemd 타이머를 설치하지 않았다.

```sh
sudo install -m 644 infra/production/codeaxis-{backup,health}.{service,timer} /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now codeaxis-backup.timer codeaxis-health.timer
systemctl list-timers 'codeaxis-*'
journalctl -u codeaxis-health.service -u codeaxis-backup.service
```

백업은 매일, HTTPS/API 준비 검사는 1분 간격이다. 실패는 journal과 비정상 종료 코드로 남으며 이메일·메신저 알림 연동은 별도다. 외부 모니터에서도 `https://도메인/api/v1/health`를 검사해 서버 전체 장애를 감지해야 한다. 인증서 오류를 무시하는 옵션은 제공하지 않는다.

## 실제 코드 실행

기본 운영 환경은 `JUDGE_MODE=simulation`이다. 현재 PC에서는 별도 WSL 개발 Judge0의 Python/C 제한 검증을 수행하지만 이 구성을 운영용 격리 호스트로 간주하지 않는다. 검증된 별도 실행 호스트와 비밀 토큰을 준비한 후 `JUDGE0_URL`, `JUDGE0_TOKEN`, `JUDGE0_LANGUAGES` 등을 환경 파일에 지정한다. TLS 또는 사설망·방화벽으로 통신을 제한하고 운영 커널/이미지에서 언어별로 다시 검증한다. 웹 컨테이너에는 실행 권한이나 Docker 소켓을 주지 않는다.

## 배포/업데이트 중 데이터 보존

업데이트 전 백업, 스테이징 Flyway 검증, 이미지 빌드, 운영 기동, HTTPS 점검 순서로 진행한다. `docker compose down -v`를 사용하지 않는다. 복구 시 코드 이미지와 DB 스키마 호환성을 확인한다. 이전 이미지 실행만으로 DB 마이그레이션이 되돌아가지는 않는다. 외부 DNS·실제 인증서 발급·백업 복원·재부팅 복구는 서버 준비 후 검증할 항목이다.
