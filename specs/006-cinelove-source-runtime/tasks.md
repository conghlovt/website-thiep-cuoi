# Tasks ? CineLove source runtime

## Setup and foundations
- [x] T001 Inspect source archives and current runtime, establish spec/design and clarify source precedence in specs/006-cinelove-source-runtime/.
- [x] T002 [US1] Implement deterministic original decoder and supplemental comparison in scripts/import-cinelove-source.py.
- [x] T003 [US1] Generate versioned per-template graphs, compact index and source/media audit under frontend/public/legacy/cinelove/config/.

## Shared rendering
- [x] T004 [US2] Inject per-template source data through legacyTemplatePreparation.ts and vite.config.ts.
- [x] T005 [US2] Apply canonical baseline once before saved edits in sourceTemplateRuntime.ts and editor/preview entry points.
- [x] T006 [US2] Drive entrance/continuous motion from source settings in animationEngine.ts and sourceTemplateRuntime.ts.
- [x] T007 [US2] Unify configured cover opening/replay across templateDomSync.ts and cineLoveCanvasBridge.ts.
- [x] T008 [US2] Resolve remaining source media with local clean/original assets and document unavailable assets.

## Verification
- [x] T009 [US3] Verify all 188 graphs, retained props, normalized delivery and deterministic import in tests/layout-qa/verify-source-configs.mjs.
- [x] T010 [US3] Exercise all 188 template covers/content/motion/scrolling and saved overrides in tests/layout-qa/verify-source-catalog.cjs.
- [x] T011 Run production build, existing footer/typography/editor/motion regressions, review evidence and record convergence.

Dependencies ? T001 -> T002 -> T003 -> T004 -> T005 -> T006/T007/T008 -> T009/T010 -> T011. Media inventory can be audited independently after T003. Run browser suites sequentially. Deliver source import first, then shared runtime, then full verification.
