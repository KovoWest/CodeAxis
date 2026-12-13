# 현재 아키텍처

브라우저 → Vite(dev) / Nginx → Spring Security 세션·CSRF → REST → JDBC → MySQL(기본, 로컬 전용 3308 / Compose db:3306), H2는 명시적 local 프로필.
Flyway V1이 사용자·북마크·메모·제출 테이블을 생성한다. 설정·비밀은 환경변수로 주입한다.

AppStateProvider가 계정과 학습 상태를 공유한다. 문제 목록·풀이·기록·오답노트·대시보드는 같은 상태를 읽는다.
server 모드는 API 응답을 사용하며 인증 실패 시 메모리 상태를 비운다. mock 모드는 guest-learning 키로 로컬 체험 기록을 저장한다.
미제출 코드는 draft:{user-id}:{problem-id}:{language} 범위로 격리하며 로그아웃 때 해당 사용자 초안을 삭제한다.

공개 문제와 언어별 계약은 shared/problems.json으로 공유한다. 비공개 테스트는 private-cases.json으로 API에서 제외한다.
문제 데이터는 현재 버전 관리하는 카탈로그이며 DB 편집은 후속 단계다.

제출 API → DB QUEUED → 단일 작업 선점 → JudgeGateway → 외부 Judge0 → 상태/최대 시간·메모리 저장 → 클라이언트 폴링.
기본 simulation은 SIMULATED 기록만 생성한다. 실제 작업은 별도 격리된 호스트에서 실행하며 앱 서버는 REST 요청만 수행한다.
RUNNING 5분 초과 작업은 FAILED 처리하여 재제출할 수 있다. 일반 장애의 자동 재실행은 중복 실행을 피하려고 제공하지 않는다.

학습 목록은 최근 500개 요약으로 제한한다. 코드 원문은 소유권을 검사하는 상세 API에서만 가져온다.
운영 규모 확장 시 서버 집계·커서 페이지네이션·별도 큐 worker로 발전시킨다.
