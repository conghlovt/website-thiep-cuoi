# Feature Specification: FE / BE workspace restructure

**Feature Branch**: Keep current working tree; no new branch requested.
**Created**: 2026-12-05
**Status**: Ready for implementation
**Input**: “tái cấu trúc thư mục về chuẩn dạng fe vs be sao cho dễ review tối ưu hiệu suốt đồng thời code clean”

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Review by application (Priority: P1)
Developers find web, admin and API in separate roots without mixing data, dependencies and build outputs.
**Why this priority**: Primary request; preserve existing feature/domain boundaries.
**Independent Test**: Assert directory mapping and compare file hashes before/after migration.
**Acceptance Scenarios**:
1. Given three applications, when relocated, then customer FE is fe/web, admin FE is fe/admin, and API is be under the existing app root.
2. Given uncommitted user changes, when moved, then every file survives and only documented configuration/tooling files change contents.

### User Story 2 - Run and verify from one place (Priority: P1)
Developers run services and checks with explicit commands from app root.
**Why this priority**: Relocation must preserve operation, OAuth, uploads and QA.
**Independent Test**: Both FE builds/lint, backend tests, API/proxy and browser smoke.
**Acceptance Scenarios**:
1. Given the new tree, when launched, then web 5183, admin 5184, API 8093 and PostgreSQL 15433 remain unchanged.
2. Given existing Docker data, when resolving Compose configuration, then project identity and pgdata volume remain unchanged.
3. Given import/QA tools, when resolving paths, then they find the relocated roots without reimporting template assets.

### User Story 3 - Maintainable configuration (Priority: P2)
Reviewers can read a small Vite configuration with legacy middleware in a dedicated module.
**Why this priority**: Configuration currently mixes nearly 300 lines of static/HTML handling with server settings.
**Independent Test**: Verify prepared HTML/assets, security guards and production bundling; record measured duration.
**Acceptance Scenarios**:
1. Given extracted middleware, when rendering templates, then original content, effects and public URLs remain unchanged.
2. Given identical locked dependencies, when building after relocation, then no new dependency/runtime work is introduced. Report measurements without claiming directory names improve FPS.

### Edge Cases
- Windows long asset paths, running services, ignored credentials and uploads.
- Historical executable QA paths need migration; historical evidence remains unchanged.
- Existing FE/BE catalog mismatch and four missing historical paths must be recorded rather than overwritten.
- Partial migration must not overwrite an existing destination; provide file inventory and rollback instructions.

## Requirements *(mandatory)*
### Functional Requirements
- FR-001: Relocate applications to fe/web, fe/admin and be; no duplicate source tree or compatibility junction.
- FR-002: Preserve feature/domain boundaries, lockfiles, template content, auth/editor behavior and user changes.
- FR-003: Update launchers, ignore files, catalog/import/QA tooling, operational docs and active agent context.
- FR-004: Provide commands from app root with correct exit status, without installing new dependencies.
- FR-005: Preserve Compose location, ports, database volume, archives, uploads and credential lookup.
- FR-006: Hash source and runtime assets before/after, excluding generated dependencies/build; never print secret contents.
- FR-007: Extract Vite legacy middleware with existing guards and HTML output preserved.
- FR-008: Run both FE build/lint, Maven tests, key regressions/browser smoke and Graphify refresh.
- FR-009: Document new paths, review/rollback workflow, measurements, pre-existing issues and remaining verification limits.

### Key Entities
- Application root: customer FE, admin FE, API, each owning its source/dependencies/build outputs.
- Migration record: old/new mapping, file hashes and intentional content changes.
- Runtime data: templates/uploads/DB/OAuth credentials, preserved and excluded from commits.

## Success Criteria *(mandatory)*
### Measurable Outcomes
- SC-001: All three new roots exist, old source roots are gone, no snapshotted file is lost.
- SC-002: Both FE build/lint and backend unit tests pass; integrity failures do not exceed baseline.
- SC-003: Web, catalog, demo, auth/account and admin render; save and identity regressions pass.
- SC-004: README, commands and mappings agree; no new dependency, API or database-schema change.

## Assumptions
- Keep THIEP_CUOI_ONL app root to preserve Docker project/volume and workspace tooling.
- No UI redesign, dependency/toolchain upgrade, catalog regeneration or publication.
- No essential clarification remains; select structure from the three actual applications.
