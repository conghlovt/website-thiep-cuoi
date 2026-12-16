# API and integration contracts

Reuse ApiResponse, UUID authenticated principal and existing routes.

## Java integration service
`vn.thiepcuoi.plan.PlanEntitlementService`:
- `Map<String,Object> account(UUID user)` authenticated-safe projection; `usage.invitations` counts currently published invitations only.
- `Map<String,Object> current(UUID user)` internal current benefits with code/status/expiresAt/features/maxInvitations/maxGuests.
- `void requireFeature(UUID user,String feature)`; `void requireCreate(UUID user)` validates package status but does not consume invitation quota; `void requireDraftCapacity(UUID user,UUID invitation,String editorData)` applies independent account storage safeguards; `void requirePublishSlot(UUID user,UUID invitation)` atomically checks the published-invitation quota; `void requireGuests(UUID user,UUID invitation,int additional)`; `void requirePublic(UUID user)`; `void firstPublish(UUID user)`; `void requireSlug(UUID user,String oldSlug,String requestedSlug)`.
- `void activate(UUID orderId,UUID user,String code,Map<String,Object> snapshot,Instant paidAt)` idempotent paid activation using order snapshot.
- `Map<String,Object> quote(UUID user,String target)` authoritative commercial quote.
- `Map<String,Object> publicPlan(Map<String,Object> config)` narrow public projection.

## HTTP
GET /api/v1/account/package (and /entitlements): `{planCode,name,status,activatedAt,firstPublishedAt,expiresAt,legacyTerms,usage:{invitations,maxInvitations,remainingInvitations},limits:{maxGuests:null|20},features:{"invitation.export.image":boolean,...}}`.
GET /api/v1/platform/plans: code/name/subtitle/priceVnd/currency/billingType/storageDuration/maxInvitations/maxGuests/publicFeatures/active/displayOrder/recommended; no internal matrix/snapshot/version.
GET /api/v1/orders/quote?planCode=BASIC|VIP: `{planCode,currentPlanCode,amountVnd,originalAmountVnd,upgradeAmountVnd,orderType,currency,planVersion}`.149000/259000; active equivalent newBasic→VIP difference110000. Reject same/lower/unverified legacy and undefined expired renewal.
POST /api/v1/orders/checkout existing `{planCode,invitationId?}`; invitation optional ownership association, never per-invitation price. Existing GET/my-orders owner only returns receiver/QR/status/expiry and immutable amount. Customer cannot mark paid.
Existing SePay webhook: authenticate API-key, verify ID/exact receiver/incoming VND/exact unique reference; same-ID same-payload no-op, changed payload conflict; anomalies reviewed. Grant/payment/ledger commit atomically.
Existing guest APIs: Basic/VIP Excel I/O, VIP personal/bulk links;20 Free guests/null paid limit, bounded batches. No tokens disclosed to non-VIP; public guest resolution verifies live package and exact invitation.
Owner updates keep existing recent-MFA/reason/version/audit, supported feature allowlist and immutable past terms.

Feature error status401/403/404/409/422/429 and stable codes PLAN_FEATURE_REQUIRED/INVITATION_LIMIT_REACHED/GUEST_LIMIT_REACHED/PACKAGE_EXPIRED/PAYMENT_PENDING/PAYMENT_VERIFICATION_FAILED/INVALID_UPGRADE; preserve envelope and no public owner/payment details.

## Implemented additional operations
GET /invitations/{id}/guests/page?page=0&size=100 and /guests/export/page?page=0&size=500 return {items,total,page,size}; max500, stable createdAt/id. POST /guests/links/bulk accepts {guestIds:UUID[]} max500, VIP, owned and non-revoked.
POST /invitations/{id}/exports/image authorizes Basic/VIP rendering; client creates the actual PNG from the live document. GET /invitations/{id}/analytics?advanced=true adds VIP aggregate guest opens and daily RSVP data; basic view analytics requires paid rights.
GET/POST /account/support-tickets reads own requests/creates VIP requests {subject,message}; max5 per hour.
GET /admin/packages/{user} includes last100 grants. POST /{user}/adjust accepts action ACTIVATE/EXTEND/QUOTA/SUSPEND/REVOKE/RESUME, reason and confirmed=true; QUOTA retains status/activation, EXTEND needs years, ACTIVATE needs planCode. No payment receipt is fabricated.
GET /admin/packages/metrics returns accountsByPlan, verifiedPurchases, expiringPackages(30days), activeInvitations from actual records. GET /admin/packages/support-tickets returns last200; PATCH /support-tickets/{id} accepts status/reason with recent MFA and audit.
Owner review confirmation requires resolveReview=true in addition to bank evidence/reason/MFA. Public plans include a narrow derived comparison object, never the internal features matrix.
