# Feature Specification: Separate template collections
Created: 2026-11-17 | Status: Ready
Input: "tách riêng làm2 bộ thiệp: CineLove và Chung Đôi"

## User Scenarios & Testing
### US1 — Choose a collection (P1)
Visitors open /mau-thiep and choose CineLove or Chung Đôi. Each collection has its own bookmarkable page and accurate count.
Acceptance: CineLove contains exactly188 templates; Chung Đôi contains89. No template appears in the other collection.
### US2 — Browse and edit within the collection (P1)
Search, style, event, tier, sorting, pagination and resetting filters retain the selected source. Existing preview/editor/share identities remain valid.
Acceptance: Switching collections, browser Back/Forward, direct links and refresh retain correct source; reset never mixes sources.
### Edge Cases
Unknown collection slug redirects to the collection chooser. Empty searches remain within the collection. Existing style query links remain supported. Catalog internal unified lookup stays compatible with saved invitations.

## Requirements
- FR-001: Publish separate typed source collections using each template's source, not its displayed number.
- FR-002: The catalog entry page shows two collection choices, not an interleaved grid.
- FR-003: Provide /mau-thiep/cinelove and /mau-thiep/chungdoi; preserve filtering and source scope across reset/navigation.
- FR-004: Preserve all277 IDs, image URLs, archives and existing preview/editor/share routes; existing image publication policy stays unchanged.
- FR-005: Editor template switching lists the complete current source collection, including Chung Đôi; switching is not limited to40 CineLove choices.
### Key Entities
Collection: source, slug, display name, template list/count. Template schemas remain unchanged.

## Success Criteria
- SC-001: Disjoint collections of188 and89 templates cover all277 unique IDs.
- SC-002: Browser checks verify chooser, direct navigation, filter reset, switching and history.
- SC-003: Build/lint and existing image/source invariants pass.

## Assumptions
Separate collections means the catalog UI and source-specific datasets inside the existing application. Shared renderer and lookup index remain reusable. No second application, DB migration, source asset move or renumbering is needed. Constitution is an unfilled template. No unresolved clarification is blocking.
