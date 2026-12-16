# Lovea: service plans and interactive live template preview

Source: user-requirements.txt (2026-12-08), authoritative over previous template-tier/video requirements.

## Constitution review
Follow constitution 2.0.0. Preserve invitation artwork, owner changes, financial records and backend feature entitlements. Local implementation only. No new pricing policy or provider integration.

## User stories and acceptance

1. Any visitor can browse every published template without plan labels, filters or locks. Free/Basic/VIP account limits still apply when creating an invitation; prices remain 0/149000/259000 VND. Remove template-only tiers from web/admin/API/catalog/JPA using a new Flyway migration; keep account and transaction tiers.
2. An explicit click/tap loads the real source document, plays its original opening, then scrolls its real layers. CLOSED → LOADING → OPENING → OPENED → PREVIEWING; PAUSED, COMPLETED, RESETTING and ERROR are observable states. Never start scrolling while a cover opens. Preserve existing renderer/animations; no video or moving screenshot replacement.
3. One active card document across rails/catalog. Hover resumes only a previously opened card. Touch supports pause/resume; swipe/page scrolling never selects a template. Pause outside the viewport, on hidden tab/reduced motion/quick preview/navigation; release observers/listeners/frames on disposal. Manual progress remains possible with reduced motion.
4. Quick preview/detail render source content and retain actual template identity/classification/statistics. Use template artwork as cover poster, lazy mount interiors.
5. Using a template requires a verified login and server quota check before a personal local draft. Preserve selected template across existing email/Google sign-in; backend still authorizes creation, saving and publication. Do not invent Facebook support if absent.
6. Quick image replacement exposes all verified wedding-photo roles, including multiple couple photos per template and cover imagery. Known inpainted/repaired CineLove image sources are treated as couple photos; explicit decoration, QR and unverified assets stay outside the quick list. Retain IDs, masks, layout, crop and motion; existing individual editing remains available.
9. Every wedding template can configure gift QR accounts. When enabled on a template without a native gift element, the editor canvas shows a gift control and the guest preview shows the same gift entry after publication; QR settings remain editable from the editor.
7. Preserve existing responsive editor shell, quick text/couple/settings flows; compare available reference material before additional redesign. Missing prior CineLove screenshots/Master Prompts are an external input, never an excuse to replace invitation artwork.
8. Remove proven obsolete preview components/hooks/CSS and template tier code; preserve dynamically referenced media/fonts/templates. Run web/admin lint/typecheck/build, backend tests, meaningful preview/auth/photo regression and workspace integrity; record exact results and remaining limitations.

## Clarifications
The supplied correction document fully specifies plan/preview policy. CineLove reference screenshots were located in the workspace `ảnh/` directory and inspected as a contact sheet: fixed chrome, horizontal mobile tools, floating actions and bottom sheets. Preserve the incumbent Lovea palette, content and invitation artwork. Existing authentication supports Google, not Facebook; preserve current provider system.
