-- Additive lifecycle metadata. Existing links and guest/RSVP identities stay intact.
ALTER TABLE guests ADD COLUMN link_revoked_at TIMESTAMPTZ;
ALTER TABLE guests ADD COLUMN last_opened_at TIMESTAMPTZ;
CREATE INDEX idx_guests_invitation_created ON guests(invitation_id, created_at, id);
