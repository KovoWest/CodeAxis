CREATE TABLE app_users (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 email VARCHAR(254) NOT NULL UNIQUE,
 password_hash VARCHAR(100) NOT NULL,
 display_name VARCHAR(30) NOT NULL,
 role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE bookmarks (
 user_id BIGINT NOT NULL, problem_id BIGINT NOT NULL,
 PRIMARY KEY(user_id, problem_id), FOREIGN KEY(user_id) REFERENCES app_users(id) ON DELETE CASCADE
);
CREATE TABLE notes (
 user_id BIGINT NOT NULL, problem_id BIGINT NOT NULL, content TEXT NOT NULL,
 PRIMARY KEY(user_id, problem_id), FOREIGN KEY(user_id) REFERENCES app_users(id) ON DELETE CASCADE
);
CREATE TABLE submissions (
 id VARCHAR(36) PRIMARY KEY, user_id BIGINT NOT NULL, problem_id BIGINT NOT NULL,
 language VARCHAR(30) NOT NULL, source TEXT NOT NULL, status VARCHAR(30) NOT NULL,
 message VARCHAR(1000) NOT NULL, simulated BOOLEAN NOT NULL,
 runtime_ms INTEGER NOT NULL DEFAULT 0, memory_kb INTEGER NOT NULL DEFAULT 0,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES app_users(id) ON DELETE CASCADE
);
CREATE INDEX idx_submission_user_date ON submissions(user_id, created_at);
CREATE INDEX idx_submission_queue ON submissions(status, created_at);
