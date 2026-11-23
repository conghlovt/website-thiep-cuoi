# Feature Specification: Batch 34 — Audit, Root-Cause Fixes, and Production Convergence for 24 CineLove Templates

**Feature Branch**: `034-batch34-24templates-convergence`
**Created**: 2026-11-19
**Status**: Completed

## Scope (24 Target Templates)

1. `CL-102` (`thiep-cuoi-102`)
2. `CL-092` (`thiep-cuoi-92`)
3. `CL-071` (`thiep-cuoi-71`)
4. `CL-063` (`thiep-cuoi-63`)
5. `CL-088` (`thiep-cuoi-88`)
6. `CL-091` (`thiep-cuoi-91`)
7. `CL-085` (`thiep-cuoi-85`)
8. `CL-100` (`thiep-cuoi-100`)
9. `CL-072` (`thiep-cuoi-72`)
10. `CL-068` (`thiep-cuoi-68`)
11. `CL-103` (`thiep-cuoi-103`)
12. `CL-095` (`thiep-cuoi-95`)
13. `CL-058` (`thiep-cuoi-58`)
14. `CL-062` (`thiep-cuoi-62`)
15. `CL-076` (`thiep-cuoi-76`)
16. `CL-087` (`thiep-cuoi-87`)
17. `CL-067` (`thiep-cuoi-67`)
18. `CL-080` (`thiep-cuoi-80`)
19. `CL-104` (`thiep-cuoi-104`)
20. `CL-107` (`thiep-cuoi-107`)
21. `CL-098` (`thiep-cuoi-98`)
22. `CL-084` (`thiep-cuoi-84`)
23. `CL-083` (`thiep-cuoi-83`)
24. `CL-064` (`thiep-cuoi-64`)

Plus regression checks on `CL-042` (`thiep-cuoi-42`) and `CL-060` (`thiep-cuoi-60`).

## Findings & Root Causes Identified (Baseline)

### Shared Runtime & Component Root Causes
- **FR-01 (Background Video Autoplay & Loop)**: In `CL-062`, `PluginVideoBackground` (`IG6FZppuJj` `daynight.mp4`) is authored with `muted: false, loop: false`, causing Chrome autoplay policy to pause playback (`paused: true`). Standalone & embedded `installArchivedInteractions` must enforce `muted = true`, `playsInline = true`, `loop = true` and `play()` on background/particle `<video>` elements inside `[data-node-id]`.
- **FR-02 (Google Maps Locality Filtering & Emoji Cleanup)**: `extractCandidates` and `inferMapAddress` append adjacent decorative headlines/times (`"Cùng lưu lại khoảnh khắc đáng nhớ"`, `"WEDDING INVITATION"`, `"Vào Chủ Nhật - 14h00"`, `"Thánh lễ hôn phối Tại nhà thờ"`) and retain emojis (`💍✨` in `CL-076`) when `horizDist <= 180`. Must filter non-venue phrases, strip emojis, and only join secondary text when it carries a concrete venue/locality keyword.
- **FR-03 (Shifted `-crop-*.svg` `viewBox` Headers & Photo Watermarks)**: Several `sameDims: true` `-crop-*.svg` assets across `CL-092`, `CL-091`, `CL-085`, `CL-100`, `CL-072`, `CL-068`, `CL-103`, `CL-076`, `CL-067`, `CL-080`, `CL-104`, `CL-064` embed pre-cropped rasters under stale pre-crop `viewBox` coordinates; `CL-068` `df85daf03410f1ce6d5baa82.webp` contains a bottom-right `cinelove.me` remnant; all 390 unique rasters must be visually audited via contact sheets.
- **FR-04 (Opening Covers, Scroll Reveal & Hover Catalog)**: Verify all 7 opening-effect templates (`CL-102`, `CL-063`, `CL-088`, `CL-085`, `CL-100`, `CL-104`, `CL-098`) in both catalog hover (`inViewRatio >= 0.85`) and modal click-to-open.
- **FR-05 (Layout, Typography, Countdown, Calendar & Disc Clearance)**: Visually triage and resolve flagged overlaps, disc collisions (`CL-076`, `CL-080`, `CL-103`, etc.), countdown overlaps (`CL-064` `ZitGvkGtUn`/`kSo44WSTsl`), typos (`CL-080` `"wellcome"`, `CL-104` `"Tiêc"`), out-of-canvas boxes (`CL-104` `KtV_bNRCff`), and calendar legibility across all 17 calendar templates.

## Acceptance Criteria
1. All 24 templates pass production Chrome verification at `390×844` and `1280×800` (`0` console errors, `0` broken images, `0` horizontal overflow, `0` DOM brand leaks, `0` faint calendars, `0` hidden-after-sweep elements).
2. Catalog live hover preview passes `thumbOk: true`, `hasIframe: true`, `scrollTop > 15`, `inViewVisibleRatio >= 0.85`, `brokenImgs: 0` across all 24 + regression `CL-042`/`CL-060`.
3. Modal covers (`CL-102`, `CL-063`, `CL-088`, `CL-085`, `CL-100`, `CL-104`, `CL-098`, `CL-042`) render closed before click and open smoothly on click.
4. `CL-058` & `CL-062` background `<video>` elements load locally with `readyState >= 2` and active playback (`paused === false`).
5. `npx oxlint`, `npx tsc -b`, and `npx vite build` pass with `0` errors; scratch folders cleaned and `Remaining QA processes: 0`.

## Final Verification Results (Production Build)
- **Static Gates**: `npx oxlint` (`0` errors, `8` pre-existing warnings), `npx tsc -b` (`0` errors), `npx vite build` (`✓ built in 54.19s`).
- **Catalog Live Hover (`/mau-thiep/cinelove`)**: `26/26` passed (`24` Batch 34 + `CL-042`, `CL-060` with `thumbOk: true`, `hasIframe: true`, `scrollTop > 15`, `brokenImgs: 0`, `inViewVisibleRatio >= 0.85`).
- **Full Mobile (`390×844`) & Desktop (`1280×800`) QA**: `26/26` passed (`err=0`, `mobBroken=0`, `hOv=false/false`, `hidden=0/0`, `brandLeaks=[]`, clean Google Maps venue captions & links).
- **Video Autoplay (`CL-058`, `CL-062`)**: `CL-058` (`wedding-arch-seaside.mp4`) and `CL-062` (`daynight.mp4`, `snow.mp4`) verified with `readyState=4, paused=false, muted=true, loop=true`.
- **Opening Covers on `/thiep/:slug`**: `9/9` (`CL-102, 063, 088, 085, 100, 104, 098, 042, 060`) passed (`closedInitially=true`, `openerFound=true`, `openedOnClick=true`, `err=0`).
- **Interactive RSVP**: `9/9` tested templates (`CL-063, 088, 085, 104, 084, 072, 067, 098, 042`) passed (`rsvp=true`).
- **Cleaned Assets**: `30` `sameDims: true` shifted `-crop-*.svg` `viewBox` headers normalized; `8` photos (`df85daf03410f1ce6d5baa82.webp`, `25a15a8ce07a449a9f29b28c.png`, `27e03856a01faca9e300103b.webp`, `f61932890261854a6e369fa4.webp`, `5f6a662d16da096764f22d00.webp`, `e70aa9966200e47b51789be5.webp`, `504524acb4d1031ed6b7fa3a.webp`, `04d40be1120aea1d647aaa43.webp`) + `10` paired `-crop-*.svg` files cleaned and synced.
- **Visual Sign-Off**: All `34` settled section screenshots in `scratch/b34_final/` visually inspected and verified clean before scratch cleanup (`SUMMARY totalIssues = 0`).
