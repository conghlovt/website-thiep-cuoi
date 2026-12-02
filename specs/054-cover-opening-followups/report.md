# Cover opening followups — 2026-12-01

## Scope

- CL96 and CL77: diagnose the hitch after opening and correct the cause.
- CL52: replace the opening motion while preserving the printed floral design.
- CL84: remove the stationary white backing during opening.
- Verify the other nine replacement covers through the main local website.

## Cause and changes

CL96 and CL77 dispatched `cl:cover-open` after their cover faded. Both the
standalone listener and embedded animation engine could then replay the hero
from 15% opacity. The baseline browser trace recorded five `cl-opening-hero`
animations after opening for each template. Skip that extra hero replay when
these two replacement covers own the entry. Preserve scroll reveal behavior
and the other templates' animation sequences.

CL52 now turns two leaves containing the complete artwork and text together.
It no longer introduces a second artificial wax seal or independently moving
strips over the printed ribbon. The 980ms sequence overlaps its backdrop fade.
Temporary leaves are inert and hidden from accessibility APIs, and are removed
after opening. The invitation canvas is laid out before the fade.

CL84 clears the opening paper background/shadow and omits the stationary center
panel. The moving fold wings remain part of its existing opening animation.

All four use a 160ms opacity-only opening when reduced motion is requested.

## Verification

- Production build passed (`npm run build`). Existing large bundle warnings remain.
- Lint passed (`npm run lint`) with existing warnings in unrelated components.
- Chromium: four templates at 390x844 and 1280x844, normal and reduced motion.
  Opening, scrolling, absence of old opening overlays, and keyboard reopening
  checked. One concurrent-tab CL52 reduced-motion reopening sample failed;
  an isolated rerun passed. Evidence retained rather than overwritten.
- CL96/77 traces now record zero `cl-opening-hero` animations after opening.
- All 13 templates opened correctly through `/template/thiep-cuoi-N/preview`
  in the React website, including all nine unaffected templates:
  CL164, CL49, CL03, CL015, CL75, CL87, CL17, CL19 and CL60.
- Capture evidence: `tmp/cover-motion/before`, `review`, `replay-check` and
  `website-report.json`. Screenshot sequences include closed, early, middle,
  late and settled states. The Impeccable capture command could not reach rest
  on the incumbent looping cover, so CDP sampling was used instead. These are
  visual/behavior checks, not a physical mobile-device FPS benchmark.
- Evidence review requested a recapture because CL96 mobile had unloaded assets
  and the sampled frames missed the end of normal motion and the reduced fade.
  `tmp/cover-motion/recapture` now contains all 16 cases with decoded cover images,
  loaded fonts, a stable wait and Page.screencast frames through the transition.
  Reported sample times record the actual captured frame timestamps; filmstrips
  include closed and settled frames. All 16 cases opened and reopened correctly,
  and all recorded zero extra hero-replay animations. Reduced-motion completion
  events occurred 164–214ms after clicking in this instrumented browser run.
- Independent motion review: **ship**, scoped to the four requested templates,
  both viewports, normal and reduced motion. No required implementation fixes
  remained. CL84 retains its existing quiet interval before the destination;
  physical-device FPS and full accessibility auditing were outside this review.

## Publishing

The covers are integrated into the existing local website and production build.
No online deployment was performed: a destination URL/hosting target has not
been provided. An asynchronous clarification was requested during the work.
