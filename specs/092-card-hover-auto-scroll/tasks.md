# Tasks: Card Hover Auto-Scroll
## Phase 1: Setup
- [x] T001 Record spec, assumptions, constitution check, architecture and source evidence.
## Phase 2: Shared foundation
- [x] T002 Implement one-owner coordinator and meaningful timer/lease tests in frontend/src/components/common/card-preview/.
- [x] T003 Implement useCardPreview lifecycle/input hook with active-only visibility/outside/Escape cleanup.
## Phase 3: US1 - Real content and stable geometry
- [x] T004 Extend InteriorHoverPreview scaled read-only runtime, source readiness, forward/return scroll, media blocking and disposal.
- [x] T005 Integrate ShowcaseVisual and shared gradient information controls; preserve badge positions.
- [x] T006 Integrate TemplateCard; remove outer hover movement and conflicting image-position animation; preserve detail/demo/select callbacks.
## Phase 4: US2 - Touch and accessibility
- [x] T007 First-tap/keyboard preview toggle, explicit information/stop, manual step for reduced motion, labels and 44px focusable controls.
## Phase 5: US3 - Performance and isolation
- [x] T008 Pause home rails while a card is targeted, lazy mount only owner, cancel on route/offscreen/hidden, handle errors.
## Phase 6: Verification
- [x] T009 Browser checks all surfaces and all157 source templates, geometry/badges, switching, return, touch/tablet/keyboard, failure and reduced motion.
- [x] T010 Normal/reduced/return motion captures and screenshot review (native attempt, CDP fallback recorded); React quality review, build/lint/workspace gate.
- [x] T011 Converge against requirements; document evidence/limits, DESIGN.md and update Graphify.

Dependencies: T001 -> T002 -> T003/T004 -> T005/T006 -> T007/T008 -> T009/T010 -> T011. No concurrent mutation of shared components. Tests cover behavior and lifecycle rather than duplicating CSS implementation.

## Performance follow-up — 04/12/2026
- [x] P001 Measure the current hover latency (193ms mount, 1009ms ready, 1044ms first movement on local desktop).
- [x] P002 Capture real full invitation interiors as compressed, versioned 500px-wide segments; preserve canonical source files.
- [x] P003 Prepare nearby first segments, virtualize up to three image nodes, remove hover/switch dwell and avoid invitation runtime on existing catalog cards.
- [x] P004 Verify latency, continuity across image boundaries, full 157-template catalog, keyboard/touch/reduced-motion and original demo behavior; build/lint and visual review.
- [x] P005 Update current documentation, provenance and Graphify; retain the original live-runner evidence as historical.
