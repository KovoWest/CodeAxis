# 데이터베이스

현재 Flyway V1 스키마는 backend/src/main/resources/db/migration/V1__learning.sql을 기준으로 한다.
기본: mysql 프로필. 로컬 전용 MySQL 8.0.44, Compose는 MySQL 8.4. H2는 local 프로필을 명시할 때만 사용한다. 사용자 데이터는 재시작 후 유지된다.

- app_users: id, email UNIQUE, password_hash, display_name, role, created_at
- bookmarks: user_id + problem_id 복합 PK, 사용자 FK CASCADE
- notes: user_id + problem_id 복합 PK, content, 사용자 FK CASCADE
- submissions: UUID PK, user_id FK, problem_id, language, source, status, message, simulated, runtime_ms, memory_kb, created_at, updated_at
- 인덱스: submissions(user_id,created_at), submissions(status,created_at)

현재 problem_id는 공유 카탈로그 ID를 서버에서 검증한다. DB 문제 테이블 도입 시 FK를 추가한다.
모든 사용자 데이터 쿼리는 세션 사용자 ID로 제한한다. 입력 문자열을 SQL에 이어 붙이지 않는다.
MySQL의 connectionTimeZone은 UTC이며 화면에서 한국/사용자 날짜로 표시한다.

후속 테이블: problems/test_cases, courses/lessons/enrollments, exams/attempts, groups/members, posts/comments/reports, audit_logs.
적용한 마이그레이션을 수정하지 말고 V2 이후 버전으로 확장한다. 백업·복구는 OPERATIONS를 따른다.
