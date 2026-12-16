CREATE TABLE customer_login_rate_limit (
    bucket_key VARCHAR(64) PRIMARY KEY,
    attempts INTEGER NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX customer_login_rate_limit_expiry_idx ON customer_login_rate_limit (expires_at);
