# Architecture

Current: standalone fe/admin uses seed/localStorage. fe/web has real customer editor/OAuth
APIs but local catalog/pricing. be is the existing PostgreSQL/Flyway modular monolith;
no /api/v1/admin controllers exist. Integrate through adapters, do not replace template runtime.

Target: browser admin -> authenticated /api/v1/admin -> domain service -> repository ->
PostgreSQL. Check request, method and object authorization. Return sanitized DTO/PagedResponse,
query bounded pages (default 20/max 100), sort/filter allowlists. Frontend uses domain queries,
AbortController, dedup/cache/debounce and server-confirmed success.

Retain public/customer routes and render engines. Template versions require manifest/snapshot
adapters; never replace animation with generic admin preview. Extend MediaService/editor_media
and invitation_revisions rather than duplicate registries. Start with simple DB-backed jobs;
no broker/Redis/Kubernetes without measured need.

Trust boundaries: anonymous public catalog/published guest view; authenticated owned customer
records; verified OWNER administration; separately authenticated provider webhook. JWT API
uses explicit Authorization header. Future refresh cookie needs CSRF/origin/secure-cookie
protection. Current database account role/status controls authority on every request.

First slice protects access, adds account status and isolates demo. It does not implement
Owner MFA/sessions, dashboard aggregates, payment or finance. Target architecture is not
proof of implementation. See tasks.md for actual status.
