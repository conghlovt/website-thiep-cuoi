# Tasks: Application code optimization

## Phase 1: Setup and foundations
- [x] T001 Audit FE/BE/source tooling and save initial bundle evidence in specs/007-code-optimization/bundle-before.json.
- [x] T002 Record scope, compatibility contracts, data invariants and validation commands in specs/007-code-optimization.

## Phase 2: US1 — Deferred preview loading
- [x] T003 [US1] Generate a compact exact catalog-image URL registry in scripts/build-clean-image-manifest.py and consume it from frontend/src/services/catalogData.ts; preserve554 URL results.
- [x] T004 [US1] Lazy-mount InvitationDemoModal in frontend/src/app/router/AppRouter.tsx, reset selection state by key and import shared reveal helpers directly in CineLoveFeedPreview.tsx.

## Phase 3: US2 — Repeated frontend work
- [x] T005 [US2] Expose synchronous local filtering in frontend/src/services/catalogService.ts and memoize results/pagination in pages/TemplatesPage.tsx; retain async compatibility.
- [x] T006 [US2] Reduce redundant progress callbacks and clean toast timers in features/invitation; initialize MyPages state without an extra effect.

## Phase 4: US3 — Backend and tooling
- [x] T007 [US3] Replace full-catalog default lookup with one deterministic query and unit-test fallback paths in backend/src/{main,test}/java/vn/thiepcuoi/invitation.
- [x] T008 [US3] Close upload streams, avoid repeated startup count and add focused DB-free tests under backend/src/test.
- [x] T009 [US3] Index crop references once during manifest generation and verify deterministic original publication in scripts/.

## Phase 5: Validation and convergence
- [x] T010 Verify FE filter/image parity, production lazy-loading and existing188-template, typography, footer and opening regressions under THIEP_CUOI_ONL/tests/layout-qa.
- [x] T011 Run FE build/lint, backend unit tests and workspace/source checks; record byte improvements and remaining risks in specs/007-code-optimization/report.md; stop owned processes.

Dependencies: T001→T002→T003/T004; T005/T006 independent after T002. T007/T008 independent of FE; T009 shares manifest files with T003 and follows it. T010/T011 follow changes. Parallel example: backend research and FE baseline; implementation stays sequential to avoid shared-file conflicts. Deliver US1 first, then runtime/backend work, then full regression and convergence.
