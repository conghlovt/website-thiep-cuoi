# Tasks: Batch 39 (24 CineLove Templates)

- [x] T001 Baseline static, catalog, RapidOCR, and Chrome visual audit across all 24 templates
- [x] T002 Create Spec Kit feature documentation (`spec.md`, `plan.md`, `tasks.md`)
- [x] T003 Repair watermarked/branded assets (`CL-131`, `CL-156`, `CL-124` thumb), visually inspect, and register in `reviewed-batch39-assets.json` + `templateImagePolicy.json`
- [x] T004 Update `detectTemplateSlugFromDoc` in `templateDomSync.ts` for all event/birthday/graduation/holiday/valentine slugs
- [x] T005 Implement depth-order motion choreography and all 24-template layout/calendar/countdown/contrast fixes in `templateLayoutCorrections.ts`
- [x] T006 Rebuild clean-image manifest, re-import standalone HTML previews, and pass `verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`
- [x] T007 Verify all 24 templates, covers, calendars, countdowns, QR modal (`CL-141`), RSVPs, standalone HTMLs, catalog hover, and detail modal on production `dist/` in Chrome (`390×844` & `1280×800`) and inspect screenshots
- [x] T008 Clean up all temporary verification directories/files and confirm `Remaining QA processes: 0`
