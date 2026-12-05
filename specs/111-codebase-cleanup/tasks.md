# Tasks: Codebase cleanup

## Setup and foundation
- [x] T001 Audit import graph, backend consumers and storage; record spec/plan/research in specs/111-codebase-cleanup.
- [x] T002 Record build/HTML/lookup/render baselines, lock versions and deletion candidates with source archive.

## US1 — proven unused source/dependencies
Independent test: reachability and real consumers confirmed; builds/regressions pass.
- [x] T003 [US1] Remove exact 15 obsolete FE files, retaining tooling JSON and backend APIs.
- [x] T004 [US1] Prune four unused web dependencies; verify retained locked versions and actual install.

## US2 — generated storage cleanup
Independent test: manifest contains only contained, non-reparse, closed QA profiles/bytecode caches; protected roots untouched.
- [x] T005 [US2] Validate and delete inventoried generated cache directories with native PowerShell; record actual outcomes/bytes.
- [x] T006 [US2] Document retained resources and add repeatable audit commands/guide without introducing broad cleanup shortcuts.

## US3 — measured hot paths
Independent test: baseline output identity, bounded invalidation behavior and before/after timings.
- [x] T007 [US3] Add bounded prepared HTML cache in fe/web/tooling and integrate after all file security/media validation.
- [x] T008 [US3] Preindex static template aliases in services/templateIdentity.ts and remove eager filter allocation in autosave resolver.
- [x] T009 [US3] Add focused cache invalidation/equivalence/measurement checks in specs/111-codebase-cleanup; preserve output and lookup semantics.

## Integration and convergence
- [x] T010 Build/lint both FE; backend tests/package; save, identity, browser and rendered mobile/desktop comparison.
- [x] T011 Compare protected artifacts/integrity baseline, actual reclaimed bytes and retained dependency versions; document failures/limits.
- [x] T012 Update Graphify, verification.vi.md, convergence.vi.md and application docs.

Dependencies: T001 → T002 → T003/T004 and T005; T007/T008 after baselines; T009 → T010 → T011 → T012. Baseline/UI/storage reads and independent build checks may run in parallel; mutations remain sequential by file ownership.
