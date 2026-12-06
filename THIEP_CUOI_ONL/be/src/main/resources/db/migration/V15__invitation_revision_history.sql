CREATE TABLE invitation_revisions (
    id UUID PRIMARY KEY,
    invitation_id UUID NOT NULL REFERENCES wedding_invitations(id) ON DELETE CASCADE,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    draft_revision BIGINT NOT NULL,
    reason VARCHAR(32) NOT NULL,
    snapshot TEXT NOT NULL,
    size_bytes BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT invitation_revisions_once UNIQUE(invitation_id, draft_revision)
);
CREATE INDEX invitation_revisions_owner ON invitation_revisions(owner_id, invitation_id, draft_revision DESC);
