# Implementation Plan: Repository cleanup
**Feature**: `004-repository-cleanup` | **Date**: 2026-11-14 | **Spec**: [spec.md](spec.md)

## Summary
Keep the existing frontend/backend split in THIEP_CUOI_ONL. Move original archives to reference-assets/archives, documentation to application docs, historical scratch material to tools/investigation, and remove verified duplicates/obsolete artifacts. Use a guarded PowerShell operation manifest, update path consumers, then validate FE/BE and catalog integrity.

## Technical Context
**Language/Version**: TypeScript/React/Vite; Java 25/Spring Boot/Maven; PowerShell 5.1+; Python 3.11.
**Primary Dependencies**: Existing lockfiles and pom.xml unchanged.
**Storage**: PostgreSQL data_pg5433, Docker named pgdata, backend/uploads, static legacy template assets preserved.
**Testing**: FE build/lint, Maven tests, existing Chrome regression scripts, path and checksum checks.
**Target Platform**: Windows development workspace; existing app deployment behavior retained.
**Project Type**: Full-stack web application and supporting tools.
**Performance Goals**: Reduce redundant disk contents and review noise without runtime changes.
**Constraints**: Never delete dynamically loaded template assets based only on static imports; validate absolute workspace bounds before every removal/move; no junction traversal.
**Scale/Scope**: 277 templates, two source archive families, one main app plus two independent tooling projects.

## Constitution Check
The constitution contains placeholders only; skip invented governance gates. User AGENTS workflow followed with spec, documented assumptions, plan, tasks, implementation and convergence.

## Project Structure
```text
Website/
  THIEP_CUOI_ONL/
    frontend/src/{app,pages,features,components,hooks,services,styles,types}
    backend/src/main/{java/vn/thiepcuoi,resources/db/migration}
    docs/
    scripts/
    tests/layout-qa/
    docker-compose.yml
    start-*.bat
  reference-assets/archives/
  tools/investigation/
  scripts/
  specs/004-repository-cleanup/
  spec-kit/                  # installed independent tooling
  agency-agents-app/         # independent project
```
**Structure Decision**: Existing feature-oriented FE and modular BE are already appropriate. Avoid mass renames that create review noise; clarify ownership and remove proven dead material.

## Phases
1. Inventory and checksum evidence; read-only research agent audits dead code/path consumers.
2. Consolidate archives, reports and historical material using explicit bounded operations.
3. Update tools, documentation, ignore rules and launch working directory.
4. Run builds/regressions, verify 277 demo URLs and archive checksums, publish manifest.

## Complexity Tracking
No new packages, runtime abstraction or dependency added. Independent tools remain in their original locations because their installations may depend on them.
