ALTER TABLE wedding_templates ADD COLUMN editor_manifest JSONB;
ALTER TABLE wedding_templates ADD COLUMN editor_manifest_version VARCHAR(120);
ALTER TABLE wedding_invitations ADD COLUMN document_schema_version INTEGER NOT NULL DEFAULT 1;
