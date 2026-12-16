# Implementation plan

React19/TypeScript/Vite web + admin; Spring Boot/PostgreSQL/Flyway backend.

Graphify identified TemplateCard/ShowcaseVisual → useCardPreview → global coordinator → strip/live runner, plus quickPhotoReplacement and sourceOpening. Verify actual files because the graph predates this correction.

Replace screenshot strip browsing with the existing template document runtime. Retain sourceOpening, cinematic reveal engine (internal scroll root), source transforms/fonts/masks and all published/editor render paths. Centralize the nine-state lifecycle in the existing coordinator. Lazy mount a single disposable iframe; use delta-time RAF only after opening completion, with pause/disposal controls and no audio in cards.

Remove template-tier fields end-to-end, including owner forms and catalog builder. V25 removes only wedding_templates.tier and current admin config classification. Historical version/transaction snapshots stay immutable; readers omit retired template tier metadata.

Extend existing account continuation with a validated template identity. Guard editor routes before mount and verify auth/quota before draft creation; retain existing backend race-safe entitlement checks.

Classify quick-photo roles from explicit source/DOM metadata and reviewed photo source evidence; unknowns remain excluded. Preserve existing crop/inspector controls and source IDs.

Validate unit/state-machine behavior, actual document rendering at390/768/1440, opening-before-scroll, pause/resume, touch swipe, reduced motion and all source templates. Run existing backend regression with isolated PostgreSQL schema when available, production bundles and integrity checks. Refresh shared Graphify once after final code changes.
