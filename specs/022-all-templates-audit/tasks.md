# Tasks

- [x] T001 Static audit of all 277 catalog entries (188 CineLove + 89 Chung Đôi) and 188 source configs (`0` missing assets; identified NFD hint in C48, 40 empty-address maps, 13 `cinelove.me` direction buttons, `.words` bars in envelope templates, and INVITATION bounds candidates).
- [x] T002 Create Spec Kit documents `022-all-templates-audit/{spec.md,plan.md,tasks.md}`.
- [x] T003 Apply shared runtime fixes (`sourceTemplateRuntime.ts`, `legacyTemplatePreparation.ts`, `sourceOpening.ts`, `archivedTemplateRepairs.ts`, `templateDomSync.ts`, `CineLoveFeedPreview.tsx`) and verify production build/lint (`0` errors).
- [x] T004 Execute Chrome CDP sweep across all 188 CineLove `/preview/:slug` templates + 16 Detail Modal cross-sections (envelopes 41/48/53, 7 `openingEffect` types, map/INVITATION anomalies, Chung Đôi) and fix `thiep-cuoi-41` modal envelope centering/backdrop dismissal.
- [x] T005 Re-run static checks + 7-suite production regression (`run_production_suite.cjs`), capture clean screenshots, write `report.md`, and stop all spawned test processes.
