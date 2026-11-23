# Implementation Plan: Detailed 5-Dimensional Template Classification

1. **Data & Report Generation**:
   - Run deterministic Python classification script on `fullTemplateCatalog.json` + `cineLoveTemplateReferences.json`.
   - Write `eventSubType`, `eventSubTypeLabel`, `style`, `subStyle`, `subStyleLabel`, normalized `colorTag`/`primaryColor`/`accentColor`, and `openingEffectType` while preserving `hasEnvelope` and `openingEffectLabel` from Batch 45.
   - Assert 100% coverage (`277/277`, `188 CL`, `89 CD`, `129` with opening, `148` without opening).
   - Output full per-template breakdown into `specs/046-detailed-style-classification/catalog-classification-report.md` and a user-facing artifact.

2. **Types, Service & Renderer Compatibility**:
   - Extend `src/types/domain.ts` with 7 style groups, 9 event sub-types, 21 sub-styles, 9 color categories, and 8 opening effect types.
   - Support `ROMANTIC` and `ARTISTIC` cleanly in `ChineseLuxuryInvitation.tsx` and `editorConstants.ts`.
   - Export canonical taxonomy option lists from `src/services/catalogData.ts` and index `rawCode`, `subStyleLabel`, `eventSubTypeLabel`, and `openingEffectLabel` in `src/services/catalogService.ts`.

3. **Adaptive 5-Dimensional UI Filtering & Card/Modal Labels**:
   - Keep `CineLove` and `Chung Đôi` separate on `/mau-thiep`, adding subtle style/occasion summary pills to `TemplateCollectionChooser`.
   - Upgrade `TemplatesPage.tsx` with URL-synced filters (`eventSub`, `style`, `subStyle`, `color`, `opening`, `openingType`, `tier`, `q`), adaptive per-collection visibility, cross-filtered dynamic counts, active filter chips, and collapsible mobile advanced drawer.
   - Update `TemplateCard.tsx` and `InvitationDemoModal.tsx` with detailed sub-style, occasion, and color pills.

4. **Verification**:
   - `npx oxlint`, `npx tsc -b`, `npx vite build`, touch `vite.config.ts`.
   - Real Chrome Playwright checks at `1280×800` & `390×844` on `/mau-thiep`, `/mau-thiep/cinelove`, `/mau-thiep/chungdoi`, plus visual screenshot inspection and temporary artifact cleanup.
