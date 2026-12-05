# Lovea cinematic homepage

Created2026-12-03. User requests a more compelling cinematic homepage with meaningful detail and interaction rather than static pictures. Scope: home only; preserve six public routes, account flow, invitation data and user edits in preview components.

## User journeys
1. Understand Lovea from a cinematic opening; switch between wedding image and invitation view, then open actual sample deliberately.
2. Explore selected templates with existing accessible fan navigation, presented as a curated cinema collection.
3. Try entering a guest name in an explicitly unsaved illustration and understand how customization works before opening actual editor.
4. Read product features, pricing/process/help, follow real routes. Mobile/keyboard/reduced-motion remain usable.

## Requirements and acceptance
- R1: Home-specific wine/ivory cinematic composition, large Vietnamese serif, clean original photos; no fake video/player.
- R2: Hero view switch uses native buttons with announced state, actual preview remains user-triggered, no autoplay or loops.
- R3: Guest-name illustration is labelled unsaved, uses no network/storage, does not pretend to modify actual source template; editor CTA passes actual templateID.
- R4: New motion respects reduced-motion, keeps text readable and controls stable; no scroll-gated invisible sections.
- R5: Catalog/data/auth/public-page/source-template changes out of scope. Desktop1440 and mobile390/320 render without overflow; meaningful interactions, build/lint and review completed.

## Assumptions
Existing clean media and actual preview routes are sufficient; user did not request generating a video or publishing. Keep Lovea burgundy identity, replacing homepage composition rather than global design tokens. Local-only deliverable.
