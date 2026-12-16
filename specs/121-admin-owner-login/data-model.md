# Data model

Reuse users.id/email/password_hash/role/account_status. Public registration remains USER.
V20 adds admin_auth_sessions (id UUID,user_id FK,unique token_hash,state,created_at,
expires_at,last_seen_at,revoked_at UTC timestamps). State is PENDING or AUTHENTICATED;
expires_at must be later than created_at. SHA256 random32byte cookie token; no plaintext in DB.
CSRF derived from raw cookie plus domain separator, constant-time validation.

admin_mfa_credentials: user_id PK/FK, encrypted_secret, enabled boolean,
last_accepted_step, enrollment_session_id FK and created_at. External random32byte
AES-GCM key, unique nonce and user-bound authenticated data. Enabled credential cannot
be overwritten via pending enrollment. admin_recovery_codes contain UUID,user_id,
unique code_hash,consumed_at and created_at; codes consume once under lock.
Sessions rotate their token/CSRF on successful MFA while preserving their row ID.

admin_security_audit: UUID,user_id nullable,action,outcome,correlation_id,created_at.
Sanitized append-only events, no ordinary edit/delete API. Setup create/promote/reset
uses same audit; password reset revokes sessions. Actual columns/index/checks follow V20.
No financial/template/customer content schema is replaced.
