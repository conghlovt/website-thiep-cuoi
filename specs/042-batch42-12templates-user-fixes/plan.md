# Implementation Plan: Batch 42 — 12 User-Reported Templates

1. **Shared Performance & Scaling (`legacyTemplatePreparation.ts`, `templateDomSync.ts`, `heroOpeningMotion.ts`, `archivedTemplateRepairs.ts`)**:
   - Restrict `[data-transition-key]` CSS transitions to `opacity, transform`; disable transitions during `applyResponsiveScale` / `applyCineLoveResponsiveScaling` via `data-cl-scaling="true"`; add `decoding="async"` on `<img>`.
   - Raise `coverFoldLimit` to `1080px` for no-cover templates (`thiep-cuoi-65`, `thiep-cuoi-86`, `thiep-cuoi-160`, `thiep-cuoi-93`) and refine `compactOpening` hero WAAPI motion (`translate3d`).
2. **Audio Recovery & Controls (`archivedTemplateRepairs.ts`, `legacyTemplatePreparation.ts`, `templateDomSync.ts`)**:
   - Inject floating `#audio-control-wrapper` on `phong-bi-do` / `mau-den-trang`, bind click/keyboard toggle + play/pause state sync (`clUserPaused`, `.mrotate`, `.icon-cancel`), and wire dynamic audio button queries in standalone prep & feed preview sync.
3. **Typography, Calendars, Countdown, Dual-Side RSVP, Gift QR & Footers (`archivedTemplateRepairs.ts`, `templateLayoutCorrections.ts`, `cineLoveCanvasBridge.ts`)**:
   - Replace `Georgia` across `CL-108`, `CL-105`, `CL-089`, `CL-086`, `CL-065`, `CL-042` with Vietnamese-complete `"Times New Roman", "PlayfairDisplay", serif` / `"Quicksand", "Be Vietnam Pro", Arial, sans-serif`.
   - Unclip `CL-065` `i_8GaBqZeo` & `xyE5bNFvUg`; fix `CL-108` `"// Cô dâu:"` / `HbDIZHH3lo`; align `CL-105` portrait names; tune `CL-089` spacing & font size; reposition/restyle `CL-096` countdown; polish `CL-091` clear gift backdrop + offline QR fallback + calendar + typo; refine `CL-082`/`090`/`147` calendars & switch `CL-147` RSVP to visible radios; finalize `CL-086` and `CL-165` footers with matched standalone canvas heights.
4. **Build & Chrome Production Verification**:
   - Run all static & build gates, test on production `dist/` with real Chrome (`390×844`, `1280×800`, Detail Modal, standalone `preview.html`, `data-cl-dirty`), visually inspect every screenshot, clean scratch/processes.
