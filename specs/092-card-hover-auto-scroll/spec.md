# Feature Specification: Wedding Card Hover Auto-Scroll

**Feature Branch**: existing work branch (no branch switch requested)
**Created**: 2026-12-04
**Status**: Ready for implementation
**Input**: User asks for real invitation content scrolling inside fixed cards across every wedding catalog, gradient information action, fixed badges, one active lazy preview, smooth return, touch/tablet, reduced motion, unchanged original invitations.

## User Scenarios & Testing

### User Story 1 - Browse real content (Priority: P1)
As a visitor I hover a wedding card and see its actual images, text, calendar, album and other sections scroll inside its existing frame.
**Independent Test**: On /mau-thiep, hover one card and confirm its source document identity, visible interior and increasing scroll position, while card and badges do not move.
**Acceptance Scenarios**:
1. Given an idle list, when the pointer settles on one card, then only that card loads a preview and begins at the top after readiness.
2. Given a scrolling card, when the pointer leaves, then scrolling stops, returns smoothly and the original poster remains visible without white flash.
3. Given card A active, when B is targeted, then A releases its preview before B loads, and at most one live card preview exists.
4. The gradient and Xem thong tin mau action open the existing information/detail flow; original demo opening remains user controlled.

### User Story 2 - Touch and keyboard (Priority: P1)
As a phone/tablet or keyboard visitor I can start/stop a preview without an accidental navigation.
**Independent Test**: First tap or Enter/Space starts preview; explicit information action navigates; second tap, Escape, blur or tapping outside stops it.
**Acceptance Scenarios**:
1. Touch scroll/swipe does not arm a card; tap does. Other cards remain static.
2. All actions have Vietnamese accessible names, visible focus and targets at least 44px.
3. With reduced motion, real content is static and an explicit scroll action permits stepping through it without automatic travel.

### User Story 3 - Performance and isolation (Priority: P1)
As a visitor browsing many templates I can filter, paginate, scroll or switch tabs without accumulating previews or background animations.
**Independent Test**: Idle lists have no live card iframe; rapid switching creates at most one; offscreen, hidden tab and route unmount release resources.
**Acceptance Scenarios**:
1. No preview loads before deliberate interaction and a short dwell; rapid fly-by cancels work.
2. Preview load failure leaves a readable poster and working information action.
3. Home moving rails pause during card interaction so the target remains stable.
4. Source invitation data, HTML, cover behavior, content and original animation are unchanged outside disposable previews.

### Edge Cases
Rapid enter/leave/re-enter; touch followed by mouse; duplicated home rails; slow or failed resources; viewport resize; very long/short invitation; filters removing the active card; end of content; live reduced-motion changes; hidden tabs; interrupted return animation.

## Requirements
FR-01: Support every wedding card in /, /mau-thiep and collection routes through a shared preview lifecycle.
FR-02: Render the corresponding real invitation interior. Performance follow-up (04/12): use full rendered-document image segments for instant card scrolling; retain live original documents in demo/detail. Captures include all story content, not only a hero image.
FR-03: Keep outer card and badges fixed; animate only content inside its clipped media window.
FR-04: Show a gradient and explicit Xem thong tin mau action, preserving existing demo/select actions.
FR-05: On leave stop forward motion immediately; restore the starting state in a short transition.
FR-06: At most one live preview across the list; no background loops for other cards.
FR-07: Prepare the first compressed image segment near the viewport before hover. Load remaining segments on demand, retain at most 16 decoded images globally and three DOM segments in the active preview; release its RAF/observers/listeners on stop/unmount. New uncaptured templates may use the lazy live-document fallback.
FR-08: Touch/tablet, keyboard, Escape and outside tap controls; no navigation on initial touch preview activation.
FR-09: Reduced motion has no automatic scroll and offers manual content stepping.
FR-10: Fail gracefully, mute audio/video and prevent preview submission/navigation.
FR-11: Do not change canonical template assets, metadata or full demo/detail behavior.

## Success Criteria
SC-01: Browser evidence on all three surfaces shows correct template content and forward scroll.
SC-02: Card/badge rectangle deltas <= 1px during activation, travel and return.
SC-03: Maximum live card preview count is one; idle and cleanup count zero.
SC-04: Mobile/tablet first tap stays on the list; information action reaches existing details.
SC-05: Reduced-motion scroll position remains stable until an explicit step.
SC-06: Build/lint and meaningful lifecycle/integration checks pass; existing unrelated gate failures are identified.

## Assumptions & Clarifications
The brief is sufficient; no essential clarification is missing. Information action uses each existing detail callback/route. The performance follow-up prioritizes pre-prepared, immediate motion over loading a live browsing document on every hover. Read-only card captures are generated from the actual local source; opening UI is omitted only in the capture copy. Live video/countdown/interactive effects remain in demo/detail. Mouse click retains existing detail behavior; touch/keyboard use explicit start/stop and information controls. No new dependencies or backend changes.

SC-07: Prepared visible cards start moving within 100ms of pointerenter on the measured local desktop configuration; report cold-network limitations separately. Switching cards must not wait for the previous 180ms exit.
