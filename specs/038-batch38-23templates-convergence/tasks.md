# Tasks: Batch 38 (23 CineLove Templates)

- [x] T001 Baseline static, asset, and live Chrome audit across all 23 templates
- [x] T002 Create Spec Kit feature documentation (`spec.md`, `plan.md`, `tasks.md`)
- [x] T003 Scan all remaining PhotoBox images across the 23 templates for hidden watermarks and repair the 4 confirmed watermarked photos (`CL-139`, `CL-149`, `CL-140`, `CL-151`) via `long_thumbnail` mask splicing into `repaired/`
- [x] T004 Visually verify repaired images before/after diffs and register in `reviewed-batch38-assets.json` + `templateImagePolicy.json`
- [x] T005 Fix shared runtime in `animationEngine.ts`, `templateDomSync.ts`, and `archivedTemplateRepairs.ts`
- [x] T006 Implement depth-order motion choreography and all 23-template layout/calendar/countdown/typography fixes in `templateLayoutCorrections.ts`
- [x] T007 Rebuild clean-image manifest, re-import standalone HTML previews, and pass all static/build checks (`verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`)
- [x] T008 Verify all 23 templates, covers, calendars, countdowns, QR modals, RSVPs, catalog hover, and detail modal on production build in Chrome (`390×844` & `1280×800`) and visually inspect screenshots
- [x] T009 Clean up temporary test/screenshot files and confirm zero lingering QA processes
