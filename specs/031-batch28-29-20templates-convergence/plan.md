# Implementation Plan: Batch 31 — 20 CineLove Templates Convergence

**Branch**: `031-batch28-29-20templates-convergence` | **Date**: 2026-11-19

## Architecture & Key Files
1. **`THIEP_CUOI_ONL/frontend/src/features/invitation/sourceTemplateRuntime.ts`**:
   - Guard `applySourceText` `whiteSpace`: apply `'normal'` when `props.text` contains HTML break/block markup (`<br>`, `<div>`, `<p>`), preserving `'pre-wrap'` strictly for plain-text nodes; normalize `<p>` default margin to `0`.
2. **`THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationEngine.ts`**, **`templateDomSync.ts`**, **`TemplateCardLivePreview.tsx`**:
   - Add `cardPreview?: boolean` option for fast catalog card hover auto-scroll (`thresholdRatio: 1.18`, capped `duration <= 0.28s`, `delay <= 0.03s`, pre-reveal top fold, permissive IntersectionObserver).
   - Add `thiep-cuoi-31` staggered hero/scroll animations + click-replay support.
   - Add `thiep-cuoi-50` depth-ordered section choreography (`Layer 0 background 0s -> Layer 1 frame 0.22s -> Layer 2 foreground photo/widget 0.44s -> Layer 3 overlay/text 0.62s`).
3. **`THIEP_CUOI_ONL/frontend/src/features/invitation/archivedTemplateRepairs.ts`**:
   - Fix `data-cl-gallery-backdrop` empty `<img>` attribute (`display: none` until real src is assigned or deferred src creation).
   - Refine `#cl-sharp-typography` so single-weight 400 display fonts keep crisp native outlines without faux-bold blur (gating C02-specific heavier rules to `isC02Template`).
   - Add global `.calendar .template-two` header pill bar & ink alignment CSS (`CL-031`, `CL-020`) and `CL-015` calendar readability card (`Eajom7rRlW`).
   - Add self-contained `whiteSpace: normal` fallback for HTML-tagged `TextBox` nodes and exact per-slug repairs (`23, 8, 11, 30, 12, 4, 41, 21, 14, 6, 10, 31, 3, 15, 20, 50`) while preserving `[data-cl-dirty]` guards and standalone `.toString()` self-containment.
   - Add `thiep-cuoi-31` interactive click handler on `rdhccjuxnL` / `u68hT1884a` in `installArchivedInteractions`.
4. **`THIEP_CUOI_ONL/frontend/public/legacy/cinelove/repaired/*`**, **`specs/031-.../reviewed-batch31-assets.json`**, **`templateImagePolicy.json`**:
   - Repair remaining `CL-011` patches/speckles (`76e0a2db`, `132fe766-v2`, `5ae1ecce-v3`, `932d788a-v3`, `91a1e7c1`), visually verify via `read_file`, rebuild clean manifest and `thiep-cuoi-11.json` crops.
5. **Verification**:
   - `npx oxlint`, `npx tsc -b`, `npx vite build`.
   - Real Chrome production verification script `specs/031-batch28-29-20templates-convergence/verify-batch31.cjs` at `390×844` and `1280×800` across all 20 templates + `CL-002` regression, followed by visual screenshot review and process cleanup.
