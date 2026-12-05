# Marquee implementation — source findings and validation

## Actual root cause

`lovea-template-rails.css` contained three **section-wide** pause selectors:

```css
.lovea-template-wall:has(.lovea-wall-item:hover) .lovea-wall-track
.lovea-template-wall:has(.lovea-wall-row:focus-within) .lovea-wall-track
.lovea-template-wall:has([data-card-preview]:not([data-card-preview="idle"])) .lovea-wall-track
```

Any one hovered card, focused row or preview lease therefore paused **both** tracks. `useCardPreview.onPointerEnter` immediately requested the global preview lease. Boundary events from moving cards under a stationary pointer could request/release that lease and feed the section-wide CSS pause/resume. Native page scrolling changed hit targets too. These mechanisms were present; GSAP, a shared hover `isPaused`, wheel-controlled timelines and per-frame React position updates were not present in the rails. The existing `paused` React state controls only the explicit global pause button and remains appropriate for that purpose.

Mobile CSS additionally disabled animation and hid the pause button. Latest user requirements explicitly request retaining the dual moving rows on mobile, with separate native horizontal interaction.

## Final logic

- Keep the existing two independent CSS animation instances, directions and durations. Change keyframes to `translate3d`; never reset animation name/time/transform on hover, scroll or React renders.
- Remove ancestor hover/focus/preview pause. Each row pauses for its own active/returning preview, keyboard `:focus-visible`, or direct touch gesture. Global explicit pause and offscreen/hidden visibility remain shared environmental controls.
- `useWallInteraction` delegates input once per Home wall. Genuine pointer coordinate movement arms one400ms candidate timer; a timer validates the hit target, visibility and connection before requesting a preview. Merely entering a card is insufficient. A card leaving the pointer cancels its pending timer without arming its successor.
- Wheel/page scroll immediately cancel preview/timer and block new intent for200ms after the last scroll. Both horizontal animations keep their time/play state. Fresh movement is required after scrolling.
- Existing global preview coordinator enforces one active preview. The new Home-only `hoverIntent` option changes event policy, not rendering, strips, original invitations or catalog hover behavior.
- Touch uses native `overflow-x:auto`/`touch-action:auto`. Only the touched row pauses. Movement over8px becomes a gesture; vertical movement immediately releases the row, horizontal native scrolling/inertia pauses only its row until200ms idle. Pointercancel releases state and suppresses accidental clicks for500ms. No pointer capture or touchmove/wheel `preventDefault` blocks page scrolling. Only a click following an actual swipe/cancel is suppressed.
- Reduced motion keeps the existing static, manually scrollable single-copy rows. The explicit pause button remains available on normal-motion phones.
- Native horizontal scroll offsets are bounded to one group minus the row viewport width. At the CSS loop's furthest translation the duplicate still fills the viewport; long native swipes cannot reach the blank end of the transformed two-copy track. This input-only clamp never resets animation time and works with the reduced-motion single copy too.

## Changed files

- `frontend/src/features/marketing/LoveaCollections.tsx`
- `frontend/src/features/marketing/useWallInteraction.ts` (new)
- `frontend/src/components/common/ShowcaseVisual.tsx` (optional prop, default preserves catalog)
- `frontend/src/components/common/card-preview/useCardPreview.ts` (opt-in intent/cancel bridge)
- `frontend/src/styles/lovea-template-rails.css`
- `specs/094-public-motion-system/wall-intent.test.cjs`

## Validation performed by implementation agent

`npm.cmd exec tsc -- -b --pretty false`: passed.

`npm.cmd run lint`: passed, with seven existing unrelated editor/invitation warnings; no new warnings in changed files.

`node --test specs/094-public-motion-system/wall-intent.test.cjs`: six tests passed against the shipped hook's actual listeners and deterministic clock: stationary pointer boundaries,400ms/exit cancellation, wheel/cooldown/fresh movement and no row pause, own-row touch/vertical/cancel/accidental-click handling, horizontal settle/cleanup and far-end pan bounds.

Scoped `git diff --check`: passed (Git reports existing LF/CRLF normalization notices).

Browser render, native gestures, multi-loop continuity, cross-browser and DevTools frame/performance measurement are intentionally left to the parent QA pass. Unit tests and source inspection are not substitutes for those checks.
