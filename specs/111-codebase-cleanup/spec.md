# Feature Specification: Evidence-based codebase cleanup and optimization

**Created**: 2026-12-05
**Status**: Ready for planning
**Input**: “giúp tôi xóa toàn bộ các file không dùng đến và tối ưu lại lại toàn code giúp tôi và cả thư mục”

## User Scenarios & Testing

### User Story 1 - Remove proven unused code and dependencies (Priority: P1)
Developers review a smaller source tree and install only libraries used by the applications.
**Why**: Remove obsolete implementations after redesign while preserving active pages and API contracts.
**Independent Test**: AST reachability from real entrypoints, Graphify plus repository references, before/after builds and rendered regressions.
**Acceptance**: Files are deleted only after confirming no runtime/tooling consumers; dynamic JSON/template resources are kept. Unused npm dependencies are removed without upgrading retained packages. Deleted source has a recoverable audit archive outside application roots.

### User Story 2 - Remove reproducible temporary artifacts (Priority: P1)
The workspace does not retain abandoned browser profiles/cache and redundant generated files.
**Why**: Reclaim disk and reduce file indexing without losing user evidence or source material.
**Independent Test**: An explicit deletion manifest records resolved path, bytes and reason; protected roots and running browser profiles are excluded.
**Acceptance**: Clean only verified generated artifacts. Keep original archives, uploads, DB/volume, credentials, tooling checkouts, public reports and Spec Kit evidence. Preserve uncertain investigation/restore snapshots.

### User Story 3 - Optimize measured hot paths (Priority: P2)
Repeated template preparation/search avoids unnecessary work and memory remains bounded.
**Why**: Improve actual recurring work rather than claim speed from deletion alone.
**Independent Test**: Compare output identity and bounded cache invalidation behavior, benchmark before/after and run editor/demo regressions.
**Acceptance**: Same UI/content/public URLs and save/auth contracts; no speculative architecture rewrite, schema migration or data regeneration.

## Requirements
- FR-001: Audit FE web/admin, BE Spring entrypoints and workspace tools before deletion. Graph absence alone is insufficient; Spring discovery and dynamic resource loading are explicit retention cases.
- FR-002: Delete proven unreachable obsolete code/styles and unused direct dependencies; maintain retained locked dependency versions.
- FR-003: Delete only allowlisted reproducible temporary artifacts after validating absolute containment, reparse points and active process ownership. No blanket git clean/reset or recursive wildcard deletion.
- FR-004: Produce deletion manifest, byte counts and recoverable removed-source archive; do not copy/log secret contents.
- FR-005: Preserve business data, assets, reports, original archives, agent tooling, existing user changes outside proven unused files and FE/BE separation.
- FR-006: Optimize evidenced redundant computation with bounded memory and correct invalidation. Keep all original invitation animations and user interaction behavior.
- FR-007: Build/lint both FE, run backend tests, focused performance/behavior tests and browser desktop/mobile regression. Compare known baseline failures without suppressing checks.
- FR-008: Document retained/uncertain items, measurements, limits and local status; refresh Graphify.

## Key Entities
Application source graph; dynamic/tooling retention roots; cleanup candidate/approved manifest; recoverable deleted-source archive; bounded prepared-output cache.

## Success Criteria
- SC-001: Every deleted source/dependency has concrete unused evidence and zero unresolved import/build errors.
- SC-002: Actual removed file count/bytes are recorded, with protected paths excluded.
- SC-003: FE/admin build/lint, BE tests and key save/demo/identity/UI regressions pass; existing data-integrity issues remain visible.
- SC-004: Measured repeated hot-path work decreases with byte-identical output and bounded cache; no unsubstantiated global performance claim.

## Assumptions
No redesign, deletion of real user media/DB, dependency upgrades, publication or commit/push requested. Do not treat every historical QA/report file as unused. Scope covers the whole repository audit; uncertain resources stay documented rather than guessed away.
