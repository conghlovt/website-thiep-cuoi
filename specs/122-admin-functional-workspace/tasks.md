# Tasks: Functional Admin workspace

## Foundation
- [x] T001 [FR001-012] Audit legacy handlers/current API/DB, preserve current UI and map domain ownership.
- [x] T002 [FR001-012] Resolve spec/plan/contracts/data-model and current pricing/provider boundaries.
- [x] T003 [FR002,011] Add shared actor/audit/recentMFA, step-up, real Owner security and CORS methods in be/admin and V23.

## User Story 2 — Core operations
- [x] T004 [P] [FR004] V21/template config/lifecycle/version/publication/duplicate/media and public catalog/runtime compatibility in be/admin/core.
- [x] T005 [P] [FR005] Customer notes/status and reasoned invitation support through current revisions/ownership in be/admin/core.

## User Stories 3–4 — Commerce and finance
- [x] T006 [P] [FR006-009] V22 plans/order snapshots/payment/refund/grants/ledger/expense/capital/settings schema and transactional services in be/admin/commerce.
- [x] T007 [FR006-008] Actual evidence, replay/race bounds, dynamic checkout offers, safe provider webhook and public DTOs.
- [x] T008 [FR009-010] Expense/capital corrections and exact reporting, persistent settings/receiver/provider availability.

## User Stories 1 and 5 — Frontend integration
- [x] T009 [FR003] Composite workspace API and cancellable real async provider/transport, initial loading/errors and confirmed mutation flow.
- [x] T010 [P] [FR001,004-005] Activate template/invitation/customer views, safe upload/previews, reasons/version conflicts and missing relations.
- [x] T011 [P] [FR001,006-010] Activate orders/plans/finance/settings with evidence forms, partial refunds, pending/step-up/retry and no fake success.
- [x] T012 [FR011] Real profile/password/recovery/audit/session UI and mandatory MFA; no simulated security changes.
- [x] T013 [FR003,008,010] Pagination/search/CSV and narrow public pricing/catalog/settings consumers.

## Acceptance and local rollout
- [x] T014 [FR002,006-012] Security/unit and disposable PostgreSQL HTTP persistence/concurrency/evidence/migration regression.
- [x] T015 [FR001-012] Real-browser all route/action acceptance at1440/390, auth/error/accessibility, persistence/second-browser and external config boundaries.
- [x] T016 [FR012] Full regression/build/artifact/integrity, migrate/restart local, update usage/module report, graph refresh and convergence.

Dependencies: foundation contracts → parallel core/commerce/frontend → composite/public
adapters → integration acceptance → verified local rollout. Maven target writes use one
coordinated lane; frontend builds are independent. Existing customer/source assets and
dirty work are preserved; no production release is implied by checked local tasks.

## Phase 2: Convergence
- [x] T017 [FR009] Exclude unverified legacy PAID orders from customer cash totals and label missing legacy receipts truthfully.
- [x] T018 [FR004] Serve immutable published template metadata/config in the public catalog; keep newer draft configs and unpublished source clones private, with DB regression.
- [x] T019 [FR012] Verify final footer contact spacing, local preservation/smoke and refreshed graph after convergence fixes.
