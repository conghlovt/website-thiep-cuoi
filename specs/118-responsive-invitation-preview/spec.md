# Feature Specification: Responsive Invitation Preview

**Feature Branch**: `118-responsive-invitation-preview` (feature identifier; no branch change requested)

**Created**: 2026-12-06

**Status**: Implemented and verified locally (see verification.md for browser/device testing limits)

**Input**: Redesign the editor preview toolbar and dialog to be beautiful, simple, and usable on mobile, tablet, and desktop. Give desktop invitation rendering a surround that matches each template rather than leaving the narrow invitation between unrelated dark gutters.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Use preview comfortably on every screen (Priority: P1)

As a couple editing an invitation, I can find preview controls and see the invitation on a phone, tablet, or computer without a crowded toolbar or clipped actions.

**Why this priority**: Preview lets users assess their edited invitation before sharing it.

**Independent Test**: Open a draft preview at phone portrait, phone landscape, tablet, and desktop sizes; reach the recipient, device, replay, demo, original-template, and close controls.

**Acceptance Scenarios**:

1. **Given** a draft preview on a narrow phone, **When** I use its controls, **Then** every action remains reachable, controls do not overlap, and the invitation retains usable visible space.
2. **Given** a tablet or desktop preview, **When** I select Di động, Tablet, or Máy tính, **Then** the selected device is clear and the same invitation session continues at the chosen width.
3. **Given** a long guest name, **When** I type into Khách xem thử, **Then** the field stays within the layout and the greeting updates without storing a real guest response.

---

### User Story 2 - View an invitation in its own palette (Priority: P2)

As a viewer on a wide screen, I see a surround that belongs to the invitation's template so the composition feels intentional.

**Why this priority**: The desktop surround occupies substantial space and should support the artwork.

**Independent Test**: Compare three templates with different light, warm, and dark palettes in editor preview, public invitation viewing, and the template feed preview.

**Acceptance Scenarios**:

1. **Given** a loaded template with usable cover/source colors, **When** I view it above 600px wide, **Then** its surround follows that palette without recoloring the invitation content.
2. **Given** a source without usable colors, **When** it renders, **Then** the surround uses reviewed template colors, catalog colors, or a restrained neutral fallback in that order.
3. **Given** an invitation viewport no wider than 600px, **When** I view the invitation, **Then** its existing mobile artwork and opening behavior remain intact.
4. **Given** a template feed preview, **When** its surround changes, **Then** the same palette supports the main stage and readable adjacent controls without changing the feed layout, selected source, or active invitation session.

---

### User Story 3 - Keep preview reliable and accessible (Priority: P1)

As an editor using touch or a keyboard, I can recover from a load failure, control demo playback, and return to editing without losing my place.

**Why this priority**: A visual redesign must preserve existing preview behavior and truthful states.

**Independent Test**: Use keyboard open/close, a controlled failed load and retry, and every existing demo control while switching device sizes.

**Acceptance Scenarios**:

1. **Given** an open preview, **When** I navigate by keyboard or press Escape, including from the invitation, **Then** focus is visible, stays in the active dialog, and returns to the opener after closing.
2. **Given** a slow or failed load, **When** its deadline is reached, **Then** preview shows the existing truthful slow/error state and a reachable retry action.
3. **Given** a running invitation or demo, **When** I resize or change device, **Then** it does not restart; explicit replay and retry retain their existing restart behavior.
4. **Given** an enabled video demo, **When** I use play/pause, replay, sound, or speed, **Then** every existing control remains available and reports its state.

### Edge Cases

- A 320px phone, short landscape viewport, safe-area inset, or 200% browser zoom must retain access to essential controls.
- Long guest names or control labels must not overlap or cause horizontal page overflow.
- Transparent, image-only, unavailable, or unrecognized template colors require a deterministic fallback; missing source content must still show an error.
- Closing while loading or playing must clean up the session; reopening follows the existing lifecycle.
- A closed envelope must remain closed unless an existing explicit opening/demo/replay action opens it.
- Changing between light and dark templates must not retain the previous surround.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Preview MUST use Lovea's existing restrained paper, wine, and Inter control styling and prioritize the invitation.
- **FR-002**: The dialog MUST adapt to phone, tablet, desktop, short landscape, zoom, and safe areas without hiding essential actions or causing page-level horizontal scrolling.
- **FR-003**: Preview controls MUST have at least 44px touch targets, visible keyboard focus, accessible names, and exposed selected/pressed states where applicable.
- **FR-004**: The selector MUST preserve 390px mobile, 768px tablet, and 1200px desktop viewing widths; device/resize changes MUST preserve the active invitation session and scroll/playback state.
- **FR-005**: Preview MUST retain Khách xem thử, all device choices, Chạy lại từ đầu, video-demo enable/disable, Xem mẫu gốc, and Đóng. A long recipient name MUST fit the layout.
- **FR-006**: Video demo MUST retain reachable play/pause, replay, mute/unmute, speed, progress/status, and exit controls at supported viewport sizes. Its inline transport MUST remain available while paused; playback starts only from a user action.
- **FR-007**: Loading, slow-load, error, retry, guest demonstration, and original-template behavior MUST remain truthful and unchanged in purpose. Preview MUST NOT submit real guest responses.
- **FR-008**: Preview MUST preserve focus containment, Escape handling from the invitation, and focus return. Decorative motion MUST NOT interfere with interaction or reduced-motion preferences.
- **FR-009**: Above 600px invitation width, editor preview, public viewing, and template feed preview MUST derive the surround from usable loaded cover/source colors, then reviewed template colors, catalog colors, and a neutral fallback. Adjacent feed controls MUST remain readable on the resulting colors.
- **FR-010**: The surround MUST preserve invitation content, photos, fonts, layout, opening state, animation, and mobile presentation.
- **FR-011**: Surround selection MUST use already available information and colors without additional asset requests, background photos, continuous observation, or animation work.
- **FR-012**: The change MUST preserve saved drafts, published identity/content, existing routes, and unrelated work. Authentication, business persistence, publication, and deployment are outside scope.

### Key Entities *(include if feature involves data)*

- **Preview session**: Current draft, device, demonstration recipient, loading state, and optional demo playback; temporary state with the existing lifecycle.
- **Invitation surround**: Colors associated with one template and deterministic fallback; presentation information that does not modify saved content.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At 320px and 390px portrait, 844×390 landscape, 768px tablet, and 1440px desktop, 100% of essential preview actions remain reachable without horizontal page overflow or overlapping controls.
- **SC-002**: Switching through all device choices and resizing produces zero unintended restarts; explicit replay and retry continue to work.
- **SC-003**: All existing preview/demo actions pass interaction checks, including long guest name, error/retry, focus, Escape, and focus return.
- **SC-004**: Three templates with distinct palettes show appropriate wide editor/public/feed surrounds while preserving artwork, active sessions, and readable adjacent controls.
- **SC-005**: Verification shows zero additional surround asset requests and zero writes to invitation, account, guest-response, or publication data.

## Assumptions

- This is a focused preview/surround refinement, not a new editor or template-artwork redesign.
- Current template identity, guest sandbox, load deadlines, and playback lifecycle remain authoritative.
- Source colors take precedence over a global brand-colored or dark backdrop; reviewed/catalog/neutral colors cover missing source colors.
- Local browser fixtures can validate public snapshots without modifying real data; viewport emulation does not certify physical devices.
- Preserve existing feature 116/117 work. No commit, publication, or deployment is included.
