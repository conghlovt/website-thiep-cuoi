# Implementation Plan: Separate template collections
Date: 2026-11-17 | Spec: spec.md
## Summary
Expose source-specific catalog arrays and collection metadata. Replace the generic catalog grid with a two-choice landing page. Reuse the existing filter page under source-scoped routes and key it by source. Source is fixed by the route; category/reset handlers cannot clear it. Preserve the unified compatibility index, IDs and current ordering within each source.
## Technical Context
Existing React/TypeScript/Vite frontend and Chrome CDP checks. No dependency, image, backend schema or API changes. Scale188 CineLove plus89 Chung ??i. Validate disjointness and navigation rather than moving assets or cloning renderers.
## Constitution Check
Unfilled template; no additional governance gates. Existing FE/BE boundaries preserved. Post-design check passes.
## Project Structure
frontend/src/services/catalogData.ts and catalogService.ts: source datasets/metadata. pages/TemplatesPage.tsx: chooser and source-scoped grid. app/router/AppRouter.tsx: collection route. tests/layout-qa/verify-template-collections.cjs: integration checks. specs/008-separate-template-collections: evidence.
## Research
Source field is authoritative; displayed M codes overlap between sources and are not suitable classification keys. Source assets already reside in separate legacy/cinelove and legacy/chungdoi directories. The current array is interleaved only for unified lookup; retain it for saved-page compatibility. Route-based source scope and keyed page mounting avoid source state drifting across history/direct navigation.
## Data and Contracts
Collection metadata exposes source,slug,name,templates. The unified lookup remains277 records. Public collection routes are /mau-thiep/cinelove and /mau-thiep/chungdoi. Unknown slug redirects to /mau-thiep. Chooser preserves legacy style query when choosing a source. No renumbering or duplication.
## Validation
Browser chooser/count checks; page through both collections and assert every previewed card belongs to the right source; verify source after reset, direct route, source switch, history, reload, and ID lookup. Run build/lint plus original-image and188-source checks. Stop owned test processes.
