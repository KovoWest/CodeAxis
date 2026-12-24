CREATE TABLE managed_problems (
 id BIGINT PRIMARY KEY,
 owner_id BIGINT NOT NULL,
 document TEXT NOT NULL,
 private_cases TEXT NOT NULL,
 status VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
 version INTEGER NOT NULL DEFAULT 1,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(owner_id) REFERENCES app_users(id)
);
CREATE INDEX idx_managed_owner ON managed_problems(owner_id, status);
CREATE TABLE teaching_assignments (
 id VARCHAR(36) PRIMARY KEY,
 owner_id BIGINT NOT NULL,
 title VARCHAR(120) NOT NULL,
 description TEXT NOT NULL,
 problem_ids TEXT NOT NULL,
 due_at VARCHAR(40),
 status VARCHAR(16) NOT NULL DEFAULT 'OPEN',
 version INTEGER NOT NULL DEFAULT 1,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(owner_id) REFERENCES app_users(id)
);
ALTER TABLE submissions ADD COLUMN cases_snapshot TEXT;
