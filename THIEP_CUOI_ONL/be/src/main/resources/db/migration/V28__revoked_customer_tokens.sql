CREATE TABLE revoked_customer_tokens (
    token_hash VARCHAR(64) PRIMARY KEY,
    expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX revoked_customer_tokens_expiry_idx ON revoked_customer_tokens (expires_at);
