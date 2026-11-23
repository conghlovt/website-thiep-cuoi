# Feature Specification: Batch 33 — Audit, Root-Cause Fixes, and Production Convergence for 24 CineLove Templates

**Feature Branch**: `033-batch33-24templates-convergence`
**Created**: 2026-11-19
**Status**: Completed

## Scope (24 Target Templates)

1. `CL-009` (`thiep-cuoi-9`)
2. `CL-024` (`thiep-cuoi-24`)
3. `CL-037` (`thiep-cuoi-37`)
4. `CL-054` (`thiep-cuoi-54`)
5. `CL-114` (`thiep-cuoi-114`)
6. `CL-032` (`thiep-cuoi-32`)
7. `CL-022` (`thiep-cuoi-22`)
8. `CL-033` (`thiep-cuoi-33`)
9. `CL-035` (`thiep-cuoi-35`)
10. `CL-029` (`thiep-cuoi-29`)
11. `CL-013` (`thiep-cuoi-13`)
12. `CL-026` (`thiep-cuoi-26`)
13. `CL-081` (`thiep-cuoi-81`)
14. `CL-027` (`thiep-cuoi-27`)
15. `CL-101` (`thiep-cuoi-101`)
16. `CL-069` (`thiep-cuoi-69`)
17. `CL-025` (`thiep-cuoi-25`)
18. `CL-079` (`thiep-cuoi-79`)
19. `CL-070` (`thiep-cuoi-70`)
20. `CL-075` (`thiep-cuoi-75`)
21. `CL-066` (`thiep-cuoi-66`)
22. `CL-106` (`thiep-cuoi-106`)
23. `CL-074` (`thiep-cuoi-74`)
24. `CL-073` (`thiep-cuoi-73`)

Plus regression checks on `CL-042` (`thiep-cuoi-42`) and `CL-060` (`thiep-cuoi-60`).

## Findings & Root Causes Identified

### Shared Runtime & Component Root Causes
- **FR-01 (Catalog Hover on Fullscreen Opening-Effect Templates)**: `TemplateCardLivePreview` (`mode === 'card'`) previously called `restoreEnvelope(doc)`, leaving fullscreen covers (`sliding-door` on `CL-114`, `intro-page` on `CL-069`, `invitation-card` on `CL-073`) closed while `animationEngine` gated scroll reveals whenever `hasClosedFullscreenCover(doc)` was true — yielding `inViewVisibleRatio: 0`. In `mode === 'card'`, fullscreen opening overlays must be immediately dismissed while preserving `mode === 'detail'` closed covers and click-to-open transitions.
- **FR-02 (Scroll Reveal Responsiveness & Fast-Scroll Hardening)**: Raising the reveal viewport threshold (`0.88`, `rootMargin: '0px 0px -8% 0px'`, `threshold: 0.05`), compressing extreme stagger delays (`> 0.45s`) and sluggish durations (`> 1.05s`), and revealing whenever `position.top <= boundary` (`animationEngine.ts`) ensures fast-scrolled elements and lower-third sections reach full visibility (`hiddenAfterSweep: []` on both mobile and desktop).
- **FR-03 (Brand Watermark Scrubbing & Crop SVG Alignment)**: `stripCineLoveTextNodes` and `scrubBrand` strip both `cinelove` and `zenlove` brand text (`CL-081` `fhwNWK_E2p`). Fourteen local raster assets (`CL-066` ×5, `CL-106`, `CL-025`, `CL-032`, `CL-070`, `CL-075`, `CL-009`, and `CL-074` ×3 wall-zone defects including `cinelove.me` on `2274f5e6c76f2440f7d3a1b7.webp`) were cleanly retouched via localized compositing/inpainting without altering faces or framing, paired `-crop-*.svg` files were rebuilt, and 20 already-cropped `-crop-*.svg` files with pre-crop shifted `viewBox` offsets (`CL-101`, `CL-069`, `CL-070`, `CL-075`, `CL-066`, `CL-106`, `CL-074`) were normalized to `0 0 <iw> <ih>` so all photos render cleanly inside their frames. (Note: original stock photography studio bottom/sky stamps such as `YUANHUA STUDIO` on `CL-074` and `BEIYUSTUDIO` on `CL-029` remain outside automated bulk removal when `gemini-3.1-flash-image` hit 429 quota cooldown.)
- **FR-04 (Google Maps Locality & Standalone Slug Timing)**: Reading `source.slug` directly in `installArchivedInteractions` (before `applySourceTemplate` writes `data-source-template`) ensures `CL-013` (`Xqh3d_dEqK`) resolves to `"Khách sạn Hà Nội Daewoo, Phố Kim Mã, Ngọc Khánh, Ba Đình, Hanoi, Vietnam"` in both embedded preview and `.toString()` standalone export, and `hasConcreteLocality` recognizes `"52 Miếu Đầm"` (`CL-025`) as a full Hanoi venue address.

### Per-Template Polish (`applyC42Presentation` in `archivedTemplateRepairs.ts`)
- `thiep-cuoi-81`: Hide `zenlove.me` credit node `fhwNWK_E2p`.
- `thiep-cuoi-33`: Prevent music disc overlap on `qdvLGIFlmz`, shift vertical poem + photo strips left so `"Hạnh"` (`zloaf2TRzb`) never clips, and render calendar `Ol53qeOFxL` at `opacity: 1` with frosted card contrast.
- `thiep-cuoi-13`: Render calendar `wn7NkNV5h9` at `opacity: 1` with high-contrast warm cream backing (`#cl-c13-calendar-polish`) and ensure `Xqh3d_dEqK` resolves to Daewoo Hotel via `source.slug`.
- `thiep-cuoi-32`: Prevent music disc overlap on top bar (`yQsUXYIAQM`), reposition calendar/countdown backdrop (`hGo3mUYM08`, `lUgL6H8J8-`, `lIzcD16-jF`) below the couple's faces with crisp contrast.
- `thiep-cuoi-22`: Separate `"☆ Đã Xem"` icon (`1T_lsemHSf`) from text (`gG6EK3pbhq`), center `"Thời gian"` / `"Địa điểm"` labels inside their badges, and clean spacing above the map.
- `thiep-cuoi-75`: Clear music disc for top-right `"WELCOME / TO / OUR WEDDING"`, add a subtle translucent dark scrim on transparent white calendar `sSSTgaPhSs`, and add clearance above map `3jwPmUNvAY`.
- `thiep-cuoi-79`: Prevent script couple name horizontal clipping (`fXQn4FQ2au`, `FuFKa5cvf-`, `dp5oo6_lhf`, `tukBUFJNx9`).
- `thiep-cuoi-26`: Set `whiteSpace: 'nowrap'` on `x0T5DpMEuF` (`Save The Date`, `left: 10px`, `width: 182px`, `20.5px`), center divider `|` (`sOE5s3mX7S`), and clear music disc on top-right couple name `ZGD8Kl5vmT` (`20px`) so `"Save The Date"` never wraps onto `"Thiệp cưới"`.
- `thiep-cuoi-9`: Add subtle text shadow on hero bottom poem `Qb84XWL24Q` over sunlit grass.
- `thiep-cuoi-74`: Keep `"our / sweet / day"` descenders unclipped (`overflow: visible`, `height: auto`).

## Acceptance Criteria & Final Verification Summary
1. All 24 templates load in real Chrome production (`vite preview`) at `390×844` and `1280×800` with `0` console errors, `0` broken images, `0` horizontal overflow, `0` faint calendars, and `hiddenAfterSweep: []`.
2. Catalog live hover preview (`/mau-thiep/cinelove`) passes `thumbOk: true`, `hasIframe: true`, `scrollTop > 15`, `inViewVisibleRatio >= 0.85`, and `brokenImgs: 0` across all 24 templates plus regression `CL-042` & `CL-060`.
3. Opening covers in `InvitationDemoModal` (`CL-114`, `CL-069`, `CL-073`, `CL-042`, `CL-060`) render closed covers with `brokenImgs: 0` and open cleanly on click.
4. Interactive RSVP tests (`CL-054`, `CL-101`, `CL-069`, `CL-073`) accept input/radio/select changes and trigger the demo submission notice; Google Maps fallback links verify exact addresses for `CL-013` and `CL-025`.
5. `npx oxlint` (0 errors, 8 pre-existing warnings), `npx tsc -b` (0 errors), and `npx vite build` (`22.67s`, exit 0) succeed; all temporary `b33_*` scratch directories removed and `Remaining QA processes: 0`.
