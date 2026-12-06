# Feature Specification: Lovea support center reference

**Feature**: 117-support-center-reference · **Created**: 2026-12-06 · **Status**: Specified
**Input**: User's Support Center image (1024×1536) and attached master prompt; implement the supplied composition rather than a new visual direction.

## User Scenarios & Testing
### US1 — Find the right answer (P1)
A visitor searches Vietnamese with/without accents or chooses one of five topics. Query/topic combine, show counts and can be cleared. Selecting an article opens the correct existing guide on navigation/reload/back/forward. Service-package topic links to actual pricing rather than an empty category.
Acceptance: Enter/search/three quick chips work; query/topic reflect in the URL; loading/empty/real module-load failure states are accessible/recoverable; no page reload.
### US2 — Understand the four steps (P1)
A visitor manually selects each step and sees its heading, description, real product illustration and CTA. Nothing auto-advances or claims fictional publication/payment.
Acceptance: four stable-height panels, arrows/Home/End navigation and selected state; actual invitation preview; QR/link examples clearly marked demo if shown.
### US3 — Read FAQ and continue (P1)
Five initially closed FAQs explain free access, republishing, browser sharing, RSVP and privacy. Policy/account/catalog links use current routes/authentication.
Acceptance: whole FAQ row supports click/Enter/Space with ARIA; no unsupported Excel/viewer-person analytics/gift payment/unlimited retention/security guarantees; existing session/header/footer behavior preserved.
### US4 — Recognize the supplied design on any screen (P1)
Preserve nine regions: overlaid shared header, burgundy cinematic hero, five topics, four-step process, five articles, FAQ, policy banner, ivory floral CTA, burgundy footer. Real HTML carries words and controls; images only artwork/product proof.
Acceptance: desktop1440/1024, tablet768, mobile390/360 fit/readable; faces intact; no screenshot-as-page or other-page layout/motion regression.

## Functional Requirements
- FR001 Preserve section order, ivory/burgundy identity, italic Vietnamese serif, layered photo/envelope/velvet/silk, centered container and supplied labels.
- FR002 Search title/summary/steps/keywords/topic without case/accent sensitivity; trim/limit; combine filters; chips/reset/counts and focus/scroll to results.
- FR003 Five topic cards actionable by keyboard/touch, active state, no empty invented topic.
- FR004 Four manual process states with distinct truthful copy, actual screenshots, CTA and keyboard navigation; no fake video/publish success.
- FR005 Five truthful articles keep existing guide identities and deep-link metadata. No unverified popularity ranking or unsupported claims.
- FR006 Five accessible FAQ rows, policy banner, final CTA, current footer/back-to-top and session-aware header.
- FR007 Scoped subtle decorative parallax, visible-default reveals, card hover and step transitions. Reduced-motion/offscreen behavior; no per-frame React state or scroll hijacking.
- FR008 Existing clean assets and fresh product captures, dimensions/lazy loading/alt; no invented UI, watermark, unrelated remote stock or dependency.
- FR009 Keep APIs/DB/auth/business logic, invitation content/opening and other page layout unchanged. Preserve current uncommitted rebrand work.
- FR010 Build/lint/workspace and real browser tests; desktop/tablet/mobile + four process screenshots; honest visual/performance comparison, Graphify/design/asset documentation.

## Key Entities
Article: existing identity/title/category/steps/summary. Topic: supported category or pricing action. ProcessStep: heading/body/action/artwork. FAQ: five product-grounded answers. FilterState: q/topic URL params and unsent input.

## Success Criteria
- SC001 Nine regions and all interactions usable by keyboard, pointer and emulated touch.
- SC002 Five article links resolve on navigation/reload; accented/unaccented search, combined filtering/reset/history pass.
- SC003 Four process states/five FAQs independently verified, including reduced-motion/loading/error/empty.
- SC004 No document overflow at360/390/768/1024/1440, image/font/console checks pass; build/lint/integrity and unchanged-route regressions checked.
- SC005 Screenshots/inventories/animation/measurement results with local/published status. Measure before claiming LCP≤2.5s, CLS≤0.1, INP≤200ms; no unmeasured 100% pixel claim.

## Assumptions and Edge Cases
Reference/scope are settled by the detailed user brief; no new design interview. Inline reference has no local raster file: visual/region comparison is possible, numeric pixel-diff against it cannot be claimed. Correct guide claims so links lead to truthful instructions. Existing Google/email auth stays; Facebook stays removed. No ai-design-vault found at workspace/app root. Static guide data uses real asynchronous module loading, not artificial delays. Empty/invalid params, browser history and chunk failure have safe defaults. No credentials need reading.
