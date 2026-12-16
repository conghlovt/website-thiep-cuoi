# Data model and migration boundaries

V1-V17 stay immutable. Reuse users, wedding_templates, wedding_invitations, guests,
guest_responses, pricing_orders, oauth_identities, invitation_revisions and editor_media.

First security addition: users.account_status, default ACTIVE, allowed ACTIVE/LOCKED.
Existing users.role remains authoritative; no automatic OWNER promotion or price change.

Next security design (pending): auth_sessions (hashed random refresh token, user FK,
expiry/revocation/rotation family), encrypted TOTP credentials with last accepted step,
hashed one-use recovery codes, sanitized immutable audit events with actor/role/action/
resource/correlation/reason/before/after/outcome/UTC timestamp. Lock rotating session/code rows.

Payment design (pending): unique provider event/transaction IDs; immutable order price,
benefits and receiver snapshots; separate reconciliation/refund state; locked paid/refund
aggregate; ledger unique source+posting kind and exact NUMERIC amounts/checks/FKs.

Template design (pending): immutable published version and optimistic draft revision;
old invitations retain compatible snapshots. Media references must cover both draft and
published snapshots before deletion/garbage collection. Later schemas need phase-specific
migration/backfill/rollback tests before implementation, not merely this proposed model.
