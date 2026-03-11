-- Security Enhancement Migration
-- Adds fields to support account lockout, rate limiting, and email verification
-- Run this migration before starting the updated application

-- Add system_role column for service-level access control
ALTER TABLE users 
ADD COLUMN system_role VARCHAR(50) DEFAULT 'USER' COMMENT 'System-level role: USER, ADMIN, SUPER_ADMIN';

-- Add failed login tracking for account lockout
ALTER TABLE users 
ADD COLUMN failed_login_attempts INT DEFAULT 0 COMMENT 'Number of consecutive failed login attempts';

-- Add lockout timestamp
ALTER TABLE users 
ADD COLUMN account_locked_until DATETIME NULL COMMENT 'Account locked until this timestamp';

-- Add account enabled flag
ALTER TABLE users 
ADD COLUMN account_enabled BOOLEAN DEFAULT TRUE COMMENT 'Whether account is active';

-- Add email verification fields (production readiness)
ALTER TABLE users 
ADD COLUMN email_verified BOOLEAN DEFAULT FALSE COMMENT 'Whether email address is verified';

ALTER TABLE users 
ADD COLUMN email_verified_at DATETIME NULL COMMENT 'Timestamp when email was verified';

-- Create indexes for performance on lockout checks
CREATE INDEX idx_users_account_locked ON users(account_locked_until);
CREATE INDEX idx_users_email_enabled ON users(email, account_enabled);
CREATE INDEX idx_users_email_verified ON users(email_verified);

-- Migration Verification
SELECT 'Migration completed successfully!' AS status,
       COUNT(*) AS total_users,
       SUM(CASE WHEN system_role IS NULL THEN 1 ELSE 0 END) AS users_without_role,
       SUM(CASE WHEN email_verified = TRUE THEN 1 ELSE 0 END) AS verified_users
FROM users;
