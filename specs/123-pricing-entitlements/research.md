# Research and source audit

Existing OrderService has a parallel hardcoded old-price fallback. pricing_plans has Free/Basic/Premium, publicCatalogPlans leaks complete internal config. entitlement_grants snapshots purchases but business services ignore it. Invitation create/save have no quota; publish resets published_at; public/guest/RSVP reads lack expiry. Existing editor has ungated guest links/CSV/history and gift QR, no image export/checkout implementation. Login redirects directly to dashboard and drops selected plan. Prior label sanitizer must be removed for newly approved pricing/account labels. Keep template badges absent.

Decision: reuse grants/commerce/auth and add central account package guards, narrow public DTO, immutable snapshots and first-publish marker. Retain old Basic199000/3/24months and Premium299000/5/60months exactly; cannot blindly migrate to new terms. No-grant paid labels need legacy review, not invented receipts. Undefined renewals require review. Existing normal Undo/Redo is basic editing, not restricted snapshot restore.

SePay official API-key webhook authentication remains supported; retain constant-time compare. Provider ID plus immutable bank reference ensures idempotency. Official references checked:
- https://developer.sepay.vn/vi/sepay-webhooks/xac-thuc
- https://docs.sepay.vn/tich-hop-webhooks.html
- https://developer.sepay.vn/vi/tien-ich-khac/test-mode/mo-phong-giao-dich

No runtime database listener found at8093/15433 during initial read-only audit. DB tests create isolated schemas and are opt-in LOVEA_DB_QA=true. Never expose .env secrets. Framework/provider replacement, DB reset, frontend-only quotas and automatic legacy downgrade rejected.
