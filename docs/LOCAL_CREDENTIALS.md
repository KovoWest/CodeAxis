# 로컬 MySQL 비밀번호와 Git 보호

## 현재 연결

현재 앱은 `127.0.0.1:3308`, DB `campuscode`, 전용 계정 `campuscode`로 연결된다. 비밀번호는 Git에서 제외한 `backend/.env.mysql.local`에만 설정한다. `.env.example`은 공유하는 양식이므로 비밀번호를 입력하지 않는다. `.env.example`을 바꿔도 실행 설정은 바뀌지 않는다.

이번 점검에서는 `.env.example`에 입력된 값을 Git 제외 경로 `.tools/credential-recovery`로 보존하고 예제 파일의 비밀 항목을 비웠다. 입력값은 현재 HEAD와 스테이징에서 발견되지 않았다. 입력한 3306 설정은 `ACCESS_DENIED`였고 기존 3308 연결은 정상이므로 기존 계정과 비밀번호를 교체하지 않았다. 3306 서버의 사용자/비밀번호를 올바르게 맞추기 전까지 앱 설정을 해당 서버로 변경하지 않는다.

MySQL Workbench에서 새 연결을 만들 때:

- Connection Method: Standard TCP/IP
- Hostname: `127.0.0.1`
- Port: **3308**
- Username: `campuscode`
- Password: `backend/.env.mysql.local`의 `MYSQL_PASSWORD` 값. Workbench의 로컬 암호 저장 기능을 사용하고 공유 파일에 적지 않는다.
- Default Schema: `campuscode`

```sql
USE campuscode;
SHOW TABLES;
SELECT version, description, success FROM flyway_schema_history ORDER BY installed_rank;
-- 비밀번호 해시는 조회/공유하지 않고 계정 존재만 확인한다.
SELECT id, display_name FROM app_users ORDER BY id DESC LIMIT 5;
```

생성 확인 테이블은 `app_users`, `bookmarks`, `notes`, `submissions`, `support_inquiries`, `flyway_schema_history`다. Flyway V1~V3가 적용돼 있다. 실제 가입 API→MySQL 저장 검사도 통과했다. 검증 계정 1개가 추가됐고 기존 데이터는 삭제하지 않았다.

## GitHub Desktop 커밋 보호

`.gitignore`는 실제 `.env*`, `.tools`를 제외하고 양식 `.env.example`만 허용한다. Docker 빌드 컨텍스트도 실제 환경 파일을 제외한다. 이 저장소의 로컬 `core.hooksPath`를 `.githooks`로 설정했다. `git hook run pre-commit`으로 동작을 확인했으며 실제 커밋·Push는 실행하지 않았다.

커밋 훅은 다음을 차단하고 비밀 값은 출력하지 않는다.

- 강제로 스테이징한 실제 환경 파일·개발 캐시·개인 키 파일
- 비밀번호/토큰이 채워진 `.env.example`
- 현재 로컬 설정의 알려진 비밀이 스테이징 파일에 그대로 포함된 경우

새 PC에 clone하면 Git의 로컬 설정은 자동으로 복사되지 않으므로 한 번 등록한다.

```sh
git config --local core.hooksPath .githooks
python tools/check_staged_secrets.py
```

Python이 없거나 Git 검사에 실패하면 훅은 커밋을 중단한다. 이 검사는 모든 비밀 형태를 탐지하지 않으며 훅 우회나 과거 커밋의 비밀 제거를 보장하지 않는다. 이미 공개한 비밀은 `.gitignore`만으로 보호되지 않으므로 해당 계정의 비밀번호/토큰 교체가 필요하다. 커밋 전 GitHub Desktop의 변경 파일에서 실제 환경 파일이 없는지도 확인한다.

## 연결 재검사

```powershell
python tools/check_mysql_connection.py
# 검증 계정을 새로 1개 생성하고 실제 가입 저장을 확인할 때만 실행
python tools/verify_mysql_registration.py
```

도구는 옵션 파일로 인증하며 비밀번호를 프로세스 인수나 터미널에 출력하지 않는다. 검사 후 임시 인증 파일은 정리한다. 설정 변경 후에는 감시 도구를 종료하고 완전히 종료된 뒤 다시 시작해야 새 값이 적용된다. 기존 데이터나 DB 계정 암호를 환경 파일 변경만으로 초기화하지 않는다.
