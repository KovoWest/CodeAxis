# 문제·비공개 테스트·공개 과제 관리

## 구현 범위

서버 모드의 교수자(`/instructor`)는 본인 문제를 생성·수정·보관하고 비공개 테스트를 최대 10개 저장한다. 관리자(`/admin`)는 전체 자료를 확인하고 공개를 승인한다. 수정하면 다시 초안이 되며 학생 목록에는 공개 상태만 표시된다. 삭제 대신 보관 처리하여 과거 제출을 보존한다. 알고리즘 STDIO 문제를 대상으로 하며 웹/DB/임베디드 출제 편집기는 후속 범위다.

각 자료에 편집 버전을 두어 오래된 화면의 저장은 409로 거부한다. 공개 과제에 연결된 문제는 과제를 먼저 종료해야 편집/보관할 수 있다. 공개 예제는 별도 입력 필드이며 비공개 테스트를 자동 복사하지 않는다. 한글을 포함한 문제 문서·테스트는 각각 UTF-8 60KB 이하로 검사한다.

과제는 제목·설명·공개 문제 번호·마감 시각·OPEN/CLOSED 상태를 생성/수정한다. 학생은 `/assignments`에서 모든 OPEN 과제를 확인하고 문제 풀이로 이동한다. 마감은 안내용이며 지각 제출 강제 차단이나 시험 점수 계산은 제공하지 않는다. 특정 학습 그룹별 배정·학생별 성적 열람은 아직 구현하지 않았다.

## 권한과 최초 운영 계정

일반 회원가입은 항상 STUDENT다. 교수자/관리자 역할을 화면에서 임의로 선택하거나 자가 승인할 수 없다. 운영자가 Workbench에서 정확한 계정을 확인한 뒤 역할을 부여하고 해당 사용자는 로그아웃 후 재로그인해야 한다. 비밀번호 해시를 조회하거나 변경할 필요는 없다.

```sql
USE campuscode;
-- 실제 운영자가 확인한 이메일로 바꾸고 대상 행을 먼저 확인한다.
SELECT id, email, display_name, role FROM app_users WHERE email='확인한_계정_이메일';
-- 해당 계정의 목적에 맞춰 INSTRUCTOR 또는 ADMIN 중 하나를 사용한다.
UPDATE app_users SET role='INSTRUCTOR' WHERE email='확인한_계정_이메일' AND role='STUDENT';
```

관리 API는 Spring Security 역할 확인 외에 DB의 현재 역할과 자료 소유권을 재확인한다. 학생은 관리 API에 접근할 수 없다. 관리자가 아니면 다른 교수자의 비공개 자료에 접근할 수 없다. 과제는 현재 전체 로그인 사용자 공개이며 그룹별 비공개 과제로 오해하지 않도록 UI에서 안내한다.

## 데이터 흐름과 수정 위치

- `V4__teaching_management.sql`: managed_problems·teaching_assignments 및 submissions.cases_snapshot 추가. V1~V3는 수정하지 않는다.
- `backend/.../management/ManagementStore.java`: 문제 저장·공개/보관·버전·비공개 테스트·연결 보호
- `ManagementController.java`: 역할별 API와 과제 CRUD
- `ProblemService.java`: 기본 카탈로그와 DB 공개 문제 결합. 제출 문제와 테스트를 동일 행에서 조회
- `SubmissionController.java`, `JudgeWorker.java`: 접수 시 테스트 스냅샷 저장 및 해당 스냅샷으로 채점. 문제를 수정해도 대기 중인 제출의 테스트는 바뀌지 않는다.
- `JudgeCapabilities.java`: 관리자 승인 문제는 검증된 실행 언어 범위 안에서 실제 채점에 포함. 실행 서버 준비만 캐시하고 공개 상태는 즉시 반영
- `frontend/src/components/TeachingManager.tsx`, `services/management.ts`: 관리 UI/입력 타입
- `pages/Assignments.tsx`: 학생 공개 과제 화면
- `LearningRecords.tsx`: DB에서 공개된 문제도 기록·오답노트에 제목으로 연결

현재 검증된 언어는 Python/C/C++다. 출제 폼에서 Java 등 언어를 지정해도 실행 환경 검증을 통과하지 않은 언어는 실제 채점에 활성화되지 않는다. 공개 문제 응답에는 private_cases나 cases_snapshot을 포함하지 않는다. DB 예외 로그에도 비공개 데이터 원문을 남기지 않는다.

## 검증

백엔드 테스트는 인증·CSRF·소유권·공개 승인·비공개 데이터 분리·버전 충돌·과제 종료·제출 스냅샷·UTF-8 제한을 확인한다. 실제 브라우저 검증은 3306 DB와 Judge0를 사용했다.

```powershell
# 개발 환경에서만 실행. 매번 새로운 검증 계정 3개를 생성하고 그 계정에만 역할을 부여한다.
python tools/seed_management_verification.py
cd frontend
npx.cmd playwright test --config playwright.management.config.ts
```

검증 계정 자격 정보는 `.tools/management-test-accounts.json`에만 저장하며 출력하지 않는다. 브라우저 검증은 출제→승인→과제→오답→정답→메모/오답노트→재로그인 복원을 확인한다. 완료 후 검증 과제는 종료하고 문제는 보관한다. 기존 회원의 역할이나 데이터는 변경하지 않는다. 목록은 최근 최대 200개이며 서버 페이지네이션·그룹 배정·전체 성적 집계는 후속 작업이다.
