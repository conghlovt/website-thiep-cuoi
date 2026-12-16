# Feature Specification: Lovea packages, payments and entitlements

**Feature**: 123-pricing-entitlements | **Created**: 2026-12-08 | **Status**: Implementation
**Input**: [Complete normative owner requirements](user-requirements.txt), all 27 sections apply.

## User Scenarios & Testing

### US1 — Accurate pricing and account purchase (P1)
Exactly Free0đ/Basic149000đ/VIP259000đ; all templates; invitation quotas1/2/3 for currently published invitations (creating and saving drafts does not consume quota); Free20 guests; Basic/VIP commercially unlimited guests. Existing login retains chosen package. Prices/permissions originate at backend. Paid packages billed once; active new Basic→VIP110000đ. No same-package duplicate/downgrade purchase. Compact responsive pricing follows the supplied copy, recommended Basic, no invented popularity.

### US2 — Quotas, expiry and feature enforcement (P1)
Free72h starts first account publication and survives edits, republish and delete/recreate. Basic expires two calendar years after verified activation, shared across invitations. VIP has no automatic expiry. Lock before count/write. Expired public requests stop serving invitation data; owner retains stored content/media/guests. Basic/VIP image export, custom common slug, Excel I/O; only VIP private/bulk guest links, advanced customization/analytics, customer version restore and technical support. Ordinary editing/undo/animations/music/wedding video stay available to all.

### US3 — Verified payment and preserved data (P1)
Existing SePay QR/webhook verify auth, receiver, amount/reference, unique provider ID. Atomically pay+grant from immutable snapshots. Replay idempotent; mismatches, late and stale upgrades require review. Checkout reload and bounded polling; never auto-publish or trust browser amounts. Preserve invitation identities, URLs and content on upgrade.

### US4 — Owner and safe legacy migration (P1)
Reuse owner console, validated known feature keys, versions/reason/audit. Preserve old Basic199000/three invitations and Premium299000/five invitations/five years. Retire Premium from sale, never blindly rename/downgrade legacy purchases. No reset/deletion of data or historical migrations. Undefined renewals/conversions remain review-only rather than invented charges or payment history.

### US5 — Removal, regression and handover (P1)
Remove active invitation passwords, gift/access QR, guest grouping, video export and priority support. Keep SePay payment QR, wedding/demo video, media, templates, animations, login and image export. Replace obsolete code, not parallel systems. Run backend/security/integration, both web/admin builds/lints, browser390/768/1440 and workspace checks. Provide ten requested docs with actual results, gaps and rollback.

## Requirements
FR01: One versioned backend plan source and narrow public pricing projection; authenticated package/feature/quota API. FR02: Backend ownership+feature+expiry at all business entrypoints. FR03: Account locking and guest insertion locking prevent race quota violations; invitation quotas are checked on first publication and count only currently published invitations, never draft creation or edits. A separate abuse guard bounds each account to 200 unpublished drafts and 512 MiB estimated invitation/revision storage; this is an infrastructure safety limit, not a plan quota. FR04: UTC persistence and Asia/Ho_Chi_Minh calendar-year arithmetic. FR05: PENDING/PAID/FAILED/EXPIRED/CANCELLED/REVIEW_REQUIRED plus historical refunds. FR06: Free renderer-level Lovea brand removed after upgrade. FR07: Existing public routes, customer data and saved snapshots stay compatible. FR08: No production mock payment, no secret in browser/log, no untested feature claims. FR09: Owner adjustments require recent MFA, reason and audit without editing receipts. FR10: All supplied §XXIV scenarios and §XXVII completion criteria are required gates.

## Key Entities
Plan/version, existing entitlement grant as account package, account-first-publication/current package, owned invitation, immutable order/payment/event, guest random token, invitation revision, audit.

## Success Criteria
Accurate1/2/3/20 quotas;72h/calendar2years/unlimited expiry;149000/259000/110000 quotes; forbidden direct API operations denied; duplicate payment grants once; legacy purchased snapshots preserved. Production builds and relevant tests pass with recorded evidence. Live bank/tunnel verification explicitly distinguished from local automated tests.

## Assumptions & Dependencies
Retain current Spring/PostgreSQL/React stack and SePay provider. No production deploy or real transfer authorized/required. Unspecified expired Basic renewal/legacy conversion is review-only. New names restore pricing/account display; catalog template tier badges stay absent because every package accesses all templates.
