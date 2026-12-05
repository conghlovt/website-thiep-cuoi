# Feature: Lovea cinematic catalog opening

User source: brief.vi.md and supplied inline reference image (1774x887; requested review at1728x864).
Scope: /mau-thiep header variant, hero, query input, quick filters, eight categories and filter row. Existing grid, preview coordinator, canonical assets, APIs and other pages are preserved.

## User stories
US1 (P1): As a visitor I see the burgundy-to-ivory cinematic stationery scene from the reference, with native readable heading and working controls, so I can explore wedding templates.
Acceptance: transparent header, two-line italic ivory/gold heading, velvet/light, photograph/envelope/gold seal/ivory rear card/ribbon/flowers, lower-left filmstrip, floating eight-category panel and real count.
US2 (P1): As a visitor I search by accented/unaccented name/code/style, combine categories/color/effect/sort, clear and navigate history without losing typing focus or valid filters.
Acceptance: Enter and submit work, clear works, quick chips set actual category, query params persist and pagination resets, metadata-driven options/count, existing information/demo/select callbacks remain functional.
US3 (P2): As a phone/keyboard/reduced-motion user I can use the same controls without blocked text, scrolling or input.
Acceptance: real layout at1728/1440/1280/820/390/360, 44px targets, one H1, focus, native selects, horizontal category scrolling only, no body overflow, reduced decorative motion off, offscreen/hidden cleanup.

## Requirements
FR01 Reference controls layout/colors/materials; graphic assets separate from HTML UI. No full screenshot used as page background.
FR02 User authorizes a composite illustration for right-hand objects if separate assets are unavailable. Generate original bitmap materials; no UI/text baked into assets. Mark decorative photo as illustration, never bind it to an unrelated template demo.
FR03 Eight categories retain order: all, romantic, floral, artistic, modern, luxury, traditional, minimalist; labels and available enum values from existing catalog. Icons match reference.
FR04 Colors/effects/count from actual wedding data; existing sorting options only. URL state stays compatible.
FR05 Header transparent only on exact /mau-thiep, switches to ivory on scroll without changing height; logo/login/create/mobile-menu destinations keep current behavior.
FR06 Motion limited to graphic layers; controls remain fixed and usable during entrance; no scroll hijack. Respect reduced motion and pause offscreen/hidden.
FR07 Preserve all current157 templates and instant card previews; no backend/data/admin modifications or unsolicited commit/branch reset.
FR08 Validate actual render and interactions; build/lint/workspace check; document limits instead of claiming pixel-perfect or universal60FPS without evidence.

## Clarifications
No essential input missing: the user supplies the complete direction, exact content, scope, asset-generation permission and acceptance criteria. Retain existing product identity/functions. Supplied image exists in chat, not as an accessible local image file; use its measured proportions and explicit brief for direct visual comparison, do not manufacture a numeric pixel-diff claim.

## Success criteria
SC1 All named art/DOM/control regions appear at reference proportions on desktop; UI is real HTML.
SC2 Functional search/category/filter/history/information/demo tests pass without console exceptions.
SC3 Responsive/reduced-motion/keyboard checks pass and source/card geometry outside scope is unchanged.
SC4 Build/lint pass; pre-existing unrelated workspace failures are disclosed; Graphify refreshed.
