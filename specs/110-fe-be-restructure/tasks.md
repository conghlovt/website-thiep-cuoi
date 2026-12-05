# Tasks: FE / BE workspace restructure

Input: spec.md, plan.md, research.md, data-model.md, contracts/compatibility.md.

## Phase 1: Setup
- [x] T001 Record Graphify/source evidence and integrity/build baseline in specs/110-fe-be-restructure/.
- [x] T002 Snapshot source/runtime files with migration-check.py; validate absolute move paths.

## Phase 2: User Story 1 — clear application roots
Independent test: new roots exist, old roots absent, no file lost.
- [x] T003 [US1] Relocate frontend → fe/web, frontend-admin → fe/admin, backend → be inside THIEP_CUOI_ONL.
- [x] T004 [US1] Adapt .gitignore/.dockerignore and historical path mapping in scripts/verify-workspace.py; preserve runtime data.

## Phase 3: User Story 2 — operate and review
Independent test: root commands resolve correctly; builds, tests and service smoke pass.
- [x] T005 [US2] Update THIEP_CUOI_ONL launchers and add explicit root package commands.
- [x] T006 [US2] Migrate active executable path references in app tests/scripts/docs QA, workspace scripts and historical spec QA runners.
- [x] T007 [P] [US2] Update root/app/FE/BE README, docs/architecture.md, agent/product/design context and mechanical constitution references.

## Phase 4: User Story 3 — clean Vite configuration
Independent test: dev/production static HTML and guards retain behavior.
- [x] T008 [US3] Extract fe/web/tooling/legacyTemplatesPlugin.ts; pass explicit project root from vite.config.ts.
- [x] T009 [US3] Verify FE/admin build/lint, Maven tests, plugin compatibility/security and duration comparison.

## Phase 5: Convergence
- [x] T010 Verify hash preservation and explain intentional content changes in migration-result.json.
- [x] T011 Run save/identity/browser smoke, API/proxy, Compose identity and integrity baseline comparison.
- [x] T012 Refresh Graphify, document verification.vi.md/convergence.vi.md and new-path review/rollback guide.

## Dependencies
T001 → T002 → T003 → T004/T005/T006/T007 → T008 → T009 → T010/T011 → T012.
Docs can be prepared independently after paths are fixed. FE/admin builds and backend tests can run independently; migration writes stay sequential.

## Implementation Strategy
Move without reformatting source, verify identity, update operational edges, extract one configuration concern, then integrate and verify. No commit/push/publication in this task.
