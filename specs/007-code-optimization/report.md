# Code optimization report ? 2026-11-16

## Result
Optimized the main wedding invitation application's frontend, backend and source tooling. Original image publication policy,277 catalog records and188 template graphs remain intact. Independent tool checkouts, uploads, database and reference archives were preserved.

| Measurement | Before | After |
| --- | ---: | ---: |
| Main entry JavaScript | 1,762,096 bytes | 724,317 bytes |
| Entry reduction | ? | 58.89% |
| Deterministic gzip of entry | 334,032 bytes | 154,796 bytes |
| Catalog-specific image map | imported full1,078,392-byte registry | 11,007 bytes /44 exact URL overrides |
| Frontend lint warnings | 15 | 8 existing warnings |

This measures bundle bytes, not a claimed RAM or end-user latency reduction. Total application code remains available in lazy chunks. Production network evidence confirms only index and jsx-runtime scripts on the initial homepage; neither templateDomSync nor renderer/bridge/animation catalog is requested until a live demo. Opening the information modal also defers the live renderer.

## Changes and review paths
- frontend/src/app/router/AppRouter.tsx: lazy modal mounted only for a selected template; selection/playback key resets modal state.
- frontend/src/components/common/InvitationDemoModal.tsx: lazy live renderer, state initialized from mount props instead of an extra synchronization render; retained manual demo/video actions.
- frontend/src/services/{catalogData.ts,catalogImageUrls.json,catalogService.ts}: generated compact URL overrides, synchronous local filter with async compatibility, normalized search fields and in-place sorting of newly filtered arrays.
- frontend/src/pages/TemplatesPage.tsx: memoized local filtering and filter-key pagination reset, removed obsolete Promise/loading/error-state path. MyPagesPage initializes records lazily from storage.
- frontend/src/features/invitation/{templateDomSync.ts,CineLoveFeedPreview.tsx}: changed-percentage progress notifications, direct shared helper import and toast timer cleanup. Every reveal/scroll frame and final100 remain.
- frontend/src/features/cinelove-editor/CineLoveEditorPage.tsx: tab identity generation moved into lazy state initialization.
- backend template repository and invitation service: replace three findAll().stream().findFirst() calls with findFirstByOrderByCreatedAtAscIdAsc(). Existing direct identifiers and nullable/validation behavior are retained.
- backend MediaService: upload input stream uses try-with-resources. TemplateDataInitializer reuses one count query.
- scripts/build-clean-image-manifest.py and restore-original-image-manifest.py: index crop references by source key, generate compact catalog overrides, preserve deterministic original-image registries.

## Verification
- Production build passed; existing large-chunk warning remains for the entry and deferred registries.
- Lint exit0; no new warnings. Remaining8 warnings concern existing editor memo/effect patterns, event-handler Date lint, preview synchronization and one regex escape.
- DB-free Maven/JUnit/Mockito:12 tests passed,0 failures/errors. Covers UUID/slug/code/originalSlug/fallback/empty catalog/create/draft paths, upload stream close on success/failure and single startup count. Maven/JDK emitted existing native-access/Unsafe/agent warnings. No database or backend server was started; PostgreSQL query latency/load was not benchmarked.
- New development browser check:554 catalog-image URL results unchanged;270 filter/sort cases match reference and async compatibility; catalog global order remains277; pagination resets after filters change and return.
- New production browser check: initial homepage and information modal defer heavy renderer chunks; clicking live demo loads them and creates the iframe.
- CineLove general regression:188 templates/12271 animation keys, geometry, auto-scroll, replay, lifecycle, editor and guest fixture passed.
- C42 font/typography passed at360/390/430/768/1280. Footer Thank you and17 decoded gallery images passed at390/768/1280, with one final100 progress notification instead of repeated100 callbacks.
- C63 actual source-button opening, replay and inner scrolling passed.
- Image registry:4197 mappings checked,2486 exact CDN originals and2685 original-file hash checks; no active retouched template configuration references.
- Source configs:188 templates,12479 nodes,22 component types,253 active continuous nodes,6301 localized references; graph/source checks passed.
- Workspace:6 archives preserve checksums;277 catalog demos and both catalogs remain consistent.
- Manifest regeneration produces identical hashes for both image registries and the compact catalog map; see deterministic-manifests.json.

## Remaining limits and future work
Eight source images (nine URLs) were already unavailable before optimization. Original embedded watermarks and documented same-template source fallbacks remain as requested. Retouched alternatives are retained separately.

Further API pagination/summary responses, Unicode-blank wish filtering in SQL and atomic view counters/large editor JSON updates need separate compatibility and PostgreSQL measurements. They were audited and documented, not silently changed. Existing large source files can be split by feature in future changes when their contracts and regression coverage are established; no unrelated file rewrite or blind deletion was performed.

## Spec convergence
All7 functional requirements,4 success criteria and the three user stories were checked against implementation and evidence. Constitution checks skipped because it is an unfilled template. No actionable feature gaps remain; tasks.md is complete. This report does not claim that every possible optimization in the application has been exhausted.

Assistant-owned development/production preview servers stopped after verification; the test browser exited. Pre-existing user services were left running.
