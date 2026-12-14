CREATE TABLE support_inquiries (
 id VARCHAR(36) PRIMARY KEY,
 user_id BIGINT,
 guest_key VARCHAR(64) NOT NULL,
 category VARCHAR(20) NOT NULL,
 title VARCHAR(160) NOT NULL,
 content TEXT NOT NULL,
 email VARCHAR(254) NOT NULL DEFAULT '',
 status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
 reply TEXT NOT NULL,
 version INTEGER NOT NULL DEFAULT 0,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES app_users(id) ON DELETE SET NULL
);
CREATE INDEX idx_inquiry_guest ON support_inquiries(guest_key, created_at);
CREATE INDEX idx_inquiry_user ON support_inquiries(user_id, created_at);
CREATE INDEX idx_inquiry_status ON support_inquiries(status, created_at);
