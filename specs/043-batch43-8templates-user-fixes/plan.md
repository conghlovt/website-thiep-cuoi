# Implementation Plan: Batch 43 — CineLove Template Layout & Interaction Fixes (Follow-up Round)

## Architecture & Constraints
1. **Shared Runtime & Standalone Parity**:
   Changes live in `heroOpeningMotion.ts`, `animations/animationEngine.ts`, `archivedTemplateRepairs.ts`, and `templateLayoutCorrections.ts`.
   Functions serialized via `.toString()` (`installArchivedInteractions`, `applyC42Presentation`, `applyTemplateLayoutCorrections`, `replayOpeningHero`) remain completely self-contained.
2. **Preserve User Edits**:
   Never mutate elements with `[data-cl-dirty]` or descendants inside `[data-cl-dirty]`.

## Key Changes
1. **`heroOpeningMotion.ts`**: Remove `thiep-cuoi-97` special selector; always target `#root-page-container [data-cl-static-cover="true"]`.
2. **`animations/animationEngine.ts`**:
   - Remove `data-cl-hero-animating` early return in `revealElement()`.
   - Update `check()` `isStatic` to check `node.dataset.clStaticCover === 'true' || Boolean(node.closest('[data-cl-static-cover="true"]'))`.
3. **`archivedTemplateRepairs.ts`**:
   - Restore all 3 guest-side radio options (`Nhà trai`, `Nhà gái`, `Cả hai nhà`) for `v-u14-TdBw` (`CL-147`).
   - Hide all 22 pale-green overlays/washes/stray lines and uniformly align timeline icons (`left: 124px, width: 78px, height: 56px`, `top: 6340..6640px`) and labels (`left: 294px, width: 122px, height: 46px`, `top: 6345..6645px`) with static cover locks (`CL-105`).
4. **`templateLayoutCorrections.ts`**:
   - Update `node(id)` / `clean(id)` to resolve inner `[data-node-id]` wrappers to `position: absolute` `parentElement` while checking `[data-cl-dirty]` on raw and resolved elements.
   - `CL-089`: Refine `repair()` (`8390/8432/8488/8790`) + lock `TeLvO063u3` (`z-index: 65`, `data-cl-static-cover="true"`, `opacity: 1`).
   - `CL-105`: Add `#cl105-clean-layout` CSS enforcing green removal and uniform timeline boxes + mark timeline nodes static.
   - `CL-090`: Translucent sunset-blended glass calendar theme + `#cl90-calendar-polish`.
   - `CL-096`: Lock `9bnysBCEMM`, `hNCRVo_Tl3`, `P-IzWHXQU1` static/revealed + `#cl96-guestbook-photo-lock` CSS.
   - `CL-097`: Mark all non-backdrop `#root-page-container [data-node-id]` static/revealed, style `Mv5fW6Qdcl` (`#f8ebd8`), shift map `xqKnrhxWp4` (`1666px`, `height: 190px`).
   - `CL-160`: Balance hero `RoCpg65AVr`, `INVITATION`/`WEDDING`, poem vs vinyl banner, middle collage, countdown + wine bottle, `&nbsp;` cleanup, RSVP `pHwedlYlxZ` (`7812px`) / `nJiCI31msK` (`7864px`), and `8830px` canvas height.

## Verification
- `npx oxlint`, `npx tsc -b`, `npx vite build`, and reload port 5173 (`vite.config.ts`).
- Automated Playwright Chrome verification across both `/preview/cl-thiep-cuoi-<slug>` and `/legacy/cinelove/.../preview.html?open=true` at `390×844` and `1280×800`, plus visual screenshot inspection.