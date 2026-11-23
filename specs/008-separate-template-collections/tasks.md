# Tasks
## Phase 1: Foundation
- [x] T001 Record source provenance, compatibility and route contract in specs/008-separate-template-collections.
## Phase 2: US1 — Collection chooser
- [x] T002 [US1] Export source-specific arrays/metadata from frontend/src/services/catalogData.ts and catalogService.ts.
- [x] T003 [US1] Add collection chooser and route in frontend/src/pages/TemplatesPage.tsx and app/router/AppRouter.tsx.
## Phase 3: US2 — Source-scoped browsing
- [x] T004 [US2] Lock source while filtering/resetting and key route page state by collection in TemplatesPage.tsx.
## Phase 4: Verification
- [x] T005 Verify277 unique IDs, disjoint188/89 collections, all cards, reset, switch/history/reload and existing preview/editor links in tests/layout-qa/verify-template-collections.cjs.
- [x] T006 Run build/lint, original/source checks, report convergence and stop owned test processes.

Dependencies: T001→T002→T003→T004→T005→T006. Implementation is sequential across shared files; independent static image/source checks may run alongside compilation. Deliver the source collections first, then the chooser/scoped grid, then verify navigation.

## Phase 5: Editor collection consistency
- [x] T007 [US2] Scope the editor's template-switch panel to page.sourceTemplateId source and show all templates in that collection in frontend/src/features/cinelove-editor/CineLoveEditorPage.tsx; remove automatic Chung Đôi-to-CineLove style substitution from cineLoveAutosave.ts; verify both source lists and277 exact IDs in browser before final build.
