# Feature Specification: C42 seven repairs
Created: 2026-11-17 | Input: Seven reported C42 issues and screenshots.

## User Scenarios & Testing
### US1 — Open and read (P1)
An ordinary C42 preview starts closed, opens on a real tap/click or keyboard action, and replay returns to the cover. Explicit video-demo autoplay still opens it. The invitation paragraph remains inside its photo background; date lettering is legible and a vertical timeline separator sits between icons and labels.
### US2 — Interact and view intact images (P1)
The map shows the configured address and a valid location link/embed. Native RSVP radio/select controls reflect the selected value. Damaged C42 retouches use checksum-preserved originals and crop geometry, including saved-image aliases.
### Edge Cases
Mobile/desktop scaling, font-load/resize, reduced motion, editor overrides, repeated initialization, ordinary preview vs explicit autoplay, network-blocked map provider and existing saved image URLs.

## Requirements
- FR-001: C42 ordinary preview requires touch/click/keyboard opening; explicit autoplay and replay remain compatible.
- FR-002: Fit the complete invitation paragraph within the source background without clipping text or covering adjacent sections.
- FR-003: Derive map URL from source address and keep a visible address/link when external map loading is unavailable; saved map overrides continue to apply afterward.
- FR-004: Use a readable burgundy serif treatment for2025/Dec and restore the vertical ceremony timeline line.
- FR-005: Restore damaged C42 imagery from exact originals with durable scoped registry overrides; do not rerun watermark removal.
- FR-006: Restore native RSVP radio checked appearance and attendee-count selection in prepared preview and shared runtime without duplicate handlers. This task does not claim backend RSVP delivery for a template demo.
- FR-007: Preserve other templates, source graph provenance, saved editor overrides and established captions/footer behavior.

## Success Criteria
Real browser opening/replay/explicit autoplay, paragraph bounds at390/768/1280, visible map address/correct query/link, timeline/style checks, native RSVP input/select state, C42 original hashes/crop mappings and existing C42/C63/general regressions pass. Build/lint have no new failures.

## Assumptions
Screenshots identify CineLove C42. Map and archived-form event fixes can be shared; layout/style adjustments are C42-scoped. Image originals preserve faces but retain embedded source watermarks. No image AI, source archive mutation, schema migration or new submission API is required.
