# Feature Specification: Repository cleanup and FE/BE review structure

**Feature**: `004-repository-cleanup` | **Created**: 2026-11-14 | **Status**: Ready
**Input**: Organize the entire workspace, delete verified unused items, make frontend/backend easy to review.

## User Scenarios & Testing
### User Story 1 - Find and review application code (Priority: P1)
A developer can identify the frontend, backend, shared operational scripts and tests from one entry document.
**Independent Test**: Follow the workspace README to locate routing, invitation rendering, API modules and database migrations.
**Acceptance Scenarios**:
1. Given the workspace, when opening its README, then the application root and FE/BE responsibilities are explicit.
2. Given source review, when browsing source folders, then backup files and source archives do not obscure application code.

### User Story 2 - Remove redundant files safely (Priority: P1)
A maintainer can see which files were deleted and the evidence supporting deletion.
**Independent Test**: Review a path-level change manifest and confirm preserved source archives match recorded checksums.
**Acceptance Scenarios**:
1. Given two byte-identical archives, when cleaning, then one canonical archive remains.
2. Given generated output or unused scaffold assets, when removing them, then FE/BE builds and catalog paths remain valid.

### User Story 3 - Keep development workflows usable (Priority: P2)
A developer can run documented commands after directory changes.
**Independent Test**: Build FE, run BE tests, check archive paths and regression output directories.
**Acceptance Scenarios**:
1. Given startup from an arbitrary working directory, when invoking start-all, then Compose uses the app directory.
2. Given moved archives and investigation files, when running maintained tools, then their paths resolve from the script location.

### Edge Cases
- Legacy template images/fonts are referenced dynamically and cannot be judged unused from static imports.
- Database files, uploads, independent projects, agent configuration and historical spec evidence may be valuable despite no app import.
- Junctions must not be traversed during deletion or workspace size accounting.
- Existing lint/test failures must be distinguished from cleanup regressions.

## Requirements
### Functional Requirements
- **FR-001**: Document one application entry point with explicit frontend/backend ownership and review routes.
- **FR-002**: Consolidate original archives in one reference area and update maintained extraction tools.
- **FR-003**: Remove byte-identical duplicates, unused scaffolding and obsolete generated artifacts with a recorded reason per path.
- **FR-004**: Keep database contents, uploaded media, template runtime assets, agent configurations and independent projects intact.
- **FR-005**: Group project reports and historical investigation material outside application source.
- **FR-006**: Keep startup, build and regression workflows functional; prevent ignored outputs from cluttering future reviews.
- **FR-007**: Provide a manifest and validation report for every structural change.

## Success Criteria
### Measurable Outcomes
- **SC-001**: All moved source archives retain SHA-256 hashes and exactly one canonical copy of each original remains.
- **SC-002**: Frontend build and backend test commands complete, or any environmental blocker is explicitly recorded.
- **SC-003**: All 277 template demo paths still resolve to files after cleanup.
- **SC-004**: No backup suffix files remain in maintained application source; all structural changes appear in the manifest.

## Assumptions
Retain THIEP_CUOI_ONL as application root to preserve established launch paths. Preserve independent spec-kit and agency-agents-app installations. Cleanup concerns file organization and proven dead code, not redesigning business logic. The existing constitution is an unratified placeholder; no new governance is inferred. No clarification is needed for routine directory choices.
