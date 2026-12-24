# CodeAxis

화면과 기능을 어디에서 수정할지 찾으려면 **[코드 수정 안내서](docs/CODE_GUIDE.md)**부터 읽으세요. 각 소스 상단에 역할·수정 위치·연결 흐름 주석을 추가했습니다.

실제 채점 초기 연결의 구조·개발 환경 설치·검증 방법은 [자동 채점 안내](docs/AUTO_JUDGE.md)를 참고하세요. 기본은 모의 제출이며, 실제 채점은 격리 환경 검증 후 1001번/Python부터 활성화합니다.

전공 학습과 코딩테스트를 연결하는 한국어 학습 플랫폼입니다. 인증·학습 데이터 저장과 계정 복원을 구현했습니다. 코드 실행은 웹 서버에서 수행하지 않습니다.

## 실행

MySQL 비밀번호는 `backend/.env.mysql.local`에만 설정합니다. `.env.example`에는 비밀을 넣지 마세요. 현재 연결은 **127.0.0.1:3306 / campuscode**입니다. 사용자 선택에 따라 3306에서 새 데이터로 시작하며 이전 3308 데이터는 옮기거나 삭제하지 않았습니다. Workbench 연결과 커밋 보호 설정은 [로컬 비밀 관리 안내](docs/LOCAL_CREDENTIALS.md)를 참고하세요.

외부 서버·도메인이 준비되면 [운영 배포 안내](docs/PRODUCTION_DEPLOYMENT.md)를 따라 HTTPS·백업·상태 점검을 구성합니다. 현재는 배포 준비 파일까지 제공하며 외부 서버에는 배포하지 않았습니다.

현재 개발 PC에서는 로그인 후 자유 코딩의 C/C++ 실행과 코딩테스트 **1001, 90001~90003**의 검증된 언어 채점을 사용할 수 있습니다. `scanf`/`cin` 입력은 **실행 입력** 칸에 미리 넣으세요. Python/C/C++ 제한 검증을 통과했으며 Java는 현재 환경에서 컴파일 검증에 실패해 비활성화했습니다. [검증 결과](docs/JUDGE_VERIFICATION.md)를 참고하세요.

이 PC에서 자동 시작/종료는 `tools/Start-CodeAxis.ps1`, `tools/Stop-CodeAxis.ps1`을 사용합니다. 현재 사용자 로그인 자동 시작을 등록했습니다. 상태·로그·해제 방법과 운영 배포 범위는 [서비스 운영 안내](docs/SERVICE_OPERATIONS.md)를 참고하세요.

저장소는 작업 폴더 안의 `CodeAxis/`에 있습니다. 두 터미널에서 실행하세요.

```powershell
# 저장소 루트 (Windows, 설치된 MySQL Server와 JDK 17 사용)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/Start-Backend.ps1
```

```powershell
cd frontend
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

http://localhost:5173/auth 에서 가입하세요. 비밀번호는 12자 이상, UTF-8 72바이트 이하입니다. 가입 역할은 학생이며 서버가 강제합니다.
기본 Java가 8일 수 있으므로 JAVA_HOME을 확인하세요. macOS/Linux는 `npm.cmd`, `mvn.cmd` 대신 `npm`, `mvn`을 사용합니다.

기본 백엔드는 **MySQL**을 사용합니다. 이 PC는 기존 MySQL80 서비스의 `127.0.0.1:3306`에 연결합니다. 서비스 시작/종료 설정은 변경하지 않습니다. DB명은 `campuscode`, 앱 전용 계정 이름은 로컬 설정의 `MYSQL_USER`에서 확인합니다.
비밀번호와 JDBC URL은 Git 제외 파일 `backend/.env.mysql.local`에 저장되며 앱이 자동으로 읽습니다.
현재 데이터는 3306 MySQL 서비스가 관리합니다. 이전 3308 데이터 디렉터리 `.tools/mysql/data/`는 보존합니다. MySQL 연결 실패 시 H2나 3308로 자동 전환하지 않습니다.
H2가 필요할 때만 SPRING_PROFILES_ACTIVE=local을 명시하세요. 기존 H2 계정은 MySQL로 자동 이전되지 않습니다.
`tools/Start-MySql.ps1`은 이전 3308 전용 인스턴스용입니다. 현재 백엔드 실행은 `tools/Start-Backend.ps1`, 전체 자동 감시는 `tools/Start-CodeAxis.ps1`을 사용합니다.
다른 MySQL 서버를 사용하려면 `backend/.env.example`을 참고해 로컬 설정의 URL·전용 계정을 지정하세요.
연결과 검증 절차는 [MySQL 안내](docs/MYSQL_SETUP.md)를 참고하세요.
`.env.local` 없이 실행하거나 `VITE_API_MODE=mock`으로 설정하면 서버 없는 로컬 체험 모드입니다. 체험 데이터는 계정 데이터로 자동 이전되지 않습니다.
프론트엔드 환경변수는 공개되므로 비밀을 넣지 마세요. 기본 API 프록시는 localhost:8080입니다.

## 기술 및 버전

Node 24.14.0 / npm 11.9.0, React 19.3.1, TypeScript 5.8.3, Vite 6.4.6, Tailwind 4.3.5,
React Router 7.18.7, Monaco 0.52.2 / wrapper 4.7.0, Lucide React 0.468.0, Recharts 3.11.3.
정확한 프론트엔드 버전은 package-lock.json과 `npm ci`로 재현합니다.
Java 17, Spring Boot 3.5.16의 Security·JDBC·Validation, Flyway, H2/MySQL 드라이버를 사용합니다. 로컬 MySQL 검증 버전은 8.0.44, Docker 목표 버전은 8.4입니다.
Maven 3.6.3+ (검증 3.10.0), MySQL 8.4, Nginx 1.28 Alpine, Docker Compose v2, Git을 사용합니다.
호환성: [Spring Boot](https://docs.spring.io/spring-boot/3.5/system-requirements.html), [Vite](https://vite.dev/guide/).

## 구현

- 13개 메뉴, 한국어 UI, 반응형·다크 모드·키보드 초점·Escape 메뉴 닫기
- 기본 카탈로그 107개: STDIO 15개, 기존 SQL/웹/임베디드 및 교과목 실습. 관리자가 공개한 DB 문제도 목록에 추가
- 알고리즘은 7개 언어의 전체 프로그램·표준 입출력 계약과 시작 코드, 예제 및 비공개 경계 케이스
- Spring Security 세션, BCrypt(12), CSRF, 가입·로그인·로그아웃·현재 계정 조회
- 서버 역할 검사와 사용자별 북마크·메모·제출 영속화, 다른 계정의 제출 원문 접근 차단
- 문제 검색·필터·페이지, 북마크 → 오답노트 → 기록 → 대시보드 연결
- 최근 500개 제출을 기준으로 정답률·해결 수·언어·주간 활동·달력 집계. 시뮬레이션은 정답 통계에서 제외
- Monaco 지연 로딩·선택 언어 모듈·워커, 기본 입력기 대체·재시도, 초안 복구·초기화 확인
- 초안은 사용자별 브라우저 저장소, 로그아웃 시 삭제. 메모는 저장 버튼으로 계정에 저장
- 코드 원문은 기록을 펼칠 때 소유권 검증 후 별도 조회
- Judge0 REST 어댑터, DB 작업 큐, 작업 선점, 상태 폴링, 자원 제한, 실행 실패·복구 처리
- 교수자 문제/비공개 테스트 편집·관리자 공개 승인·실습 과제 등록/수정/종료와 학생 과제 화면. [관리 기능 안내](docs/TEACHING_MANAGEMENT.md)
- 교과목·학습 그룹·시험·게시판 등 나머지 관리 카드는 미리보기

## 실제 평가와 시뮬레이션

기본 `JUDGE_MODE=simulation`: 제출 기록만 저장하며 정답 여부를 판정하지 않습니다. 실행 버튼도 항상 모의 실행입니다.
실제 평가는 **별도 격리된 Judge0 호스트**를 준비한 뒤 백엔드에 다음 환경변수를 설정해야 합니다.

```text
JUDGE_MODE=judge0
JUDGE0_URL=http://격리된-내부-호스트:2358
JUDGE0_TOKEN=비밀관리시스템으로_전달
JUDGE0_LANGUAGES=Python=71,Java=62,C++=54,C=50,JavaScript=63,TypeScript=74,Kotlin=78
```

언어 ID는 해당 서버의 `/languages`로 확인해 매핑하세요. API에서 외부 네트워크 비활성화·CPU 2초·wall 5초·256MB 제한을 요청합니다.
Judge0 자체 설정의 네트워크 차단과 별도 호스트 방화벽도 필요합니다. 웹 앱 컨테이너에 Docker socket이나 실행 권한을 부여하지 마세요.
현재 검증은 가짜 HTTP 서버와 게이트웨이로 수행했습니다. 실제 Judge0 샌드박스 실행은 미검증입니다.
SQL·웹·Arduino는 수동 실습이며 자동 채점에 제출할 수 없습니다 (simulation 모드의 기록은 가능).

## Docker / MySQL

루트 `.env.example`을 `.env`로 복사하고 두 DB 비밀번호를 설정하세요. 저장소에 커밋하지 않습니다.

```powershell
docker compose up --build --wait
```

http://localhost:8088 접속. MySQL 건강 확인 → Flyway 마이그레이션 → API → Nginx 순으로 시작합니다.
DB·API 호스트 포트는 공개하지 않습니다. 이미지 빌드 컨텍스트는 저장소 루트입니다.
Compose는 기본 server 모드 프론트엔드와 MySQL을 사용합니다. 로컬 JVM에서 MySQL을 쓸 때는
SPRING_PROFILES_ACTIVE=mysql, DB_URL, MYSQL_USER, MYSQL_PASSWORD를 설정하세요.
운영 HTTPS 환경은 COOKIE_SECURE=true, TLS·비밀 관리·DB 백업이 필요합니다.

## 검증

```powershell
# backend
mvn.cmd verify
# frontend, 5190에 mock 모드 테스트 서버를 자동 기동
npm.cmd run test:e2e
# localhost:8080의 백엔드가 실행 중이어야 함; 5187에 server 모드 Vite 자동 기동
npm.cmd run test:e2e:server
npm.cmd run build
```

로컬 E2E는 Chrome, CI는 Playwright Chromium을 사용합니다. `python tools/smoke_api.py`는 실행 중인 API에서 세션·CSRF·저장·복원을 검증합니다.
체험 E2E 서버는 5190, 실제 API E2E 서버는 5187을 사용하므로 해당 포트를 비워 두세요.
GitHub Actions에 프론트 빌드·브라우저·백엔드·Docker·MySQL smoke 검증을 추가했습니다. 원격 실행은 아직 수행하지 않았습니다.
상세 결과: [검증 기록](docs/VERIFICATION.md).

## 구조 및 문서

`frontend/src/{pages,components,services,api,types,utils}`, `backend/src/main/java/kr/campuscode/{auth,problem,learning,submission}`,
`shared/problems.json`, `backend/src/main/resources/db/migration`, `.github/workflows/ci.yml`.
공개 카탈로그는 `python tools/generate_catalog.py`로 재생성합니다. 비공개 평가 케이스는 백엔드 리소스에만 포함됩니다.

[개발 규칙](AGENTS.md) · [계획](docs/PROJECT_PLAN.md) · [보완 계획](docs/IMPROVEMENT_PLAN.md) ·
[아키텍처](docs/ARCHITECTURE.md) · [기능](docs/FEATURE_SPEC.md) · [DB](docs/DATABASE_DESIGN.md) ·
[보안](docs/SECURITY.md) · [로드맵](docs/DEVELOPMENT_ROADMAP.md) · [운영](docs/OPERATIONS.md)

메일 기반 비밀번호 재설정·이메일 검증, 운영 역할 승인 UI, 게시글·과제 CRUD, 실제 시험, 전체 기간 통계 집계는 남은 확장 범위입니다.
