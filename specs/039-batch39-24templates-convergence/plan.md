# Implementation Plan: Batch 39 — 24 CineLove Templates Convergence

1. **Image Repairs & Policy Registration**:
   - Repair `CL-131` (`136e48e0`), `CL-156` (`97068ebf` preserving RGBA alpha), and `CL-124` thumbnail (`09bc99ee`) into `public/legacy/cinelove/repaired/`.
   - Verify via `RapidOCR` + `read_file` visual diffs, register in `specs/039-batch39-24templates-convergence/reviewed-batch39-assets.json`, and append to `templateImagePolicy.json`.
2. **Shared Runtime**:
   - Update `detectTemplateSlugFromDoc` in `templateDomSync.ts` to recognize all non-wedding slugs alongside `thiep-cuoi-*` and `mau-den-trang`.
3. **Layout, Calendar, Countdown, Theme & Motion Corrections (`templateLayoutCorrections.ts`)**:
   - Add all 24 slugs to `targets` and `depthSlugs`.
   - Implement exact per-template fixes for all 24 targets (`CL-113`..`CL-188`), keeping changes self-contained and `.toString()` standalone compatible.
4. **Rebuild & Real Chrome Verification**:
   - Run `build-clean-image-manifest.py`, `import-cinelove-source.py`, `verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`.
   - Verify all 24 templates in Chrome (`390×844` & `1280×800`), standalone preview HTMLs, `/mau-thiep/cinelove` catalog thumbs + hover (`inViewVisibleRatio >= 0.85`), Detail Modal + 24 demo wishes + demo guard, and inspect all verification screenshots before cleanup.
