# 실행·배포·복구

## 설정

- H2는 local 프로필을 명시할 때 backend/data 파일을 쓴다. 기본은 MySQL이다. 한 파일에 여러 JVM을 동시에 기동하지 않는다.
- MySQL은 SPRING_PROFILES_ACTIVE=mysql, DB_URL, MYSQL_USER, MYSQL_PASSWORD로 연결한다.
- COOKIE_SECURE=true는 HTTPS 운영 환경에만 설정한다. 세션은 30분이며 앱 재시작 시 로그인이 만료될 수 있다.
- 관리자/교수자 계정은 가입으로 생성할 수 없다. 운영자가 신원을 검증한 뒤 DB에서 해당 사용자 role을 승인하고 재로그인시킨다.
- 현재 인메모리 세션·요청 제한은 단일 앱 인스턴스 기준이다. 수평 확장 전 Spring Session/Redis 및 분산 제한을 도입한다.

## CI

.github/workflows/ci.yml: frontend strict/build, H2·보안·Judge 어댑터 테스트, Chromium UI, 실제 API 브라우저 흐름,
매 실행 생성한 DB 비밀번호로 Docker/MySQL 기동·마이그레이션·HTTP smoke·종료. 비밀번호를 로그에 출력하지 않는다.
현재 로컬에는 Docker가 없으므로 이 워크플로의 원격 실행 성공을 주장하지 않는다.

## 백업과 복구

MySQL 백업은 운영 스케줄러에서 mysqldump --single-transaction을 실행해 암호화 저장소로 보내고 비밀번호는 MYSQL_PWD 또는 비밀 주입 파일로 전달한다.
DB 볼륨 자체 복사만으로 일관된 백업을 보장하지 않는다. 최소 일일 백업과 binlog 기반 시점 복구를 구성하고 별도 서버에 보관한다.
복구는 새 DB에 덤프를 적재 → Flyway 검증 → API smoke → 사용자별 기록 점검 순서다. 운영 DB를 덮어쓰기 전에 복구 리허설을 수행한다.
H2 로컬 백업은 앱을 종료한 뒤 data 디렉터리를 복사한다. .env, 소스 코드, 로그에 백업 비밀번호를 기록하지 않는다.
목표 RPO/RTO는 운영 전 사용자 요구에 맞춰 확정한다.

## Judge0

Judge0는 별도 호스트에 운영하고 최신 보안 패치·검증된 이미지 digest를 사용한다. 공개 기본 API를 사용하지 않는다.
ENABLE_NETWORK=false, ALLOW_ENABLE_NETWORK=false, 호스트 방화벽 egress 차단, 프로세스·시간·메모리·파일 제한을 함께 적용한다.
JUDGE0_URL은 운영자가 지정한 내부 주소만 설정한다. 사용자가 URL·언어 ID·자원 제한을 입력하는 API는 없다.
앱 어댑터가 제한을 요청하는 것만으로 호스트 격리를 보장하지 않는다. 실제 공격·과다 출력·무한루프·네트워크 접근 테스트 후 활성화한다.
현재 프로그램은 케이스별로 별도 실행되며 결과 대기를 최대 30회 조회한다. 장애 작업은 FAILED, 5분 넘는 실행은 복구 실패 처리한다.

## 모니터링

API health는 앱 응답만 확인한다. Compose는 MySQL 연결 health도 별도 확인한다.
운영에서는 로그인 실패율·429·제출 대기/실패·처리 지연·DB 연결·저장 공간·오류 추적을 모니터링한다.
코드 원문·비밀번호·세션 토큰을 로그에 포함하지 않는다. 현재 외부 오류 수집 서비스는 연결하지 않았다.

Judge0 설정 및 자원 필드: [공식 API 문서](https://ce.judge0.com/docs).
