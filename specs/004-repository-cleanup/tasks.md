# Tasks: Repository cleanup

Input: spec.md, plan.md, research.md, data-model.md, quickstart.md.

## Phase 1: Setup
- [x] T001 Inventory the workspace, references and archive hashes in research.md.
- [x] T002 Review frontend import graph and backend discovery rules before selecting deletions.

## Phase 2: Foundational
- [x] T003 Record bounded move/delete operations and actual results in operations.json.

## Phase 3: US1 - Review structure
Independent test: follow README links to routing, renderer, API modules and migrations.
- [x] T004 [US1] Consolidate reports into THIEP_CUOI_ONL/docs and historical scratch material into tools/investigation.
- [x] T005 [US1] Write workspace/app/FE/BE README files and THIEP_CUOI_ONL/docs/architecture.md.

## Phase 4: US2 - Verified cleanup
Independent test: verify archive checksums, catalog paths and no source backups.
- [x] T006 [US2] Consolidate original ZIP/split archives into reference-assets/archives and record manifest.json.
- [x] T007 [US2] Remove byte-identical archive, broken derived archive, extracted BOOT-INF, unused scaffolding/modules and obsolete source backups.
- [x] T008 [US2] Add ignore rules and scripts/verify-workspace.py for maintained review boundaries.

## Phase 5: US3 - Workflows
Independent test: run builds and existing browser regression suites using documented entrypoints.
- [x] T009 [US3] Update extraction paths, make animation extraction location-relative and fix start-all.bat working directory.
- [x] T010 [US3] Route regression screenshot output into tests/artifacts and document maintained/diagnostic test scripts.
- [x] T011 [US3] Run frontend build/lint, backend tests, catalog checks and existing browser regressions; record validation.md.

## Phase 6: Review
- [x] T012 Check all FR/SC against implementation and publish cleanup-report.md with remaining limitations.

## Dependencies and execution
T001-T002 precede T003; archive/path changes must be sequential. Documentation can run independently of script updates after paths are chosen. US1 then US2 then US3 provides incremental reviewable results. Execute browser tests sequentially because they share Chrome CDP port9333. No new business behavior or dependencies.
