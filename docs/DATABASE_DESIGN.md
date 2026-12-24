# 데이터베이스

현재 Flyway V1~V4 스키마는 backend/src/main/resources/db/migration/을 기준으로 한다. 개발 앱은 3306/campuscode를 사용하며 3308의 기존 데이터는 보존한다.
기본: mysql 프로필. 로컬 전용 MySQL 8.0.44, Compose는 MySQL 8.4. H2는 local 프로필을 명시할 때만 사용한다. 사용자 데이터는 재시작 후 유지된다.

- app_users: id, email UNIQUE, password_hash, display_name, role, created_at
- bookmarks: user_id + problem_id 복합 PK, 사용자 FK CASCADE
- notes: user_id + problem_id 복합 PK, content, 사용자 FK CASCADE
- submissions: UUID PK, user_id FK, problem_id, language, source, status, message, simulated, runtime_ms, memory_kb, created_at, updated_at
- 인덱스: submissions(user_id,created_at), submissions(status,created_at)
- support_inquiries: 문의·답변·처리 상태 (V2)
- submissions 추가 필드: passed_cases, total_cases, worker_token, judge_started_at, judge_finished_at (V3), cases_snapshot (V4, 비공개 테스트 접수 시점 스냅샷)
- managed_problems: id, owner_id FK, document, private_cases, status(DRAFT/PUBLISHED/ARCHIVED), version, updated_at
- teaching_assignments: UUID, owner_id FK, title, description, problem_ids, due_at(UTC 문자열), status(OPEN/CLOSED), version, created_at

problem_id는 공유 카탈로그와 공개 DB 문제를 서버에서 검증한다. 두 저장소를 병행하므로 일괄 FK를 두지 않는다. 관리 문제 ID는 100000 이상 영역을 사용한다. private_cases는 공개 API DTO에 포함하지 않는다. 공개 과제 연결 문제는 과제 종료 전 편집/보관을 거부한다. 관리 자료의 물리 삭제 대신 보관 상태를 사용한다.
모든 사용자 데이터 쿼리는 세션 사용자 ID로 제한한다. 입력 문자열을 SQL에 이어 붙이지 않는다.
MySQL의 connectionTimeZone은 UTC이며 화면에서 한국/사용자 날짜로 표시한다.

후속 테이블: problems/test_cases 정규화, courses/lessons/enrollments, exams/attempts, groups/members, posts/comments/reports, audit_logs.
적용한 마이그레이션을 수정하지 말고 V2 이후 버전으로 확장한다. 백업·복구는 OPERATIONS를 따른다.
