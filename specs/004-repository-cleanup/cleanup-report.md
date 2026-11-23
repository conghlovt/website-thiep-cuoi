# Workspace cleanup report

Date: 2026-11-14. Feature: [spec.md](spec.md), [plan.md](plan.md), [tasks.md](tasks.md).

## Result
The application remains in THIEP_CUOI_ONL with separate frontend/backend trees. Workspace, application, FE and BE README files plus docs/architecture.md explain review entrypoints for routing, editor/renderer, API modules and migrations.

30 filesystem operations: 12 moves and 18 deletions (including three empty directories). Deleted items total 245,109,281 bytes (233.75 MiB), excluding Maven output cleaned and regenerated during validation. See [operations.json](operations.json) for every source/destination, reason, size and file checksum.

## Organization
- Six original archives consolidated in reference-assets/archives. All original split parts preserved. Hashes checked against records made before moving.
- scratch moved to tools/investigation; unique pre-fix baseline and unreferenced reference CSS retained there.
- Word analysis report, agency guide and historical tasklist grouped under THIEP_CUOI_ONL/docs.
- New regression screenshot output moved to tests/artifacts. C42 evidence continues in feature003.
- Updated local paths in21 historical scripts: [path-updates.json](path-updates.json). These remain historical tools with environment-specific dependencies, not a supported build pipeline.

## Removed
- Duplicate app-root 1cinelove.me.zip, byte-identical by SHA-256 to the canonical original.
- Broken derived cinelove_combined.zip; complete original split set retained.
- Stray extracted BOOT-INF/application.yml and two obsolete source .bak files.
- Unreferenced Vite scaffold App.css, index.css, hero.png, react.svg and vite.svg.
- CreateInvitationPage redirect duplicated in the active router; unused SlidingDoorsOpeningOverlay.
- Isolated templateRegistry/templateDataMap module with no consumers, and its obsolete generation script.

## Workflows
Extraction uses the canonical ArchiveRoot. Animation extraction now resolves paths from the script location. start-all anchors its working directory and stops on Compose failure. Removed the obsolete Compose version attribute. Added ignore rules and scripts/verify-workspace.py to validate archive integrity, catalog paths and review boundaries.

Database files, uploads, public/legacy assets, agent configuration, historical spec/evidence and both independent tooling checkouts remain intact. Unintegrated auth/media/order FE clients are retained because they correspond to existing backend APIs. Spring auto-discovery means a missing direct Java import is not sufficient evidence for deletion.

## Acceptance
See [validation.md](validation.md) for actual commands and limits. Existing FE lint/chunk warnings remain. Backend compiles but has no automated tests. Cleanup does not claim every unreferenced asset is unused or replace application behavior review.
