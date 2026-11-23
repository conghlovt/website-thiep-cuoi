# Implementation Plan: Batch 33 (24 CineLove Templates)

## Architecture & Touchpoints
- `THIEP_CUOI_ONL/frontend/src/features/invitation/sourceOpening.ts`: Add `hasFullscreenOpeningOverlay` and `dismissFullscreenOpeningImmediately` while preserving `setSourceOpening` for interactive click-to-open playback.
- `THIEP_CUOI_ONL/frontend/src/features/invitation/templateDomSync.ts`: Re-export opening helpers; extend `stripCineLoveTextNodes` to strip `zenlove.me` credits and hide emptied credit boxes.
- `THIEP_CUOI_ONL/frontend/src/components/common/TemplateCardLivePreview.tsx`: Dismiss fullscreen opening overlays immediately only in `mode === 'card'`.
- `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationEngine.ts`: Bypass fullscreen cover gating when `cardPreview` is true; tune non-card reveal threshold (`0.88`), IntersectionObserver (`rootMargin: '0px 0px -8% 0px'`, `threshold: 0.05`), and delay/duration compression.
- `THIEP_CUOI_ONL/frontend/src/features/invitation/archivedTemplateRepairs.ts`: Keep `installArchivedInteractions` and `applyC42Presentation` 100% self-contained (`.toString()` standalone HTML compatibility). Extend `scrubBrand` for `zenlove.me`, refine `hasConcreteLocality`/`inferMapAddress` for `thiep-cuoi-25` & `thiep-cuoi-13`, and add per-slug visual polish for `81, 33, 13, 32, 22, 75, 79, 26, 9, 74`.
- `THIEP_CUOI_ONL/frontend/public/legacy/cinelove/inpainted/`: Locally retouch confirmed watermarked photos in `CL-066` (and any found across the 24-template contact sheets) and rebuild matching `-crop-*.svg` assets.

## Verification Strategy
1. Static checks from `THIEP_CUOI_ONL/frontend`: `npx oxlint`, `npx tsc -b`, `npx vite build`.
2. Automated + Visual Chrome DevTools production harness (`specs/033-batch33-24templates-convergence/verify-batch33.cjs`) against `vite preview` covering:
   - Catalog hover across all 24 + `CL-042` & `CL-060`.
   - Modal opening cover + click-to-open for `CL-114`, `CL-069`, `CL-073`, `CL-042`.
   - Mobile `390×844` and Desktop `1280×800` DOM telemetry + RSVP interaction + Maps link checks + after-fix screenshots inspected via `read_file`.
3. Process & artifact cleanup to `Remaining QA processes: 0`.
