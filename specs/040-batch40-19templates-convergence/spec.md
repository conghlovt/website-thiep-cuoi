# Specification: Batch 40 — 19 CineLove Event/Birthday/Yearbook/Graduation/Housewarming/Year-End Templates & Shared Runtime Convergence

**Feature Branch**: `040-batch40-19templates-convergence`
**Status**: In Progress

## Target Templates (19)
- **Yearbook / Kỷ yếu (2)**: `CL-111` (`thiep-ky-yeu-1`), `CL-112` (`thiep-ky-yeu-2`)
- **Birthday / Sinh nhật & Thôi nôi (6)**: `CL-121` (`thiep-sinh-nhat-02`), `CL-154` (`thiep-sinh-nhat-03`), `CL-155` (`thiep-sinh-nhat-04`), `CL-167` (`thiep-sinh-nhat-07`), `CL-168` (`thiep-sinh-nhat-08`), `CL-169` (`thiep-sinh-nhat-09`)
- **Housewarming / Tân gia (2)**: `CL-171` (`thiep-tan-gia-1`), `CL-172` (`thiep-tan-gia-2`)
- **Year-End Party / Tất niên (4)**: `CL-174` (`thiep-tat-nien-2`), `CL-175` (`thiep-tat-nien-3`), `CL-176` (`thiep-tat-nien-4`), `CL-177` (`thiep-tat-nien-5`)
- **Graduation & Reunion / Tốt nghiệp & Họp lớp (5)**: `CL-180` (`thiep-tot-nghiep-2`), `CL-181` (`thiep-tot-nghiep-3`), `CL-182` (`thiep-tot-nghiep-4`), `CL-183` (`thiep-tot-nghiep-6`), `CL-184` (`thiep-tot-nghiep-7`)

## Baseline Audit Findings
1. **Branded / Watermarked Image Assets (7 sources)**:
   - `CL-174` catalog thumbnail (`templates/assets/2492ea48-836f-4129-bb28-8f22d52495d2/56462d22-e024-4ad8-a61a-212f7b8a7477.png`): contains `"Tập đoàn Công nghệ CineLove"` and `"Nhà hàng CineLove Restaurant"` on dark crimson backdrop.
   - `CL-177` catalog thumbnail (`templates/assets/6b6cddd9-5357-49f4-8708-d9d48c8e00b2/8bd2bcc5-c0cb-4fb4-a2dd-b8fe4f9c4c11.png`): contains `"Cinelove trân trọng kính mời"` and `"Tầng 2, Trung tâm sự kiện CineLove"` on parchment card.
   - `CL-175` (`thiep-tat-nien-3`) 5 showcase assets containing `"CineLove"` / `"Cine Love"` brand text and residual AI watermark smudges:
     - `87da1662-2ed4-4bb9-a8a3-06f668a5f4d5` (+ `crop=0,0,1280,1280` SVG): pink square logo reading `"Cine Love"`.
     - `0567f5ae-efe3-4859-a4b5-43ecf11a1b6f` (`0cc6fab03d106051bde5eb4d.webp`): top smudge + `"Cine Love"` / `"Cinelove"` in 3D review card.
     - `bd68a481-f64b-470e-a17c-b71ecfd5c13b` (`24dfa1f92b03071be7e6eb30.webp`): bottom URL smudge + `"CINELOVE"` / `"Cinelove"` in review screenshots.
     - `a6a267d3-1ac9-4d21-a5ff-acdd76f22a87` (`e78da751593de0eb567adfe1.webp`): top-left `[c] Cinelove`, bottom popup `"CineLove"`, and bottom watermark smudge.
     - `cc37bc00-b1f4-4676-bf70-c3afc0192149`: `"CineLove"` in step 1 and bottom-right popup preview.
2. **Per-Template Layout, Typography, Calendar, Countdown & Theme Contrast**:
   - **Calendars (`PluginCalendar`)**:
     - `CL-121` (`dGX28UCIiR`, `opacity: 0.45`) and `CL-155` (`aAfymUQ5D2`, `opacity: 0.71`) have low opacity and lack `T2..CN` weekday headers.
     - `T2..CN` weekday headers missing on `template-three` calendars in `CL-121`, `CL-154` (`U9A8Se3QWn`), `CL-155`, `CL-169` (`P1h3S7hRfx`), `CL-171` (`VZvFnsvOZv`), `CL-172` (`PVF4hcQ0l0`), `CL-175` (`0twrDqY4yP`), `CL-176` (`sBv4YbnXGt`), `CL-180` (`EjG8Rtj0IN`).
   - **Horizontal Overflows (`ovX`) & Text Collisions**:
     - `CL-112`: `R-uqJIf2Yi` (`"24"`) bounding box overlaps `P5hvgI0wP5` (`"THÁNG 05"`), `FU16nasLrZ` (`"NĂM 2026"`), `1VtCJ4Y5FJ` (`"CHỦ NHẬT"`).
     - `CL-155`: `b8vuZQwxmJ` (`"☀️"`) overlaps first line of `8jLM88zA2K`; right-column labels `V7w9XJM4it`, `lZqIqCHovx`, `aHTPLu_IKK`, `ZGetu1g4gH` sit at `L=447.6, W=52.8`.
     - `CL-169`: `eZTuIqYltQ` (`L=59.5, W=475`) and `-P9jL414aW` (`L=222.6, W=413`) overflow right canvas edge (`ovX`); vertical countdown `T-v4fiJdhM` needs frosted pill styling.
     - `CL-171`: `n63eYYZ01T` (`L=-8, W=480`) slightly negative left.
     - `CL-172`: `qOobNvfhWO` (`"Căn Hộ Chung Cư The Matrix One"`) and `P8RziY_enX` (`"Chỉ Đường"`) touch vertically.
     - `CL-174`: `YfWNH1LWqm` (`L=-173.7, W=480`, `"logo"`) overflows left (`ovX`); 2-line `"GRAND PALACE RESTAURANT"` (`X_1cLYqhUy`) collides with `"48 LÊ VĂN LƯƠNG, TP HÀ NỘI"` (`c-IrwAi_5C`); `eyDZrwTOgP`, `-mSlBCK55C`, `WG4DAhTwrV`, `ttArX0T4vK`, `ypXog4CXOp` (`L=33, W=475 -> R=508`) exceed 500px width.
     - `CL-175`: `5ujFvFMO6G` (`L=62.45, W=448.8`) overflows right (`ovX`); `AIwT3BbOh6` (`"THỨ TƯ"`) & `U2r38M6waK` (`"17H00"`) overlap; `-RYGxZHdUS` renders broken URL `"https://Grand Palace"`; hidden credit `Wm-d8lwove`.
     - `CL-176`: multi-`&nbsp;` runs in `EBXEE9z-iY` and `vF_PRd9rdM`.
     - `CL-177`: credit node `9b1Y3iYp1t` (`"Thiết kế thiệp online tại ZenLove.Me"`).
     - `CL-182`: `MM5eYU8QPk` (`L=-13.5`) and `CX1oD3AtWK` (`L=-20.7`) overflow left (`ovX`); `AGsc67Tm9o` (`L=325.7, W=181`) exceeds 500px right edge.
   - **Motion Choreography**:
     - Add all 19 slugs to `extraSlugs` and `depthSlugs` in `templateLayoutCorrections.ts` so `Layer 0 -> 1 -> 2 -> 3` depth ordering and layout corrections execute in both React viewer and standalone HTML.

## Acceptance Criteria
- Zero `cinelove.me` / `ZenLove` watermarks or brand leaks across all 19 templates and catalog thumbnails; `restored/` directory untouched.
- Depth-ordered Motion Choreography (`Layer 0 -> 1 -> 2 -> 3`) across all 19 templates with `hiddenAfterScroll === 0`.
- Zero `ovX`, zero `nbsp` gaps, zero text overlaps, readable contrast and complete `T2..CN` weekday headers on all calendars, styled countdowns, working RSVP demo guard.
- Pass `verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`, and full Chrome production verification (`390×844` & `1280×800`).
