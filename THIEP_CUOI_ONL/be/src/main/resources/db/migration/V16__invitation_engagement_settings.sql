-- Additive: existing real RSVP and wishes remain intact and visible.
ALTER TABLE guest_responses ADD COLUMN event_id VARCHAR(80);
ALTER TABLE guest_responses ADD COLUMN response_kind VARCHAR(8) NOT NULL DEFAULT 'RSVP';
ALTER TABLE guest_responses ADD COLUMN wish_status VARCHAR(12) NOT NULL DEFAULT 'VISIBLE';
ALTER TABLE guest_responses ADD CONSTRAINT guest_response_kind_check CHECK (response_kind IN ('RSVP', 'WISH'));
ALTER TABLE guest_responses ADD CONSTRAINT guest_wish_status_check CHECK (wish_status IN ('VISIBLE', 'PENDING', 'HIDDEN'));
CREATE INDEX guest_responses_public_wishes_idx ON guest_responses(invitation_id, wish_status, created_at DESC);
