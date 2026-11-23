# Feature Specification ? CineLove source configuration runtime

Created 2026-11-16. Status implementation.

## User Scenarios & Testing

### US1 ? Recover all source configuration (P1)
Maintainers import the supplied original and supplemental archives and receive all 188 complete editable template structures with traceable provenance.
Acceptance scenarios
1. Importing decodes all 188 templates and compares each decoded node against supplemental editable JSON.
2. Repeating import produces identical output and preserves original archives.

### US2 ? Render complete invitations using shared behavior (P1)
Visitors and editors see source layout, text, photographs, hierarchy and motion.
Acceptance scenarios
1. Opening configuration selects the correct cover behavior including C63 and inline C42 envelopes.
2. Entrance and continuous motion use source values, respect reduced motion and preserve layout rotation.
3. Preview, editor and guest views receive the same baseline. Existing saved edits override it.
4. Validated clean images retain source crop geometry.

### US3 ? Check the complete catalog automatically (P1)
Maintainers can identify broken templates through reproducible reports covering all 188 templates.
Acceptance scenarios
1. Source IDs, hierarchy, text, geometry, media and animation settings match normalized data.
2. Browser checks open every template, exercise covers and scrolling, and report missing content or failed media.

### Edge Cases
Opening configuration may be null while inline envelopes exist. IDs contain hyphens. Nodes can be hidden, grouped, linked or have disabled motion. Text contains HTML and special characters. Fonts and transformed children can extend beyond stored boxes. Source assets can be missing or have existing documented fallbacks. Saved overrides remain authoritative.

## Requirements

- FR-001 Recover all 188 source graphs with all props, hierarchy and metadata and record archive/member hashes.
- FR-002 Compare decoded graphs against supplemental JSON and report discrepancies without silent loss.
- FR-003 Produce versioned per-template data and a compact index. Load only active template data in browsers.
- FR-004 Use one source-driven baseline renderer across existing preview, editor and guest entry points, reusing archived specialized component markup.
- FR-005 Apply source geometry, typography, image/crop properties, stacking order, hidden state and hierarchy before saved overrides.
- FR-006 Handle all observed opening types and inline envelopes with opening, replay and automatic scrolling.
- FR-007 Apply configured entrance/continuous motion, disabled states, timing and easing without clobbering layout transforms. Clean up sessions and honor reduced motion.
- FR-008 Reuse validated clean images and recover accessible remaining media. Record unavailable media and distinguish fallbacks from exact sources.
- FR-009 Provide deterministic source checks, catalog-wide browser checks and existing regression verification.

### Key Entities
SourceArchive, SourceTemplate, SourceNode, NormalizedTemplate, MediaReference, OpeningConfiguration, EntranceAnimation, ContinuousAnimation, ValidationResult.

## Success Criteria

- SC-001 All188 templates decode and match supplemental source with zero unexplained lost nodes or props.
- SC-002 All188 templates initialize, open and scroll in browser checks with source text and identity preserved.
- SC-003 Every enabled source motion retains its settings. Disabled motion remains disabled.
- SC-004 Full188-template data stays outside initial application payload and shared behavior uses template configuration.
- SC-005 Production build and existing footer, typography, editor and motion regressions pass. Source gaps are explicitly reported.

## Assumptions
Scope includes all 188 archived templates including 30 non-wedding templates. Existing HTML/CSS supplies component markup while recovered data controls baseline rendering and behavior. User-authorized clean images take precedence over watermarked URLs. Unavailable sources retain traceable recovery/fallback records.
