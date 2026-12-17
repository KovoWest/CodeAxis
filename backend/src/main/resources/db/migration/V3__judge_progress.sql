-- 기존 회원/제출을 보존하고 실제 채점 진행률과 작업 소유 토큰만 추가한다.
-- V1과 기존 V2는 수정하지 않는다. Flyway가 신규 버전으로 적용한다.
ALTER TABLE submissions ADD COLUMN passed_cases INTEGER NOT NULL DEFAULT 0;
ALTER TABLE submissions ADD COLUMN total_cases INTEGER NOT NULL DEFAULT 0;
ALTER TABLE submissions ADD COLUMN worker_token VARCHAR(36);
ALTER TABLE submissions ADD COLUMN judge_started_at TIMESTAMP NULL;
ALTER TABLE submissions ADD COLUMN judge_finished_at TIMESTAMP NULL;
