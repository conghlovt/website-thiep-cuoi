# Tasks: Batch 33 — 24 CineLove Templates Convergence

- [x] T001 Create Spec Kit artifacts (`spec.md`, `plan.md`, `tasks.md`) in `specs/033-batch33-24templates-convergence/`
- [x] T002 Generate & visually inspect photo contact sheets across all 24 templates to detect remaining image watermarks or inpaint damage
- [x] T003 Retouch confirmed watermarked/damaged local images (`CL-066` 5 assets, `CL-106`, `CL-025`, `CL-032`, `CL-070`, `CL-075`, `CL-009`, and `CL-074` 3 wall-zone defects including `cinelove.me` on `2274f5e6c76f2440f7d3a1b7.webp`), rebuild paired `-crop-*.svg` files, and fix 20 shifted `-crop-*.svg` `viewBox` headers
- [x] T004 Fix catalog hover blank for fullscreen opening-effect templates (`sourceOpening.ts`, `templateDomSync.ts`, `TemplateCardLivePreview.tsx`, `animationEngine.ts`)
- [x] T005 Tune shared scroll reveal thresholds, IntersectionObserver margins, fast-scroll reveal check (`position.top <= boundary`), and stagger delay/duration compression in `animationEngine.ts`
- [x] T006 Fix `zenlove.me` credit stripping, `source.slug` timing in standalone `installArchivedInteractions`, and Google Maps locality resolution (`templateDomSync.ts`, `archivedTemplateRepairs.ts`)
- [x] T007 Add per-template layout/calendar/contrast/clipping repairs (`thiep-cuoi-81`, `33`, `13`, `32`, `22`, `75`, `79`, `26`, `9`, `74`) in `archivedTemplateRepairs.ts`
- [x] T008 Run `npx oxlint`, `npx tsc -b`, and `npx vite build` in `THIEP_CUOI_ONL/frontend` (0 errors)
- [x] T009 Write and execute `specs/033-batch33-24templates-convergence/verify-batch33.cjs` on production `vite preview` (`390×844`, `1280×800`, catalog hover, modals, RSVP, maps)
- [x] T010 Visually inspect after-fix screenshots via `read_file` and converge remaining defects (`CL-013` map, `CL-026` single-line header, 20 crop SVG `viewBox` fixes, `CL-074` wall repairs, fast-scroll `hiddenAfterSweep: []`)
- [x] T011 Clean Batch 33 temporary scratch/screenshot directories (`b33_*`), verify `Remaining QA processes: 0`, and finalize Spec Kit status
