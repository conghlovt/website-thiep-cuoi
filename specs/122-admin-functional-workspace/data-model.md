# Data and migration ownership

V21: core template lifecycle/config/version/history, customer notes, invitation
archive/error/support metadata; reuse users/templates/invitations/media/revisions.
V22: versioned pricing plans, immutable order snapshots, payment/refund evidence,
one-time entitlement grants, financial postings, expenses/capital and settings.
V23: session reauthenticated_at, user password_changed_at, append-only business
audit(id,actor_id,action,resource,reason,correlation_id,created_at).

Transactions lock aggregates before money/status mutations. Evidence and posting
sources have unique constraints; VND uses NUMERIC/exact arithmetic. Posted financial
history is corrected through reversals/void states. Do not backfill evidence for
historical payments. Snapshot price/benefits stays immutable even as plan versions
advance. Template publication versions and invitation public snapshots remain separate.

Current MFA role/session/status is read from DB; never persist raw tokens, passwords,
TOTP secrets or recovery codes in workspace state, audit or browser storage. Existing
AES key/JWT key files remain unchanged and ignored. Provider secret uses environment.
