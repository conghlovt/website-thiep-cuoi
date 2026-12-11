-- Preserve existing accounts and deny access immediately when an account is locked.
ALTER TABLE users
    ADD COLUMN account_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    ADD CONSTRAINT users_account_status_check CHECK (account_status IN ('ACTIVE', 'LOCKED'));
