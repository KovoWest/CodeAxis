# 회원가입 MySQL 연결

## 현재 로컬 구성

2026-12-24 이후 실제 앱 연결은 **127.0.0.1:3306 / campuscode**다. 새 DB에 Flyway V1~V4를 적용했고 이전 3308 데이터는 보존했다. 계정은 `backend/.env.mysql.local`에서 확인한다. 아래 항목은 이전 프로젝트 전용 3308 인스턴스의 유지/복구 설명이다. 현재 연결 절차는 [3306 전환 안내](MYSQL_3306_SWITCH.md)를 참고한다.

- MySQL Server **8.0.44** (PC에 설치된 실행 파일 이용)
- 주소: `127.0.0.1:3308`
- 데이터베이스: `campuscode`
- 전용 계정: `campuscode`
- 암호/JDBC URL: Git 제외 파일 `backend/.env.mysql.local`
- 데이터 디렉터리: `.tools/mysql/data/`
- 검증 전용 DB: `campuscode_test` (앱 DB와 분리)

기존 MySQL80와 MariaDB Windows 서비스는 변경하지 않았다. 이 프로젝트의 MySQL은 별도 프로세스로 실행한다.
WorkBench에 새 Standard TCP/IP 연결을 만들고 위 호스트·포트·계정을 입력한다. 암호는 로컬 설정 파일의 MYSQL_PASSWORD 값을 사용한다.
해당 암호를 채팅·스크린샷·Git에 공유하지 않는다. root 계정으로 앱을 실행하지 않는다.

## 시작

저장소 루트에서:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/Start-Backend.ps1
```

이 명령은 전용 MySQL이 실행 중인지 확인하고 백엔드를 기동한다. MySQL만 시작하려면 `tools/Start-MySql.ps1`을 실행한다.
다른 설치 경로는 `Start-MySql.ps1 -MySqlBin '설치경로\bin'`으로 지정한다.
JDK 17+와 Maven이 필요하다. 프론트엔드는 기존과 같이 frontend에서 `npm.cmd run dev`로 실행한다.

일반 `mvn spring-boot:run`도 backend 폴더에서 실행하면 로컬 연결 파일을 읽고 mysql 프로필을 기본 사용한다.
MySQL이 꺼져 있거나 연결 설정이 틀리면 시작을 실패시킨다. H2로 자동 폴백하지 않는다.

## 데이터 흐름

회원가입 UI → POST /api/v1/auth/register → 입력 검증 → BCrypt 해싱 → JdbcTemplate → MySQL campuscode.app_users.
Flyway가 최초 시작 때 테이블을 생성한다. 이메일은 고유하며 역할은 STUDENT로 강제된다.
로그인·북마크·메모·제출도 같은 MySQL을 사용한다. 비밀번호 원문은 DB에 저장하지 않는다.

```sql
USE campuscode;
SELECT id, email, display_name, role, created_at FROM app_users ORDER BY id DESC;
SELECT COUNT(*) AS users, MIN(CHAR_LENGTH(password_hash)) AS hash_length FROM app_users;
```

/api/v1/health의 `database`가 `MySQL`인지 확인할 수 있다. 이는 실제 JDBC 메타데이터에서 읽는 값이다.

검증을 다시 실행하려면 `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/Test-MySql.ps1`을 사용한다.
이 명령은 campuscode_test의 테스트 데이터를 초기화하며 앱 DB campuscode의 회원 데이터는 건드리지 않는다.

## 다른 MySQL 서버 연결

서버에 campuscode 스키마와 전용 계정을 만들고 backend/.env.example을 참고해 backend/.env.mysql.local의 DB_URL·MYSQL_USER·MYSQL_PASSWORD를 변경한다.
기존 MySQL의 관리자 비밀번호를 초기화하거나 덮어쓰는 작업은 수행하지 않는다.
Docker Compose는 별도의 MySQL 8.4 db:3306과 루트 .env 설정을 사용한다.

H2는 SPRING_PROFILES_ACTIVE=local을 명시한 경우에만 사용할 수 있다. 예전 H2 계정은 삭제하지 않았고 MySQL로 자동 이전하지 않았다.

## 파일 관리

.tools/mysql 및 backend/.env.mysql.local은 Git과 Docker 빌드 컨텍스트에서 제외한다.
전용 인스턴스 설정 파일은 Windows MySQL의 한글 경로 호환을 위해 시스템 인코딩으로 기록한다.
최초 빈 데이터 디렉터리를 초기화한 후, 첫 기동에서 네트워크 요청을 받기 전에 랜덤 암호와 DB별 권한을 설정한다.
부트스트랩 SQL은 연결 확인 후 삭제한다. 재실행 시 server_uuid를 비교해 프로젝트 서버인지 확인한다.
데이터 디렉터리가 존재하고 초기화 상태를 확인할 수 없으면 재초기화하지 않고 중단한다.
