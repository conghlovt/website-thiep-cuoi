# Implementation Plan

## Technical Context
React/TypeScript/Vite; existing router, catalogService, authService and scoped Lovea CSS. New pages under features/marketing/pages; common hero/CTA/FAQ and hook for metadata. No new dependencies or backend mutation.

## Constitution Check
Preserve feature boundaries; reuse contract data. No admin edits or invented product claims. Native focus/labels/errors, build/lint, real browser screenshots and scoped regression required. Workspace integrity gate has known preexisting missing archives/catalog mismatch; disclose current result.

## Structure
PublicPageParts.tsx, AboutPage.tsx, CatalogPage.tsx, PlansPage.tsx, SupportPage.tsx, AccountPage.tsx; lovea-pages.css. Header/Footer/router integrate. Existing TemplatesPage retained for collection-specific legacy route; /mau-thiep uses new catalog.

## Phases
1. Shared shell, routes and header; 2. About/catalog/plans/support; 3. account email form/session UI; 4. real renders/interactions/build/review/docs/Graphify.

## Direction contract
THESIS: One coherent wedding stationery website with six purposeful destinations.
OWN-WORLD: Existing #FBF7F3 ivory, #7A1027 wine, serif italic display, clean photo plates and native line icons.
STORY: Discover → choose → understand cost → get help → start account.
FIRST VIEWPORT: Four public pages have text left/photo right heroes; account has wedding photo left/form paper right; primary CTA visible before long content on mobile.
FORM: seed: none (pinned), user says “làm theo các ảnh sau” and supplies six page compositions; adapt data truth and responsive flow.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

QUALITY BAR: warm photographic materials, not fake device UI; no empty play actions or fake social login, readable Vietnamese, no reveal hiding content.
