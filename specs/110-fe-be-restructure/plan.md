# Implementation Plan: FE / BE workspace restructure

## Summary
Relocate existing applications, preserve all runtime inputs, update operational paths and extract the Vite legacy adapter without changing its behavior.

## Technical Context
React 19 + TypeScript 7 + Vite 8 (web/admin), Spring Boot 4 + Java 27 + Maven, PostgreSQL 16 in Docker. Windows PowerShell host. Existing feature-sliced FE and domain-based BE stay intact. No new dependencies or workspaces/hoisted install.

## Constitution Check
- Domain boundaries preserved; no business module rewrites.
- Existing UI/accessibility and API state contracts preserved.
- Self-contained checks: build/lint both FE, backend tests, browser regressions, integrity baseline, file hashes.
- Simplicity: keep Compose at app root, independent lockfiles and dependencies; no duplicate tree/junction.
- Mechanical path amendment to constitution only, preserving principles (admin real port is already 5184).

## Project Structure
THIEP_CUOI_ONL/
  fe/web/       customer app, source/public/dependencies/output
  fe/admin/     independent admin app
  be/           API, migrations, uploads, build output
  scripts/      local application tools
  tests/        shared regression tests
  docs/         architecture and migration/review guide
  package.json  explicit convenience commands; no root install/workspace hoisting
  docker-compose.yml  unchanged database project/volume

## Phase 0: Research
Read actual launchers, package configs, Vite plugin, catalog/import/QA tools and integrity script. Record baseline build, integrity failures, file hashes and Compose identity. See research.md.

## Phase 1: Design
Preserve source ownership and relative source imports. Use actual directory moves (same volume) with absolute path containment checks. Keep generated dependencies/output with owner, ignored by Git. Only executable historical QA references are migrated; archived reports remain historical. See data-model.md, contracts/compatibility.md and quickstart.md.

## Execution & Verification
1. Inventory and hash sources/assets, never disclose credentials.
2. Validate source/destination containment and no preexisting destination; stop only owned dev processes if required.
3. Move old frontend → fe/web; frontend-admin → fe/admin; backend → be.
4. Update all active tooling/config paths and docs; fix historical cleanup checker via explicit legacy-path mapping.
5. Extract legacy plugin to fe/web/tooling/legacyTemplatesPlugin.ts with explicit project root.
6. Add explicit root commands for dev/build/lint/test; preserve old launcher filenames.
7. Build/lint/test, API and browser checks, hash inventory, inspect exact intentional content changes; compare before/after metrics.
8. Refresh Graphify and record convergence/limits.

## Rollback
Stop own dev services. Reverse the three moves using the mapping, revert only this feature's tooling/config edits from its change record. Do not reset working tree, re-extract templates, recreate DB or touch pgdata. Manifest records old relative identities, enabling exact data verification.

## Complexity Tracking
No extra production library, runtime layer or database migration. Existing historical integrity failures stay visible. Directory organization improves review/navigation, not browser rendering throughput by itself.
