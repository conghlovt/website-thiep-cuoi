# Implementation Plan: Batch 41 — 8 User-Reported Fixes

1. **Opening Cover Centering (`sourceOpening.ts` + `archivedTemplateRepairs.ts`)**:
   - Preserve `translate(-50%, -50%)` on resting `.canvas-sliding-door__seal` (`CL-127`, `CL-144`, `CL-115`).
   - Center `.canvas-sliding-door__tap-hint` at `bottom: 72px` with single-line white-space handling on `CL-127`.
2. **Dual-Side RSVP (`archivedTemplateRepairs.ts`) & Music Fallback (`archivedTemplateRepairs.ts`, `legacyTemplatePreparation.ts`, `fullTemplateCatalog.json`)**:
   - Enable dual-side radio selector (`Nhà trai` / `Nhà gái` / `Cả hai nhà`) for `95XdUA15tN` on `CL-151`.
   - Inject local MP3 track on `mau-den-trang` (`CL-045`), ensure standalone audio controller queries live `<audio>`, and set `hasMusic: true` in catalog.
3. **Layout Convergence (`templateLayoutCorrections.ts`) & Motion Choreography (`animationEngine.ts`, `templateLayoutCorrections.ts`)**:
   - Add `thiep-cuoi-164` (`164`) to `targets`, `depthSlugs`, and implement full layout/contrast/spacing fixes.
   - Refine `thiep-cuoi-132` (`CL-132`) photo/text placement and header symmetry.
   - Add directional choreography (`animationEngine.ts`) and ambient petal float + standalone scroll-reveal motion (`templateLayoutCorrections.ts`) for `thiep-cuoi-137` (`CL-137`).
4. **Build & Chrome Production QA (`dist/`)**:
   - Run `verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`.
   - Verify all 8 templates in real Chrome (`390×844`, `1280×800`, Detail Modal, standalone `preview.html`) and inspect all generated screenshots before cleanup.
