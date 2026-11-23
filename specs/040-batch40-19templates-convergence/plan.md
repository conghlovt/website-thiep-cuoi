# Implementation Plan: Batch 40 — 19 CineLove Templates Convergence

1. **Image Repairs & Policy Registration**:
   - Repair `CL-174` thumbnail (`56462d22`), `CL-177` thumbnail (`8bd2bcc5`), and the 5 `CL-175` showcase images (`87da1662`, `0567f5ae`, `bd68a481`, `a6a267d3`, `cc37bc00`) into `public/legacy/cinelove/repaired/`.
   - Verify via `RapidOCR` + `read_file` visual before/after sheet, register in `specs/040-batch40-19templates-convergence/reviewed-batch40-assets.json`, and append to `templateImagePolicy.json`.
2. **Layout, Calendar, Countdown, Theme & Motion Corrections (`templateLayoutCorrections.ts`)**:
   - Add all 19 slugs to `extraSlugs` and `depthSlugs`.
   - Implement self-contained `.toString()`-compatible layout, calendar weekday (`calendarWeekdays`), countdown, text-wrap, and brand cleanup rules for `CL-111` through `CL-184`.
3. **Rebuild & Real Chrome Verification**:
   - Run `build-clean-image-manifest.py`, `import-cinelove-source.py`, `verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`.
   - Verify all 19 templates in Chrome (`390×844` & `1280×800`), standalone preview HTMLs, `/mau-thiep/cinelove` catalog thumbs + hover (`inViewVisibleRatio >= 0.85`), Detail Modal + 24 demo wishes + demo guard, and visually inspect all verification screenshots before cleanup.
