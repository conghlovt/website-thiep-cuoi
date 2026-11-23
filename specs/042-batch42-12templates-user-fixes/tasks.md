# Tasks: Batch 42 (12 User-Reported CineLove Templates)

- [x] T001 Audit root causes for all 12 reported templates (+ `CL-082` reference) and create Spec Kit documentation (`spec.md`, `plan.md`, `tasks.md`)
- [x] T002 Eliminate `transition: all` layout transition storms, scaling flicker, and hero fold flashes (`legacyTemplatePreparation.ts`, `templateDomSync.ts`, `heroOpeningMotion.ts`, `archivedTemplateRepairs.ts`)
- [x] T003 Inject floating `#audio-control-wrapper`, toggle sync, and gesture audio unlock for `CL-051` (`phong-bi-do`) across embedded + standalone (`archivedTemplateRepairs.ts`, `legacyTemplatePreparation.ts`, `templateDomSync.ts`)
- [x] T004 Upgrade `CL-147` RSVP dual-side selector to visible radios and ensure offline Gift QR fallback in `openCineLoveGiftQrModal` (`archivedTemplateRepairs.ts`, `cineLoveCanvasBridge.ts`)
- [x] T005 Fix typography, wrapping, placement, countdown, calendars, clear gift backdrop, and compact footers for `CL-108`, `CL-105`, `CL-089`, `CL-065`, `CL-096`, `CL-091`, `CL-082`, `CL-090`, `CL-147`, `CL-086`, `CL-165` (`archivedTemplateRepairs.ts`, `templateLayoutCorrections.ts`)
- [x] T006 Run `verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`
- [x] T007 Verify all 12 templates (+ `CL-082` + standalone + Detail Modal + `data-cl-dirty`) on production `dist/` in real Chrome (`390×844` & `1280×800`) and inspect all screenshots
- [x] T008 Clean up temporary verification artifacts and confirm `Remaining QA processes: 0`
