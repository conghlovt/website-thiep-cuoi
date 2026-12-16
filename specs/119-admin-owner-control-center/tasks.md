# Tasks: Lovea Control Center

Unchecked means unimplemented or unverified. Application paths are under THIEP_CUOI_ONL.
Complete phases sequentially; never enable a production demo as a substitute.

## Phase 0 — Audit and specification
- [x] T001 [FR-001] Audit all domains into this directory's frontend/backend/operations-audit.md.
- [x] T002 [FR-001] Preserve request, update constitution, create spec/plan/model/contracts/quickstart.
- [x] T003 [FR-010] Record PREMIUM conflict; Owner approved 299000 on 2026-12-06, preserve old orders.
- [x] T004 [FR-001] Consolidate required admin-owner-* documents and baseline report.

## Phase 1 — Security foundation
- [x] T005 [US1] [FR-003] Require authenticated scoped orders/checkout; remove mock confirmation in be/order; service+MockMvc tests.
- [x] T006 [US1] [FR-003] Derive JWT authority from current valid account role/status in be/common/security; malformed identity and OAuth/RSVP regression tests.
- [x] T007 [US1] [FR-003] Restrict CORS to configured origins and enable method authorization in be/common/config.
- [x] T008 [US1] [FR-006] Isolate fe/admin demo with development opt-in; production fail-closed entry, rendered/build verification.
- [ ] T009 [US1] [FR-004] Implement controlled Owner bootstrap, encrypted TOTP/replay protection and hashed one-use recovery codes in be/auth plus enrollment/challenge UI.
- [ ] T010 [US1] [FR-004] Implement auth_sessions migration, refresh rotation, revocation/all-device logout, step-up/rate limiting and race tests.
- [ ] T011 [US1] [FR-005] Persist sanitized append-only audit events and paginated admin reads with reason/correlation.
- [ ] T012 [US1] [FR-004,FR-015] Connect protected admin routes to real Owner MFA/session flow; expired/forbidden/network/accessibility tests.

## Phase 2 — Real core (depends on Phase 1)
- [ ] T013 [US2] [FR-006] Add bounded dashboard/customer/order/invitation/template APIs with search/filter/sort/DTO/security tests.
- [ ] T014 [US2] [FR-006] Replace AdminStoreContext domain by domain with cancellable API queries and confirmed writes; remove production business localStorage.
- [ ] T015 [US2] [FR-006] Add customer notes/lock/session revoke/export/privacy workflow and reasoned recoverable invitation support.
- [ ] T016 [US2] [FR-015] Verify error/offline/empty/loading/forbidden, keyboard/responsive and pre/post performance.

## Phase 3 — Payments/entitlements (depends on Phase 2)
- [ ] T017 [US3] [FR-010] Resolve PREMIUM policy; migrate versioned plans/order benefit-price snapshots and public adapters without altering past purchases.
- [ ] T018 [US3] [FR-009] Verify official provider contract, configure receiver/HTTPS webhook, unique evidence and transactional reconciliation queue.
- [ ] T019 [US3] [FR-009,FR-010] Grant benefits once without publication; duplicate/mismatch/out-of-order/expiry/concurrency tests.
- [ ] T020 [US3] [FR-011] Add bounded evidenced partial/full refunds with locks/idempotency/audit/Owner approval.

## Phase 4 — Templates/media (depends on Phase 3)
- [ ] T021 [US4] [FR-007] Add lifecycle/version/publication validation/rollback preserving existing snapshots.
- [ ] T022 [US4] [FR-007,FR-008] Connect real previews/editor compatibility and reasoned image support preserving crop/layers/animations.
- [ ] T023 [US4] [FR-008] Extend existing media references/variants/storage adapter and safe deletion/restore with signature/security tests.
- [ ] T024 [US4] [FR-008] Add background video processing, Range/player lifecycle and batch quality checks.

## Phase 5 — Owner finance (depends on Phase 4)
- [ ] T025 [US3] [FR-011] Add exact-money immutable ledger/reversals with unique payment/refund postings and database tests.
- [ ] T026 [US3] [FR-011] Add evidenced expenses/recurrence and capital/return/personal-paid-expense flows; reconcile totals.
- [ ] T027 [US3] [FR-011] Connect reports and explicit ROI/runway/breakeven formulas including zero/negative boundaries.

## Phase 6 — Business operations (depends on Phase 5)
- [ ] T028 [US5] [FR-012] Add constrained versioned CMS/preview/publish/rollback and safe public adapters preserving marquee.
- [ ] T029 [US5] [FR-012] Add metadata/redirect checks, private-default indexing and sitemap validation.
- [ ] T030 [US5] [FR-013] Add scoped tickets/messages/internal notes/attachments/history/response metrics.
- [ ] T031 [US5] [FR-014] Add privacy-safe funnel aggregates and real actionable deduplicated notifications.

## Phase 7 — Expansion (depends on Phase 6 and Owner policy)
- [ ] T032 [US5] [FR-013] Define and implement voucher concurrency limits and consent-aware campaigns/UTM/referral.
- [ ] T033 [US5] [FR-013] Define policies before isolated partner memberships/limits/commissions/subscriptions/branding.

## Phase 8 — Production hardening (depends on all prior gates)
- [ ] T034 [US5] [FR-014] Add real health/storage/webhook/job/error/release visibility, retries and flags.
- [ ] T035 [US5] [FR-014,FR-016] Implement environment-separated backup/media manifests/checksums/retention and measured isolated RPO/RTO restore drill.
- [ ] T036 [FR-015,FR-016] Add CI lint/type/test/build/migration/security scan and staging E2E/smoke with protected production approval.
- [ ] T037 [FR-016] Measure representative load, indexes/N+1 and media/network baselines; declare tested scale.
- [ ] T038 [FR-001,FR-016] Converge acceptance/tests/rollback reports and final module matrix; no automatic merge/deploy.
