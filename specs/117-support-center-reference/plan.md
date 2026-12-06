# Implementation Plan: Lovea support center reference

## Summary
Rebuild only the support surface to the supplied nine-region composition, with real local article search, four process states, five factual FAQ and current-product captures. Preserve shared route/API/auth/DB/renderer behavior.

## Technical Context
React19/TypeScript/Vite, React Router URL params, existing Lucide and CSS. No new library/API/entity. Static article module loaded asynchronously for real skeleton/error/retry. Shared shell CSS overridden only under :has(.lovea-support-page); all content styles nested below that class.

## Constitution Check
Feature-local support components, typed local contracts, readable/focusable controls, saved user data untouched, snapshot/baseline+build/browser/integrity gates. Existing design world and user reference are authoritative. No unrelated dashboard/marketing refactor.

## Scope and Ownership
Root: SupportPage.tsx, new features/marketing/support/*, styles/lovea-support-reference.css, real captures under public/media/lovea/support, DESIGN surface notes and QA. Agent: GUIDE_ARTICLES only in catalogData.ts plus minimal GuidePage deep link/metadata/breadcrumb. FAQ_ITEMS/PRICING/shared components unchanged.

## Sequence
1. Baseline existing support and shared page fingerprints; source/product/asset audit.
2. Fresh screenshots and layout region map.
3. Hero/search/topic, manual process, async article results, FAQ/policy/CTA and scoped shared shell.
4. Responsive geometry before decorative motion. Progressive visible-default reveal and offscreen/reduced-motion handling.
5. Real interactions/visual comparisons/performance samples/build/lint/workspace/Graphify and report.

## Risk controls
No screenshot-as-background UI, unsupported feature claims, fabricated QR/publication, fake remote contacts or global CSS leakage. Inline reference has no local raster: no numeric original-image diff claim. Existing dirty workspace preserved.