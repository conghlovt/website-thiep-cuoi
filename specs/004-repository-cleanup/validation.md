# Validation results

Date: 2026-11-14.

| Check | Result |
|---|---|
| npm run build (frontend) | PASS: TypeScript and Vite production build; existing large-chunk warnings |
| npm run lint (frontend) | Exit0, 15 warnings in existing React/editor code, no lint errors |
| mvnw.cmd clean test (backend) | BUILD SUCCESS; fresh Java25 compilation of57 source files; no test sources/tests exist |
| docker compose config --quiet | PASS after removing obsolete version field |
| python scripts/verify-workspace.py | PASS: six original archives match pre-move hashes,277/277 demo paths, identical FE/BE catalogs, source backups absent, operation destinations exist |
| PowerShell extraction script AST | No parse errors; extraction itself intentionally not rerun because it can overwrite patched assets |
| Python maintained/historical script syntax | PASS via ast.parse; no application data modified |
| verify-cinelove-regressions.js | PASS:188 templates/12,271 animation nodes, geometry for38/42/61/81/100, auto-scroll, rotated text, replay, lifecycle, editor/modal, local guest fixture |
| verify-c42-typography.js | PASS at360/390/430/768/1280: font loading, caption bounds/occlusion, original rotation, separate controls and envelope states |

Browser tests ran sequentially against http://127.0.0.1:5173. The first regression attempt timed out during initial Vite dependency optimization; after the server finished warming, the complete suite passed. C42 results are saved in ../003-animation-typography-editor/evidence/c42/development-typography-results.json; the general regression screenshot is in THIEP_CUOI_ONL/tests/artifacts.

Production was built; production browser tests were not repeated for this cleanup because renderer behavior did not change. No live database integration tests were performed and backend has no automated tests. Historical scripts were path-adjusted and syntax-checked, not all executed. Independent tool projects and agent configuration were preserved rather than consolidated across installations.

## Requirement coverage
FR-001/005: README, docs/architecture and moved report/history.
FR-002/003/007: operations.json, archive manifest, cleanup-report and validator.
FR-004: no operations target persistent data, public/legacy, agent configuration or independent tool projects.
FR-006: build, fresh BE compile, Compose config and browser regressions pass; ignores added.
SC-001: all six originals hash-match pre-move records. SC-002: FE build and BE clean test lifecycle pass with stated test limits. SC-003:277 demo paths exist. SC-004: no source backup suffix files and all moves/deletes logged.
