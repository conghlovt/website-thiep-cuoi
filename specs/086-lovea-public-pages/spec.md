# Feature Specification: Lovea public pages and account UI

**Created**: 2026-12-03
**Status**: Implemented locally; see verification.md for test boundaries
**Input**: Remove Home navigation item; standalone About, Templates, Pricing, Support and login/register matching six supplied cream–wine references. User chose real email authentication; Google/Facebook explicitly unconnected.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Explore Lovea (P1)
Visitors navigate four distinct pages from desktop/mobile menu. Logo returns home. Active route is announced. Each direct URL reloads correctly.

### User Story 2 — Choose a wedding template (P1)
Visitors search/filter/sort and page through real wedding templates; preview opens the selected original slug and select enters existing draft editor. No results offers reset.

### User Story 3 — Understand plans and get help (P1)
Visitors compare current configured plans, search real support articles, open an article, and use keyboard FAQ. No fabricated offers, history, testimonials, support channels or payment processing.

### User Story 4 — Create an account or sign in (P1)
Visitors switch login/register, submit validated email form, see pending/error/success state. Successful response stores existing token and returns to My invitations. Disabled social buttons explain unavailable setup. No mock success.

### Edge Cases
Zero search results, reload with query filters, unknown query values, first/last page, missing image, reduced motion, offline auth, 401 credentials, duplicate email, double submit, keyboard focus, invalid form, expired session and narrow viewport.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Menu excludes Home item; logo returns home; dedicated About/Support routes replace menu anchors.
- **FR-002**: Six pages inherit reference materials, palette, serif hierarchy and image-led composition with real accessible controls.
- **FR-003**: Catalog exposes search/style/color/effect/sort/pagination with actual count and real IDs; source catalog remains unchanged.
- **FR-004**: Pricing uses shared plans/comparison source; no fake checkout or business tier.
- **FR-005**: Support searches existing guide content and links selected articles; no invented contact email/chat.
- **FR-006**: About explains product purpose without invented founding milestones or adoption statistics.
- **FR-007**: Login/register reuse current email auth; fields follow existing contract; pending/error and retry visible; passwords never persist in browser storage.
- **FR-008**: Google/Facebook disabled with clear explanation; no OAuth implementation in this feature.
- **FR-009**: Current session changes header account action; logout clears existing token and UI.
- **FR-010**: Native keyboard, 44px targets, mobile layout, reduced motion, per-page metadata and active route preserved.
- **FR-011**: Preserve home gallery, draft/editor/public invitation data and frontend-admin changes.

### Key Entities
Existing WeddingTemplate, PricingPlan, GuideArticle, FaqItem and AuthResponse; route filters and temporary form state are presentation-only.

## Success Criteria *(mandatory)*
### Measurable Outcomes
- **SC-001**: All six URLs render on desktop and mobile with no page overflow.
- **SC-002**: All four nav destinations and logo work using pointer/keyboard, including mobile close behavior.
- **SC-003**: Search/filter/pagination/select-preview and support search routes produce correct results.
- **SC-004**: Email validation, pending/error/retry/success and logout tested without claiming production credentials or social authentication.

## Assumptions
Frontend feature; no backend/OAuth provisioning or publication. Use existing clean wedding assets and shared source data. Prices in reference are illustrative; configured Free0/Basic199000/Premium299000 prevail.
