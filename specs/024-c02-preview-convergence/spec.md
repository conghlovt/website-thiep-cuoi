# Feature Specification: C02 Preview Convergence & Clean Photo Repair (024)

**Feature Branch**: `024-c02-preview-convergence`
**Created**: 2026-11-18
**Status**: In Progress

## Overview
Verify and finalize wedding invitation template `C02` (`thiep-cuoi-2` / `cl-thiep-cuoi-2` / `CL-002`, "Thiệp cưới đồng cỏ Fall in love") alongside shared preview/modal/video-demo runtime rules per requirements A–D.

## Key Audit Findings for C02 (`thiep-cuoi-2`)
1. **3 Watermark-Scarred Photos**:
   - `5d65d861-da0a-460d-906f-01d503d821eb.jpeg` (`ecfe2ea7...`): residual diagonal watermark trace across the pale blue sky (`b1`, cover `VOkwY8CwrX`).
   - `bce43835-1a2e-4d3c-a1b4-5d2830c9a25c.jpeg` (`6f285b19...`): dark grey scribble scar on white satin wedding dress (`b3`, `5pGoBBGGjT`).
   - `3e9b5d30-32ba-4034-9952-6ec02489ad24.jpeg` (`c8d32820...`): grey smudge on white satin dress (`b3`, `nAP5ma0rnb`).
   - Fix locally within the watermark boxes (`outsideRegionExact: true`) and register in `specs/024-c02-preview-convergence/reviewed-c02-assets.json` + `templateImagePolicy.json`.
2. **Visible `"Trung tâm tiệc cưới Cinelove"` Venue Text (`vqZ6IVuMYl`)**:
   - Scrub visible `.text-box-component [contenteditable]` placeholder `Cinelove` venue text in shared `installArchivedInteractions(doc)` using `scrubBrand`.
3. **Inline SVG `<style>.cls-1` Conflict in `MaterialBox` (`FH5miMTtwn`)**:
   - Remove internal `<style>` elements from fetched inline SVGs and set both `fill` attribute and `style.fill` so `.cls-1` rules do not override `shapeColor` or leak globally.
4. **Hairline Font Sharpness & Text Contrast (`C02`)**:
   - Strengthen hairline display/body fonts (`"Soul Note Display"`, `"Belinda Avenue"`, `"Mallong"`, `"BethanWhite"`, `"Faugllin Balseyn"`, `"Signora"`, `"Scarlet Bradley.regular"`) with darker neutral fill, `font-weight: 600`, and subtle `-webkit-text-stroke` / micro-shadow so Vietnamese diacritics stay crisp across desktop and mobile viewports.
   - Replace transparent `text-shadow` (`rgba(0,0,0,0)`) on white text nodes over sky/dress photos (`p_5BijVme-`, `6tJI5g6w7X`, `ze6NkkVjti`, `TgIzUvsFMg`, calendar overlays, `uktBgjURUL`) with high-contrast legible shadow, darken light-grey accent labels & divider (`-9xJI-GdzK`), and add soft light separation halo around `DSA699KhxI` (`"Love and freedom"`) overlapping the groom's tuxedo.
