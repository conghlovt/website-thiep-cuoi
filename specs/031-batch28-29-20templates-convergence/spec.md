# Feature Specification: Batch 31 — 20 CineLove Templates Convergence & Shared Runtime Fixes

**Feature Branch**: `031-batch28-29-20templates-convergence`
**Created**: 2026-11-19
**Status**: Completed

## Problem Statement

User testing across 20 CineLove wedding templates identified 7 root causes (5 shared runtime/rendering issues + per-template layout/motion/image issues):

1. **Shared `whiteSpace: pre-wrap` HTML-Tag Height Doubling** (`CL-008`, `CL-030`, `CL-012`, `CL-041`, `CL-021`, `CL-014`, `CL-006`, `CL-010`, `CL-003`, `CL-015`, `CL-020`):
   - `sourceTemplateRuntime.ts` (`applySourceText`) sets `editable.style.whiteSpace = 'pre-wrap'` unconditionally on every `TextBox`, even when `props.text` contains `<br>`, `<div>`, or `<p>` markup accompanied by literal source `\n` line breaks. Every literal `\n` renders as an extra blank line, doubling box heights and burying text behind photos, gift boxes, and widgets.
2. **Catalog Hover Live Preview ("Video" on `/mau-thiep/cinelove`) Hidden Content** (`CL-057`, `CL-018`, `CL-034`, `CL-055`):
   - `TemplateCardLivePreview` (`mode === 'card'`) scrolls the compact card iframe faster than `animationEngine.ts` completes native 1.3s–1.6s scroll-reveal transitions at `threshold = 0.70`, causing elements to scroll past at near-zero opacity. Additionally, `CL-055` renders a broken empty `<img>` (`data-cl-gallery-backdrop="true"`) until gallery interaction.
3. **Synthetic Faux-Bold & Stroke Typography Blur** (`CL-004`, `CL-012`, `CL-008`, `CL-015`, `CL-020`, preserving `CL-002`):
   - `#cl-sharp-typography` applies synthetic `font-weight: 600` + `-webkit-text-stroke` + blur shadows onto single-weight 400 display fonts (`Signora`, `Mallong`, `Belinda Avenue`, `Faugllin Balseyn`, `Soul Note Display`, etc.) and heavy `10px` black halos onto white text, smearing Vietnamese diacritics.
4. **Calendar `.template-two` Misalignment & `.template-one` Low Opacity** (`CL-031`, `CL-020`, `CL-015`):
   - `.calendar .template-two` places `.two-date .shadow` (red header bar) at `top: 8%` cutting across `.body-week` (`T2..CN`) while date numbers use faint `#999`.
   - `CL-015` `Eajom7rRlW` `.template-one` renders at `opacity: 0.53` over a floral background photo.
5. **Per-Template Layout, Z-Index, Spacing & Readability Collisions**:
   - `CL-023`: `PluginForm 5FgShL9Np_` min-width/width overflows the `215px` canvas right and collides vertically with `5HfYBGdflM`.
   - `CL-008`, `CL-030`, `CL-012`, `CL-041`, `CL-021`, `CL-014`, `CL-006`, `CL-010`, `CL-003`, `CL-015`, `CL-020`: specific z-index stacking inversions, gift-box/text collisions (`CL-041`), timeline confetti overlap (`CL-021`), tiny top/label text (`CL-015`), date cluster collisions (`CL-041`), misplaced text (`CL-020`), and photo-text clearance margins.
6. **Per-Template Motion Choreography (`CL-031`, `CL-050`)**:
   - `CL-031`: Zero configured entrance/click animations; needs staggered entrance/scroll animations plus interactive click trigger on cover bar `rdhccjuxnL` / play icon `u68hT1884a`.
   - `CL-050`: Foreground photos, stickers, and text reveal before section background photos; needs strict depth-ordered reveal delays (background -> inner frame -> foreground photos -> top overlays/text) plus hiding duplicate `I2vRY9XMgQ`.
7. **`CL-011` Residual `cinelove.me` Watermarks & Inpaint Smears**:
   - Residual dark/smudged patches and white trousers speckles remain on `76e0a2db`, `132fe766-v2`, `5ae1ecce-v3`, `932d788a-v3`, and `91a1e7c1` (+ embedded crop `76f35e8da4ffc2d5cc3b6086.svg`).

## Acceptance Criteria
- All 20 templates pass automated DOM/overlap/visibility/bound assertions and visual screenshot inspection in real Chrome production (`vite preview`) at `390×844` and `1280×800`.
- `CL-057`, `CL-018`, `CL-034`, `CL-055` hover card previews display scrolling content visibly (`inViewVisibleRatio >= 0.80`, `brokenImgs === 0`).
- `CL-011` has zero visible `cinelove.me` watermarks or residual patch artifacts anywhere (outside-region pixels unchanged), with manifest & source rebuilt cleanly.
- `CL-002` regression check confirms no degradation in sharpness or cover interactions.
- `npx oxlint`, `npx tsc -b`, `npx vite build` pass with exit code `0`, and `Remaining QA processes: 0`.
