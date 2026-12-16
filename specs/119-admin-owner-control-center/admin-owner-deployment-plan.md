# Deployment and rollback

No production deploy/merge/release approval. Local checks do not prove production readiness.
Existing Compose starts PostgreSQL only; no complete CI/CD deployment was found.

Separate development/testing/staging/production DB, OAuth, receiver/provider, storage and
secrets. Exact CORS allowlist; review production docs/static exposure, HTTPS and refresh
cookie policy. Never use real customer data for tests without safe processing.

CI target: locked install -> lint/type -> unit/security/contract -> isolated PostgreSQL
migration/integration -> frontend/backend builds -> staging E2E -> security scan -> verified
backup/release gates -> Owner-approved deployment -> smoke/error monitoring -> rollback.
Admin never gets arbitrary shell. Protected CI owns deployment/restore.

First additive migration can remain after app rollback. Never reopen public orders/mock
payment during rollback. Later migrations require DB+media manifest/checksum backup,
fresh/upgrade migration tests and isolated DB+storage recovery drill. Record agreed RPO/RTO
and actual drill measurements. No one-click production overwrite. Secrets have separate
managed backup/rotation, never ordinary app export.

Release blockers: unfinished MFA/sessions/audit/real APIs, receiver/provider config,
plan snapshots/idempotency, finance integrity, template compatibility/media jobs, staging
E2E/load/security, backup/restore evidence, protected CI and explicit Owner release approval.
