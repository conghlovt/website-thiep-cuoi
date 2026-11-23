# Feature Specification: Application code optimization

**Created**: 2026-11-16
**Status**: Ready for implementation
**Input**: "tối lại toàn bộ code giúp tôi"

## User Scenarios & Testing

### User Story 1 — Load only needed code (Priority: P1)
Visitors browse the homepage and catalog without downloading the template renderer or image replacement library before opening a preview.
**Independent Test**: Production browser network and before/after bundle measurements.
**Acceptance Scenarios**:
1. Homepage and catalog keep all277 templates and thumbnails; preview code loads when requested.
2. Opening, closing, replaying, editing and sharing a template preserve current behavior and original images.

### User Story 2 — Reduce repeated runtime work (Priority: P2)
Catalog filtering and animation playback avoid redundant state changes and expensive repeated work while retaining search, ordering, progress and footer visibility.
**Independent Test**: Filter/sort parity and existing template browser regressions.

### User Story 3 — Efficient backend and tooling (Priority: P2)
Default-template lookup fetches one deterministic template, upload resources close reliably and source manifest generation avoids repeated full scans.
**Independent Test**: Backend unit tests without a database; deterministic manifest and workspace checks.

### Edge Cases
Empty catalog, explicit UUID/slug/code lookup, empty filter results, rapid preview switches, replay/unmount, old saved image URLs and failed upload streams retain correct behavior. Missing original images remain reported rather than synthesized.

## Requirements
### Functional Requirements
- **FR-001**: Audit the main FE, BE and source tooling; record measured bottlenecks and deferred contract-changing findings.
- **FR-002**: Defer preview-only JavaScript and keep catalog images, all routes and277 entries unchanged.
- **FR-003**: Reduce redundant catalog filtering/render work without changing filter or ordering semantics.
- **FR-004**: Backend fallback retrieves at most one template with creation-time then UUID ordering; upload streams close on success and failure; startup uses one count query.
- **FR-005**: Keep the original-image publication policy, crops and188 source graphs intact.
- **FR-006**: Remove unused code only with reference evidence; preserve archives, database, uploads and independent tool checkouts.
- **FR-007**: Verify relevant FE/BE behavior, record limits and stop assistant-owned test processes.

### Key Entities
WeddingTemplate, template image override and invitation keep existing public schemas.

## Success Criteria
- **SC-001**: Homepage initial JavaScript is at least50% smaller than the current1762096-byte entry bundle, excluding separately requested lazy routes.
- **SC-002**: All277 catalog records,188 template graphs, original-image checks and applicable preview regressions pass.
- **SC-003**: Backend default lookup never calls findAll; upload-stream lifecycle and startup count checks pass without DB.
- **SC-004**: Production build and lint pass with no new warnings; before/after evidence and review instructions are recorded.

## Assumptions
Scope is THIEP_CUOI_ONL FE/BE and supporting source scripts. Independent spec-kit and agency-agents-app checkouts are external tools. No API pagination, database migration, dependency upgrade or image retouching is required. Constitution remains an unfilled template. Existing functionality is the regression baseline. These defaults resolve scope without a blocking clarification.
