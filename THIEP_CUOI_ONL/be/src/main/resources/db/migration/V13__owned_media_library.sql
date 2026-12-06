CREATE TABLE editor_media (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES users(id),
    original_name VARCHAR(180) NOT NULL,
    storage_key VARCHAR(100) NOT NULL UNIQUE,
    thumbnail_key VARCHAR(100),
    content_type VARCHAR(80) NOT NULL,
    size_bytes BIGINT NOT NULL,
    width INTEGER NOT NULL DEFAULT 0,
    height INTEGER NOT NULL DEFAULT 0,
    sha256 VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    retired_at TIMESTAMPTZ,
    UNIQUE(owner_id, sha256)
);
CREATE INDEX idx_editor_media_owner_created ON editor_media(owner_id, created_at DESC);
