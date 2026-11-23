# Implementation Plan: Batch 34 — 24 CineLove Templates Convergence

## Architecture & Strategy
1. **Shared Runtime (`archivedTemplateRepairs.ts`) — Self-Contained `.toString()` Parity**:
   - Enforce muted/inline/looped autoplay for non-controlled background/particle `<video>` elements inside `installArchivedInteractions`.
   - Harden Google Maps `extractCandidates` / `inferMapAddress` against caption/time strings and emojis.
   - Add targeted per-template repairs in `applyC42Presentation` guarded by `!outer.hasAttribute('data-cl-dirty')`.
2. **Asset & Crop-SVG Hygiene**:
   - Normalize `sameDims: true` shifted `-crop-*.svg` `viewBox` attributes to `0 0 <iw> <ih>`.
   - Audit all Batch 34 raster photos via generated contact sheets, locally clean `df85daf03410f1ce6d5baa82.webp` and any other confirmed `cinelove.me` / scar defects without touching faces/hair, and rebuild paired `-crop-*.svg` wrappers.
3. **Production Build & Visual Verification (`verify-batch34.cjs`)**:
   - Run `oxlint`, `tsc -b`, `vite build`, then execute `verify-batch34.cjs` against `vite preview` (`1280×800` + `390×844` + catalog hover + modals + videos + maps + RSVP) and visually inspect screenshots via `read_file`.
   - Clean up temporary scratch folders (`b34_*`), confirm `Remaining QA processes: 0`, and finalize Spec Kit artifacts.
