# Implementation Plan: Batch 38 — 23 CineLove Templates Convergence

1. **Image Repairs (`repaired/` + `reviewed-batch38-assets.json` + `templateImagePolicy.json`)**:
   - Use subpixel alignment + localized watermark-only mask splicing from `long_thumbnail` donors for `feae69a1` (`CL-139`), `930b2966` (`CL-149`), `220dd505` (`CL-140`), and `17bb9b50` (`CL-151`).
   - Verify no other PhotoBox asset in the 23 templates carries residual `cinelove.me` watermarks via RapidOCR + visual check.
   - Register accepted repairs in `specs/038-batch38-23templates-convergence/reviewed-batch38-assets.json` and append to `templateImagePolicy.json`.
2. **Shared Runtime Convergence**:
   - `animationEngine.ts`: widen `atEnd` scroll tolerance (`-36px`) with document scroller fallback and `rawBoundary = bottom + 24` when `atEnd`.
   - `templateDomSync.ts`: match `/mau-den-trang/i` in `detectTemplateSlugFromDoc`.
   - `archivedTemplateRepairs.ts`: add shared `PluginQrBox` fallback dual-QR Gift Modal handler in `installArchivedInteractions`; sanitize remote `textures/` URLs and improve `thiep-cuoi-127` sliding-door seal & tap hint contrast in `applyC42Presentation`.
3. **Self-Contained Layout & Motion Corrections (`templateLayoutCorrections.ts`)**:
   - Extend `targets` and allow `slug === 'mau-den-trang'`.
   - Enable depth-ordered Motion Choreography for all 23 slugs.
   - Add reusable `calendarWeekdays` and `footerScrim` helpers and apply exact per-template geometry, calendar, countdown, form-trimming, z-index, and readability fixes across all 23 templates while preserving `data-cl-dirty` and `.toString()` standalone compatibility.
4. **Build, Re-import & Real-Browser Verification**:
   - Run `build-clean-image-manifest.py`, `import-cinelove-source.py`, `verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`.
   - Verify all 23 templates on production `vite preview` in real Chrome at `390×844` and `1280×800`, plus `/mau-thiep/cinelove` catalog hover, detail modal, 24 demo wishes, and demo form guard.
