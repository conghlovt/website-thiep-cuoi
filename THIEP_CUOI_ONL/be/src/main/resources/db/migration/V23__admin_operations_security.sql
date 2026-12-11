ALTER TABLE admin_auth_sessions ADD COLUMN reauthenticated_at TIMESTAMPTZ;
UPDATE admin_auth_sessions SET reauthenticated_at=created_at WHERE state='AUTHENTICATED';
ALTER TABLE users ADD COLUMN password_changed_at TIMESTAMPTZ;

CREATE TABLE admin_business_audit (
    id UUID PRIMARY KEY,
    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(255) NOT NULL,
    reason VARCHAR(1000) NOT NULL,
    correlation_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_admin_business_audit_created ON admin_business_audit(created_at DESC);

CREATE FUNCTION reject_admin_audit_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Audit history is append only'; END;
$$;
CREATE TRIGGER admin_business_audit_immutable BEFORE UPDATE OR DELETE ON admin_business_audit
FOR EACH ROW EXECUTE FUNCTION reject_admin_audit_mutation();
