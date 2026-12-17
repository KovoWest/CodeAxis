# CodeAxis 코드 수정 안내서

이 문서는 **원하는 화면/기능을 어디에서 수정할지** 찾기 위한 지도입니다. 각 소스 파일 맨 위에도 `역할`, `수정 위치`, `연결 흐름` 주석을 넣었습니다.
외부 라이브러리·캐시·빌드 결과물·실제 비밀번호 파일은 주석 작업 대상이 아닙니다.

## 1. 처음 읽을 순서

### 자유 코딩·홈페이지 실행

- `components/FreeCoding.tsx`, `services/practicePrograms.ts`: 11개 언어 선택·파일 이름·시작 코드. `pages/Practice.tsx`는 예제/자유 코딩 모드를 전환합니다.
- `components/PracticeEditor.tsx`: 사용자·언어별 코드와 입력 초안, 출력·오류·초기화·다운로드.
- `components/HomePractice.tsx`: 홈에서도 같은 자유 코딩 컴포넌트를 사용해 언어 선택과 결과를 일치시킵니다.
- `components/WebPlayground.tsx`, `services/webPractice.ts`, `services/webPracticeWorker.js`: HTML/CSS/JS 편집, Worker DOM 모델, 미리보기, 이벤트 전달과 시간 제한.
- `services/nativePractice.ts`, backend `submission/PracticeController.java`: 인증·CSRF가 보호하는 격리 컴파일 실행. Judge0 연결이 없으면 실패 안내를 반환합니다.
- `python tools/audit_comments.py`: 직접 관리하는 소스의 파일 역할 주석을 검사합니다. 외부 라이브러리·생성물·비밀 파일은 제외하고 기존 Flyway SQL은 동반 README로 설명합니다.

게스트 이용과 관리자 문의 접수·답변 흐름은 [문의 운영 안내](SUPPORT.md)를 참고하세요. 전역 문의 UI는 `components/SupportWidget.tsx`, 관리자 화면은 `components/InquiryManager.tsx`, 실제 저장은 backend `support/SupportController.java` 및 Flyway V2에 있습니다.

### 언어·교과목 학습 시스템

- `frontend/src/services/curriculum.ts`: 11개 언어의 기초·활용 단원 44개, 개념·예제·예상 결과·실습 과제와 실행 환경 안내.
- `frontend/src/services/languageExamples.ts`: 단원별 추가 예제 44개. 기본 예제와 합쳐 언어당 8개, 전체 88개 예제를 제공합니다. 코드·해설·예상 결과·직접 바꿔볼 과제를 함께 수정하세요.
- `frontend/src/services/beginnerGuide.ts`와 `components/BeginnerGuide.tsx`: 언어별 사용 목적과 실행 준비, 초보자 시작·이어서 학습하기 안내. `components/ExampleReader.tsx`는 예제 선택 후 확인 문제·힌트·복사를 담당합니다. 예제 전환 시 답안은 초기화하고 복습 메모는 유지합니다.
- `frontend/src/services/subjectCurriculum.ts`: 11개 교과목의 핵심 단원 33개와 과목별 지원 언어. 언어를 추가하면 `data.ts` 목록과 함께 갱신합니다.
- `frontend/src/components/LessonPanel.tsx`: 예제 결과 확인, 교과목 실습 자가 점검, 완료 취소와 복습 메모.
- `frontend/src/services/useCurriculumProgress.ts`: 계정 범위별 브라우저 진도 저장. 키는 `campuscode:curriculum:v1:<scope>`이며 교과목 진도는 언어별로도 구분합니다. 서버 DB 동기화는 지원하지 않습니다.
- `/languages?language=Python&step=2`, `/subjects?subject=자료구조&language=Python&step=2`처럼 단원 링크를 공유할 수 있습니다. 지원하지 않는 값은 기본 선택으로 복구합니다.
- 학습 → 문제 목록 → 편집기는 `language` URL 파라미터를 전달합니다. 문제의 지원 언어와 일치할 때만 적용합니다. SQL·웹·보드 실습 및 학습 완료 기록을 자동 채점 결과로 취급하지 않습니다.
- `frontend/tests/curriculum.spec.ts`: 전체 언어·교과목 접근, 진도 복원·언어별 분리, 확인 문제와 언어 전달, 손상 데이터·모바일 검증.

1. `frontend/src/main.tsx`: 앱 시작과 공통 상태/라우터 연결
2. `frontend/src/App.tsx`: 로고·메뉴·상단바·페이지 경로·푸터
3. `frontend/src/pages/Home.tsx`: 홈페이지 본문
4. `frontend/src/services/AppState.tsx`: 계정·저장·기록 연결
5. `frontend/src/api/client.ts`와 `frontend/vite.config.ts`: 백엔드 통신
6. `backend/src/main/java/kr/campuscode/auth/AuthController.java`: 회원가입 MySQL 저장

```mermaid
flowchart LR
    A[페이지 / 공통 컴포넌트] --> B[AppState 또는 데이터 서비스]
    B --> C[API client]
    C --> D[Vite 개발 프록시 / Nginx 배포 프록시]
    D --> E[Spring Security]
    E --> F[Controller / Service]
    F --> G[MySQL JDBC 또는 문제 카탈로그]
```

## 2. 홈페이지를 바꾸려면

| 바꾸고 싶은 내용 | 수정 파일 / 위치 |
|---|---|
| 로고·사이드바·푸터의 CodeAxis | `frontend/src/App.tsx`의 `brand`, `footer` JSX |
| 브라우저 탭 이름 | `frontend/index.html`의 `title` |
| 홈 소개 문구·버튼·섹션 순서 | `frontend/src/pages/Home.tsx`: greeting → hero → quick-stats → language-strip → 추천 문제/과정 → 소식 |
| 홈 추천 과정·교과목 이름 | `frontend/src/services/data.ts`의 `courses`, `subjects` |
| 탐색 메뉴 상단 제목/설명 | `frontend/src/pages/explore/metadata.ts` |
| 전체 메뉴 이름·아이콘·순서 | `App.tsx`의 `groups`; 새 URL이면 `Routes`도 등록 |
| 공통 제목·카드·빈 화면 | `frontend/src/components/ui.tsx` |
| 색상·간격·크기·카드 배치 | `frontend/src/styles.css`의 해당 클래스 |
| 대비·폼·모바일·초안 안내 보완 | `frontend/src/improvements.css` |
| 다크 모드 | `App.tsx`의 `dark` 상태 + CSS의 `.dark`와 토큰 |
| 모바일 전환 기준 | CSS `@media`와 `App.tsx`의 `matchMedia`; 메뉴 기준은 둘 다 700px |

**스타일 순서:** `main.tsx`에서 `styles.css`를 먼저, `improvements.css`를 나중에 읽습니다. 순서를 바꾸면 가독성/모바일 보완이 덮어써질 수 있습니다.
디자인 주석은 개발자용이며 실제 화면 문구로 렌더링되지 않습니다.

## 3. 페이지별 담당 파일

| 화면 | 실제 본문 파일 | 데이터/로직 연결 |
|---|---|---|
| 홈 | `pages/Home.tsx` | 카탈로그와 추천 샘플은 `services/data.ts` |
| 대시보드 | `pages/DashboardContent.tsx` | `services/learningStats.ts`가 최근 500개 제출 집계 |
| 코딩테스트 목록 | `pages/Problems.tsx` | `listProblems`, AppState 북마크·해결 상태 |
| 문제 풀이 | `pages/WorkspacePage.tsx` | 문제 상세, 사용자별 초안, 메모, 실행/제출 |
| 언어 학습 | `pages/explore/Languages.tsx` | 언어 탭·단계·예제 미리보기 |
| 교과목 학습 | `pages/explore/Subjects.tsx` | `subjects`, 1~15주 선택 |
| 모의시험 | `pages/explore/Exams.tsx` | 브라우저 타이머 데모, 실제 시험 저장 아님 |
| 학습 기록·오답노트 | `pages/LearningRecords.tsx` | 공유 기록·메모, 날짜/실제 오답 필터, 원문 상세 API |
| 랭킹 | `pages/explore/Ranking.tsx` | 샘플 순위; 실제 집계 API는 후속 범위 |
| 커뮤니티 | `pages/explore/Community.tsx` | 게시판·샘플 글 펼치기 |
| 로그인/회원가입 | `pages/Auth.tsx` | AppState `login`, `register` |
| 마이페이지 | `pages/Profile.tsx` | 현재 계정·저장 범위·로그아웃 |
| 교수자/관리자 | `pages/ManagementPage.tsx` | 서버 overview 권한 확인, 관리 카드 미리보기 |

`pages/Dashboard.tsx`, `pages/Workspace.tsx`는 라우트용 재내보내기 파일입니다. 실제 본문을 수정하려면 위 표의 Content/Page 파일을 열면 됩니다.
`pages/Explore.tsx`는 공통 메뉴 키를 담당 컴포넌트로 연결합니다.

## 4. 로그인·회원가입·MySQL 저장을 바꾸려면

| 파일 | 담당 |
|---|---|
| `frontend/src/pages/Auth.tsx` | 폼 필드·입력 안내·오류 표시 |
| `frontend/src/services/AppState.tsx` | API 호출·계정 복원·로그아웃·공통 학습 상태 |
| `frontend/src/api/client.ts` | 쿠키 전송·CSRF 헤더·JSON/폼 형식·상태 코드 처리 |
| `backend/.../auth/SecurityConfig.java` | 공개 경로·역할·로그인 필터·로그아웃·BCrypt |
| `backend/.../auth/AuthController.java` | 가입 DTO 검증 → 이메일 정규화 → 해싱 → `app_users` INSERT |
| `backend/.../auth/UserStore.java` | 로그인 계정 조회·프로필·세션 사용자 ID |
| `backend/.../auth/RequestLimitFilter.java` | 인증/제출 POST의 분당 요청 제한 |
| `backend/.../auth/ApiErrors.java` | 입력 검증 실패 안내 |
| `backend/.../learning/LearningController.java` | 북마크·메모·제출 요약/상세 SQL |
| `backend/src/main/resources/application-mysql.yml` | MySQL 연결 환경변수 매핑 |

`backend/...`는 `backend/src/main/java/kr/campuscode/`를 뜻합니다.
실제 연결 URL·계정·암호는 Git에서 제외하는 **`backend/.env.mysql.local`**에 둡니다. 이 문서나 소스에 실제 비밀번호를 붙여 넣지 않습니다.
가입 역할은 서버가 STUDENT로 고정합니다. UI 역할 선택만 바꾸어 서버 권한을 얻는 구조가 아닙니다.
현재 MySQL은 `127.0.0.1:3308`, DB는 `campuscode`입니다. 이전 H2와는 데이터가 별개입니다.

**회원 필드 추가 예시:** 표시 이름 외 새 필드가 필요하면 폼 → 프론트 타입 → 가입 DTO/응답 → 새 DB 마이그레이션 → SQL → 테스트를 함께 확인합니다.

## 5. 문제·에디터·채점 수정 위치

| 파일 | 수정할 내용 |
|---|---|
| `tools/generate_catalog.py` | `rows`: 알고리즘, `base`: 언어별 시작 코드, `specials`: 수동 실습, `edges`: 비공개 경계 케이스 |
| `shared/problems.json` | 생성된 공개 명세. 프론트와 백엔드가 함께 사용 |
| `backend/src/main/resources/private-cases.json` | 생성된 비공개 평가 입력/정답. API에 노출하지 않음 |
| `frontend/src/components/CodeEditor.tsx` | Monaco 문법·워커·폰트·접근성 옵션 |
| `frontend/src/components/EditorBoundary.tsx` | Monaco 실패 시 기본 입력기 대체 |
| `frontend/src/pages/WorkspacePage.tsx` | 언어 선택·테마·너비·코드 초안·메모 버튼·실행/제출 UI |
| `backend/.../problem/*` | 공개 문제 DTO·카탈로그 로딩·문제 조회·상태 API |
| `backend/.../submission/SubmissionRequest.java` | 제출 입력 형식·코드 길이 제한 |
| `backend/.../submission/SubmissionController.java` | 제출 검증·모의 기록 또는 QUEUED 저장 |
| `backend/.../submission/JudgeWorker.java` | 선점 → 비공개 케이스 → 최종 결과 저장 |
| `backend/.../submission/JudgeGateway.java` | 채점 어댑터 계약 |
| `backend/.../submission/Judge0Client.java` | 격리된 Judge0 HTTP 요청·자원 제한·결과 비교 |

문제를 바꿀 때는 생성기를 수정하고 저장소 루트에서 `python tools/generate_catalog.py`를 실행합니다.
생성된 JSON만 직접 고치면 다음 실행에서 덮어써집니다. 백엔드는 카탈로그를 시작 때 읽으므로 재시작합니다.
언어 추가는 소개 목록만 고치지 말고 문제별 지원 언어·시작 코드·Monaco 문법/워커·외부 Judge0 언어 ID를 함께 맞춥니다.
실행 버튼은 항상 모의 실행이며, 실제 평가는 별도 Judge0 환경이 준비된 경우의 제출만 담당합니다. 사용자 코드를 웹 서버에서 실행하지 않습니다.

## 6. 학습 데이터와 통계 기준

- 공통 상태: `AppState.tsx`. 기록·오답노트·문제 목록이 각각 별도 데이터 사본을 관리하지 않습니다.
- 브라우저 저장: `utils/storage.ts`. 코드 초안·테마·체험 기록용이며 서버 DB와 다릅니다.
- 사용자별 초안 키: `draft:{사용자}:{문제}:{언어}`. 브랜드명 변경만으로 저장 키나 `campuscode:` 접두사를 바꾸면 이전 초안을 못 찾을 수 있습니다.
- 메모는 저장 버튼으로 서버에 저장합니다. 코드 초안 자동 저장과 구분합니다.
- 실제 정답률/해결 수: `learningStats.ts`. `simulated=true`는 제외합니다.
- 최근 500개 요약에는 코드 원문이 없습니다. 펼치기 버튼이 상세 API를 호출하며, 서버는 소유권을 검사합니다.
- `domain/Role.java`는 실제 권한 값입니다. `domain/ProblemType.java`는 확장용 enum이며 현재 공개 문제의 한국어 type 문자열과 자동 연결되지는 않습니다.

## 7. 서버 연결 오류 점검 순서

1. 개발 소스가 있는 `develop`에서 실행 중인지 확인합니다. **브랜치를 바꾼 뒤에는 개발 서버를 종료하고 다시 실행**합니다.
2. 루트에서 백엔드 실행: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/Start-Backend.ps1`.
3. `http://localhost:8080/api/v1/health`가 JSON이고 `database`가 `MySQL`인지 확인합니다.
4. frontend에서 `npm.cmd run dev -- --port 5175 --strictPort --config vite.config.ts`로 실행할 수 있습니다. 사용 중인 포트를 먼저 확인합니다.
5. 같은 화면 포트의 `/api/v1/health`도 JSON이어야 합니다. HTML이면 프록시가 적용되지 않았거나 다른 개발 서버를 보고 있는 상태입니다.
6. 이 경우 `frontend/vite.config.ts`의 `/api` 목적지와 실제 백엔드 포트를 맞추고 **해당 Vite 서버만 재시작**합니다.
7. 로그인 전 `/auth/me`의 401은 정상입니다. HTML 응답이나 500·연결 거부와 구분합니다.

| 설정 파일 | 의미 |
|---|---|
| `frontend/.env.local` | `VITE_API_MODE=server`, 필요 시 공개 API 기본 주소 |
| `frontend/vite.config.ts` | 개발 프록시; 현재 localhost:8080 |
| `frontend/nginx.conf` | Docker/배포 프록시; 현재 backend:8080 |
| `backend/.env.mysql.local` | 로컬 DB 값. 비밀 포함, Git 제외 |
| `backend/src/main/resources/application.yml` | 포트·기본 프로필·세션·설정 파일 import |
| `application-mysql.yml` | 기본 MySQL 연결 |
| `application-local.yml` | 명시적 local 프로필의 H2. 자동 폴백 아님 |
| `tools/Start-MySql.ps1` | 기존 서비스를 건드리지 않는 프로젝트 전용 DB 시작 |
| `tools/Start-Backend.ps1` | 전용 DB 확인·JDK 확인·backend 작업 폴더에서 API 실행 |
| `tools/Test-MySql.ps1` | 앱 DB와 분리된 campuscode_test에서 테스트 |

## 8. JSON·빌드·배포·DB 파일

JSON에는 주석 문법이 없습니다. 다음 파일은 형식을 바꾸지 않고 이 표로 설명합니다.

| 파일 | 역할 / 수정 시 확인 |
|---|---|
| `frontend/package.json` | npm 실행 스크립트와 의존성. 설치 후 lockfile도 함께 갱신 |
| `frontend/package-lock.json` | 재현 가능한 정확한 의존성. 수동 주석/편집 금지, npm으로 갱신 |
| `frontend/tsconfig.json` | TypeScript strict·컴파일 대상. 오류를 숨기려고 검사를 끄지 않음 |
| `shared/problems.json` | 공개 문제 카탈로그; 생성기에서 변경 권장 |
| `private-cases.json` | 비공개 테스트; 공개 카탈로그와 분리 |
| `backend/pom.xml` | Java 버전·Spring 의존성·테스트·공유 카탈로그 리소스 복사 |
| `compose.yml` | DB → API → Nginx 기동 순서·컨테이너 네트워크·포트 |
| `frontend/Dockerfile`, `backend/Dockerfile` | 루트 빌드 컨텍스트 기준 이미지 생성 |
| `.dockerignore` | 실제 Compose의 빌드 제외 규칙. 비밀·캐시·빌드 결과 제외 |
| `frontend/.dockerignore`, `backend/.dockerignore` | 각 폴더를 독립 컨텍스트로 쓸 때의 참고 규칙. 현재 Compose는 루트 파일을 사용 |
| `.gitignore` | 프로젝트 공통 Git 제외 규칙. 의존성·캐시·실제 .env를 커밋하지 않음 |
| `.git/info/exclude` | 이 저장소 로컬에서 모든 브랜치에 적용하는 제외 규칙. 이전 main 전환 시 캐시 노출 방지용 |
| `.github/workflows/ci.yml` | 빌드·브라우저·백엔드·Docker/MySQL 검사 |

**적용된 SQL은 수정하지 않습니다.** `V1__learning.sql`에 주석만 추가해도 Flyway 체크섬에 영향을 줄 수 있으므로 이번에도 원본을 유지했습니다.
테이블별 설명은 [마이그레이션 안내](../backend/src/main/resources/db/migration/README.md)에 있습니다. 스키마 변경은 새 버전 SQL로 추가합니다.

## 9. 수정 후 확인

### 제출 기록·오답노트 추가 구현

- `frontend/src/pages/LearningRecords.tsx`: 문제 검색, 날짜·언어·결과 필터, 제출 코드 보기, 테스트 통과 수, 문제별 메모, 다시 풀기 버튼을 수정한다.
- `frontend/src/services/learningRecords.ts`: 실제 오답 분류와 미해결 문제 판정 정책을 수정한다. 모의 제출·대기·인프라 오류는 오답에서 제외하며 정답 기록이 있으면 미해결에서 제외한다. 현재 서버가 제공하는 최근 500개 기록 범위의 판정이다.
- `frontend/src/utils/storage.ts`: 제출 코드 재도전 시 기존 초안 백업·저장을 담당한다. 기존 초안과 다를 때 확인 후 `campuscode:draft-backup:<사용자>:<문제>:<언어>:<UUID>`에 백업하며 저장 실패 시 이동하지 않는다. 백업은 현재 브라우저에 남고 계정 초안 정리 시 함께 삭제된다. 서버 제출 원문은 변경하지 않는다.
- `frontend/tests/learning-records.spec.ts`: 상태 분류, 검색·결과 필터, 재도전, 초안 교체 취소와 백업을 검증한다.

실제 채점 검증은 [AUTO_JUDGE.md](AUTO_JUDGE.md)를 참고한다. 교수자 CRUD·시험 서버 시간·메일 인증 등 후속 단계는 이번 기록 화면 변경과 별도로 구현해야 한다.

```powershell
# frontend: 타입 검사 + 프로덕션 빌드
npm.cmd run build
# mock 화면 테스트: 독립 5190 서버 자동 기동
npm.cmd run test:e2e
# 실제 API 브라우저 테스트: 백엔드가 먼저 실행 중이어야 함
npm.cmd run test:e2e:server
```

백엔드는 `mvn.cmd test`로 기본 테스트를 실행하거나, 루트의 `tools/Test-MySql.ps1`로 실제 테스트 MySQL을 사용합니다.
`tools/smoke_api.py`는 실제 API에 검증 계정을 생성하므로 주소를 확인하고 실행합니다.
순수 주석 수정은 별도 기능 테스트를 새로 만들기보다, 실행 코드가 그대로인지 확인하고 필요한 기존 검증을 실행합니다.
