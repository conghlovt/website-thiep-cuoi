-- Provider subject is the login identifier. Never silently link by email.
CREATE TABLE oauth_identities (
    id UUID PRIMARY KEY,
    provider VARCHAR(20) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_oauth_identity_provider_subject UNIQUE (provider, subject),
    CONSTRAINT uq_oauth_identity_user_provider UNIQUE (user_id, provider)
);
CREATE INDEX idx_oauth_identities_user_id ON oauth_identities(user_id);
