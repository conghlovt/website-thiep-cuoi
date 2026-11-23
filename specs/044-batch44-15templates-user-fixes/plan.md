# Implementation Plan: Batch 44 — 15 CineLove Templates

## Shared Runtime Architecture
1. **`archivedTemplateRepairs.ts`** (`.toString()` standalone-safe):
   - Hydrate `PluginForm` dialog triggers `y4bk20Makr` (`CL-178`) and `-wiNrnqaq7` (`CL-185`) into self-contained styled inline RSVP forms with validation & feedback.
   - Hydrate `.youtube-embed-wrapper` slots (`CL-176` `0VPq-PiT9E`) by parsing YouTube ID from `source.nodes[nodeId].props` and inserting responsive `<iframe>`.
2. **`animations/animationEngine.ts`**:
   - Add gentle editorial motion primitives (`soft-up`, `soft-down`, `soft-left`, `soft-right`, `soft-zoom`, `soft-fade`) to `getInitialStyleForType`.
   - Apply curated per-node motion presets (`once: true`, `0.68–0.85s cubic-bezier(0.22, 1, 0.36, 1)`) for `thiep-cuoi-137`, `thiep-cuoi-152`, and `thiep-tat-nien-2`.
   - Exclude curated presets from stale `data-cl-depth-delay` overwrite and preserve clean initial transforms.
3. **`templateLayoutCorrections.ts`** (`.toString()` standalone-safe):
   - Sync standalone transition attributes/styles for `137`, `152`, `174` (`thiep-tat-nien-2`) to mirror `animationEngine.ts`.
   - Apply layout, copy, typography, scrim, logo emblem swap (`corporate-gala-emblem.png`), raster swap (`153`), footer trim (`156`), and visibility locks (`153`, `176`) for all 15 templates while checking `clean(id)` (`[data-cl-dirty]`).
4. **Asset Generation**:
   - Generate `corporate-gala-emblem.png` (no text/letters/watermarks) in `public/legacy/cinelove/assets/`.

## Verification Plan
- Static checks: `npx oxlint`, `npx tsc -b`, `npx vite build`.
- Browser verification: Playwright + real Chrome on temporary `vite preview --port 5199` testing all 15 templates in embedded & standalone modes at `390×844` and `1280×800`, with screenshot inspection via `read_file`.
