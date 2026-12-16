# Research decisions

- Retain existing apps/domains; audit evidence in frontend-audit.md, backend-audit.md and operations-audit.md.
- Existing users.role is sufficient for initially active OWNER/USER. Unknown/future roles grant nothing.
- Resolve authority from current database account on each JWT request; stale claim cannot preserve revoked role.
- Remove confirm-mock entirely and scope checkout/order reads; no need for a dangerous development payment switch.
- Isolate existing admin demo with explicit development opt-in; production fails closed until real MFA/session auth exists.
- Owner resolved PREMIUM to 299000 on 2026-12-06; align new offers/orders and demo seed, do not rewrite old orders. Database plan snapshots remain pending.
- Reuse invitation_revisions and editor_media; do not create duplicate media/version systems.
- Existing providers/credentials/staging access unverified; no secrets read or payment activation.
