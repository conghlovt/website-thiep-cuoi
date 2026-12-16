# Data model

Reuse wedding_invitations, invitation_revisions (draft/published snapshots), editor_media
(owned validated uploads), guests and guest_responses. Photos remain /api/v1/media/{id}/content references
in existing designState JSON; changing imageUrl does not rewrite crop/motion/geometry.

V19 additive guests.link_revoked_at TIMESTAMPTZ nullable, guests.last_opened_at TIMESTAMPTZ
nullable. Existing tokens remain valid by default. Keep UUID/FK/unique invite_token. Revoking
retains guest ID and RSVP FK; regenerate rotates random token and clears revocation.
Atomic open_count increment on public resolve, reported as requests rather than unique humans.
Existing is_sent remains explicit owner acknowledgement, never a copy side effect.
Bulk import serializes with pessimistic invitation lock, not unique guest names; normalized
matching handles replay duplicates without preventing legitimate manual homonyms.
