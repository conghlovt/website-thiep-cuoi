ALTER TABLE wedding_templates ADD COLUMN admin_status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED'
  CHECK (admin_status IN ('DRAFT','PUBLISHED','HIDDEN'));
ALTER TABLE wedding_templates ADD COLUMN admin_config JSONB;
ALTER TABLE wedding_templates ADD COLUMN admin_version BIGINT NOT NULL DEFAULT 0;
ALTER TABLE wedding_templates ADD COLUMN admin_published_version BIGINT;
ALTER TABLE wedding_templates ADD COLUMN admin_generated BOOLEAN NOT NULL DEFAULT FALSE;
CREATE INDEX wedding_templates_admin_status ON wedding_templates(admin_status,updated_at DESC,id);
CREATE TABLE admin_template_versions (
  id UUID PRIMARY KEY,
  template_id UUID NOT NULL REFERENCES wedding_templates(id) ON DELETE RESTRICT,
  version BIGINT NOT NULL,
  config JSONB NOT NULL,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(template_id,version)
);
CREATE TABLE customer_notes (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  notes TEXT NOT NULL DEFAULT '',
  version BIGINT NOT NULL DEFAULT 1,
  updated_by UUID NOT NULL REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE wedding_invitations ADD COLUMN admin_archived BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE wedding_invitations ADD COLUMN admin_publish_error VARCHAR(1000);
CREATE TABLE admin_template_media (
  id UUID PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES users(id),
  content_type VARCHAR(40) NOT NULL,
  content BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK(octet_length(content)>0 AND octet_length(content)<=8388608)
);
