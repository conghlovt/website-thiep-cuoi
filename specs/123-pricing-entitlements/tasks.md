# Tasks: Lovea pricing/payment/entitlements

## Phase 1 — Audit & design
- [x] T001 Preserve full owner requirements and inspect constitution/current APIs/migrations in specs/123-pricing-entitlements/.
- [x] T002 Audit backend quota/lifecycle, frontend/editor/admin and official SePay documentation; record research.md/data-model.md/contracts/api.md.
- [x] T003 Resolve safe legacy policy: preserve paid terms and inactive Premium history; undefined renewals/unverified legacy require review.

## Phase 2 — Shared foundation (US1/US2)
- [x] T004 Add non-destructive V24 commercial policy/package/order migration in be/src/main/resources/db/migration/.
- [x] T005 Implement central PlanEntitlementService and feature errors/controller in be/.../plan/ using existing grants and user locks.
- [x] T006 Implement lifecycle/first-publication/expiration synchronization, legacy-safe quota and permission projection.

## Phase 3 — Guard existing business entrypoints (US2)
- [x] T007 [P] [US2] Integrate invitation create/save/publish/custom-slug/public/version guards in WeddingInvitationService/InvitationVersions.
- [x] T008 [P] [US2] Integrate guest manual/batch quotas, private token/analytics projection, Excel permissions and RSVP/public expiry guards.
- [x] T009 [P] [US2] Replace independent public branding checks with effective package and renderer end-content branding.
- [x] T010 [P] [US2] Add backend-authorized image export, analytics and technical-support operations where not already present.
- [x] T011 [US2] Verify expiry, quota race/ownership, package snapshots, templates and basic editing tests.

## Phase 4 — Commerce (US3)
- [x] T012 [P] [US3] Remove OrderService hardcoded fallback; add quote/checkout/current-package integration and owner-safe history DTOs.
- [x] T013 [P] [US3] Extend existing AdminCommerceService payment idempotency/expiry/review/stale-upgrade/activation; preserve ledger/refunds.
- [x] T014 [P] [US3] Add price149/259/110k, duplicate/replay/mismatch/late/rollback and immutable historical purchase tests.

## Phase 5 — Public/account UI (US1/US3)
- [x] T015 [P] [US1] Create typed package/feature/quote/order client using backend data and stable errors, no duplicate prices.
- [x] T016 [P] [US1] Implement specified Free/Basic/VIP pricing cards/reduced comparison/one-time FAQ/accessibility responsive page.
- [x] T017 [P] [US3] Add lazy checkout, allowlisted login continuation, QR/order expiry/review/reload and bounded polling.
- [x] T018 [P] [US1] Update dashboard/package/payment-history/expired states; refresh immediately after verified activation.

## Phase 6 — Editor/guests and removal (US4/US5)
- [x] T019 [US4] Consume entitlements in editor; retain basic autosave/undo/photos/template/animations/video.
- [x] T020 [US4] Gate shared custom slug, saved version history/restore, advanced customization without losing editor state.
- [x] T021 [US4] Implement actual image export for Basic/VIP using server permission authorization.
- [x] T022 [US4] Implement validated Excel import/export, VIP private/bulk links, shared links for Free/Basic, no guest grouping.
- [x] T023 [US5] Remove active gift/access QR, invitation password/video export/priority-support paths; preserve payment QR and wedding/demo video.

## Phase 7 — Owner (US5)
- [x] T024 [P] [US5] Update existing admin plan types/forms/list and public content vs known internal entitlement fields.
- [x] T025 [P] [US5] Implement audited package adjustments, customer lifecycle/history, order review/filtering and accurate business metrics.

## Phase 8 — Verification and cleanup
- [x] T026 Run real PostgreSQL migrations/integration, backend unit/security/concurrency tests; preserve isolated schemas/data.
- [x] T027 Run frontend/admin typecheck/lint/build and relevant browser390/768/1440 checkout/editor/account regression.
- [x] T028 Remove confirmed dead/fallback pricing code and outdated assertions; preserve indirect runtime/template references.
- [x] T029 Run workspace integrity, broken imports/routes/dependencies and Graphify refresh.
- [x] T030 Write requested ten docs under THIEP_CUOI_ONL/docs/, actual test/cleanup/migration/rollback/results and explicit production limits.
- [x] T031 Converge every requirement against implementation/tests; append and implement remaining tasks before claiming completion.

## Dependencies and parallel execution
T004–T006 establish the stable service contract. T007–T014 can execute in parallel in separate invitation/guest and commerce files; T015–T018 use fixed HTTP contract and can proceed independently. T019–T025 follow package API readiness. T026–T031 are final gates. Example parallel research/coding ownership: core package service/migration; business guards; payment/commerce; frontend/admin. Do not overlap files; coordinate contract changes explicitly. Incremental delivery is for validation, not a reduced definition of done.

## Phase 9: Convergence

- [x] T032 Run the complete opt-in PostgreSQL regression suite and reconcile historical editor/guest/admin fixtures with verified legacy package grants, retired grouping and current VIP sale policy; preserve actual legacy assertions per US2/US3/US4 and T026 (partial, HIGH).
- [x] T033 Update the ten handover documents with final complete-suite results, real HTTP/browser evidence, cleanup and explicit deployment limitations per US5 and T030/T031 (partial, MEDIUM).

Local implementation and verification completed 2026-12-08. Production deployment, real bank transfer, backup-restore rehearsal and review of the five moderate Node-only ExcelJS dependency advisories are release checks, not completed operational actions. See THIEP_CUOI_ONL/docs/TESTING_REPORT.md and SECURITY_CHECKLIST.md.

## Phase 10: Published invitation quota correction

- [x] T034 [US2] Allow draft creation independent of invitation quota; add separate account-level draft storage safeguards; report usage by currently published invitations; atomically enforce the quota when first publishing; verify drafts, unpublish/republish and concurrent publication behavior.
