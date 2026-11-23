# Specification: Batch 43 — CineLove Template Layout & Interaction Fixes (Follow-up Round)

**Feature Branch**: `043-batch43-8templates-user-fixes`
**Status**: Completed

## Target Templates (7 Follow-Up Fixes + Baseline CL-065)
- `CL-105` (`thiep-cuoi-105`): Thiệp cưới hoa dại đồi cỏ
- `CL-089` (`thiep-cuoi-89`): Thiệp cưới sticker hoạt hình vui nhộn
- `CL-096` (`thiep-cuoi-96`): Thiệp cưới đỏ đô hồng đào chữ Hỷ tròn
- `CL-097` (`thiep-cuoi-97`): Thiệp cưới vòm hoa lam hoàng gia
- `CL-090` (`thiep-cuoi-90`): Thiệp cưới hoàng hôn thư pháp vàng nâu
- `CL-147` (`thiep-cuoi-147`): Thiệp cưới kem viền hoa nét chì
- `CL-160` (`thiep-cuoi-160`): Thiệp cưới cánh hoa chữ vàng Love You
- (`CL-065` `thiep-cuoi-65` remains preserved from prior pass)

## User Requirements & Root Causes

1. **`CL-105` (`thiep-cuoi-105`) — Timeline Alignment & Remove Pale-Green Overlays**:
   - *User Issue*: "phần text timeline vs icon không đồng đều và bỏ toàn bộ lớp phủ nền xanh nhạt đi".
   - *Root Cause*: Timeline icons (`aNrU4FfbYG`, `sdpPG_Y1Kn`, `1pOJTj0ll2`, `rAfn94HnXA`) had inconsistent authored sizes (`77..96 × 57..71`) and uneven vertical cadence vs labels (`0hXPQPqQ7h`, `C7SnOFBn8U`, `FPUljmXcga`, `MS1WecbpnD` at `left: 265px` with scroll `translateX(50px)`). Additionally, 9 `#e3eadb` `MaterialBox` blocks, 9 pale-green watercolor-wash `PhotoBox` PNGs, and 4 stray diagonal line `PhotoBox` nodes tinted/cluttered sections across the card.
   - *Fix*: Hide all 22 pale-green/stray nodes (except `[data-cl-dirty]`) in both `archivedTemplateRepairs.ts` and `templateLayoutCorrections.ts` (`#cl105-clean-layout`). Standardize timeline icons (`left: 124px, width: 78px, height: 56px`, `top: 6340/6440/6540/6640px`, `object-fit: contain`) and centered labels (`left: 294px, width: 122px, height: 46px`, `top: 6345/6445/6545/6645px`) marked `data-cl-static-cover="true"` and `is-revealed` so scroll animations never misalign them.

2. **`CL-089` (`thiep-cuoi-89`) — Restore "TẠI TƯ GIA NHÀ TRAI" Above Map**:
   - *User Issue*: "phần text 'tại tư gia nhà trai' bị mất rồi".
   - *Root Cause*: `node('q9ofQr_Oo6')` matched the inner `[data-node-id="q9ofQr_Oo6"]` wrapper rather than its `position: absolute` parent container, so map `q9ofQr_Oo6` never shifted down and visually overlapped `TeLvO063u3` (`"TẠI TƯ GIA NHÀ TRAI"`).
   - *Fix*: Update `node(id)` in `templateLayoutCorrections.ts` to resolve to `parentElement` when `[data-node-id]` is not `position: absolute` and `parentElement.style.position === 'absolute'` (keeping `clean(id)` checking `[data-cl-dirty]` on both raw and resolved element). Set `TeLvO063u3` (`top: 8432px + poemShift`, `z-index: 65`, `data-cl-static-cover="true"`, `opacity: 1`, `transform: none`) cleanly above `q9ofQr_Oo6` (`top: 8488px + poemShift`) and `rSKoplR4oM` (`top: 8790px + poemShift`).

3. **`CL-096` (`thiep-cuoi-96`) — Stop Guestbook Avatar Photo Flicker**:
   - *User Issue*: "phần ảnh ở phần khung 'sổ lưu bút' lúc ẩn lúc hiện cần fix lại".
   - *Root Cause*: `animationEngine.ts` re-hid `[data-transition-key]` inside `9bnysBCEMM` on scroll (`once: false` reset) whenever scrolled across the threshold.
   - *Fix*: Update `animationEngine.ts` `check()` so children/descendants inside `[data-cl-static-cover="true"]` remain static/revealed without cover reset (`node.closest('[data-cl-static-cover="true"]')`), mark `9bnysBCEMM`, `hNCRVo_Tl3`, and `P-IzWHXQU1` as static/revealed, and enforce `#cl96-guestbook-photo-lock` CSS + crimson-readable styling on `hNCRVo_Tl3`.

4. **`CL-097` (`thiep-cuoi-97`) — Fix Missing Content in Embedded Viewer & Gift Box Overlay**:
   - *User Issue*: "mất nội dung thiệp và bỏ phần lới nền phủ mờ phía sau hộp mừng cưới".
   - *Root Cause*: `heroOpeningMotion.ts` targeted `#root-page-container [data-transition-key]` specifically for `thiep-cuoi-97` and tagged nodes `data-cl-hero-animating="true"`, causing `animationEngine.ts` `revealElement()` to return early and leave 40/41 nodes stuck at `opacity: 0`. Also hiding `EyPxi2Q6me` exposed dark gray heading `Mv5fW6Qdcl` on dark blue background `0IbRnz5-jl`, and address `I13hy38VUk` sat too close to map `xqKnrhxWp4`.
   - *Fix*: Remove `thiep-cuoi-97` special selector in `heroOpeningMotion.ts` and remove `data-cl-hero-animating` early return in `animationEngine.ts` `revealElement()`. Mark `#root-page-container [data-node-id]` (except `EyPxi2Q6me`) static/revealed, hide `EyPxi2Q6me`, style `Mv5fW6Qdcl` in warm champagne `#f8ebd8` with shadow, and shift `xqKnrhxWp4` to `top: 1666px, height: 190px`.

5. **`CL-090` (`thiep-cuoi-90`) — Sunset-Harmonized Translucent Calendar**:
   - *User Issue*: "thiết kế lại phần lịch sao cho phù hợp vs background".
   - *Root Cause*: Calendar `ak0AanByZv` had an opaque `#8b2435` weekday pill with `#631717` text (low contrast) and a 0.94 opaque white box blocking warm sunset couple photo `0v9u26MOJu`.
   - *Fix*: Upgrade `followupCalendar['thiep-cuoi-90']` and `#cl90-calendar-polish` CSS to a warm translucent frosted glass panel (`rgba(255, 248, 238, 0.44)` / linear sunset tint with `backdrop-filter: blur(5px)`), cream pill strip (`rgba(255, 246, 234, 0.86)`) with deep burgundy `#6b1d24` text, and crisp soft halo around date numbers.

6. **`CL-147` (`thiep-cuoi-147`) — Restore All Guest-Side Options in RSVP Modal**:
   - *User Issue*: "cửa sổ xác nhận tham dự chỉ là nhà trai" (reporting the regression after the prior turn restricted `v-u14-TdBw` to only "Nhà trai", contradicting the user's requirement *"cửa sổ xác nhận tham dự phải là cả 2 nhà trai gái"*).
   - *Fix*: Restore all 3 radio options (`Nhà trai`, `Nhà gái`, `Cả hai nhà`) for `v-u14-TdBw` in `archivedTemplateRepairs.ts`.

7. **`CL-160` (`thiep-cuoi-160`) — Symmetrical Section Hierarchy & Clean RSVP Placement**:
   - *User Issue*: "phần ảnh và text phân bố và bố cục vị trí chưa cân xứng cần phải thiết kế lại".
   - *Fix*: Center hero `"Love You"` graphic `RoCpg65AVr`, equalize `INVITATION`/`WEDDING` baseline with centered flower `9vT-tkVN3i`, separate poem `3YgchlTrZd` above vinyl banner `YvYNO5or5e`, balance middle collage + countdown `i-o3EqIpAn` + centered wine bottle `jjQ41t4w8_`, scrub `&nbsp;` indentation, move RSVP heading `pHwedlYlxZ` cleanly below dark photo `aK2pRvPZK2` (`top: 7812px`) above form `nJiCI31msK` (`top: 7864px`), and balance footer with `8830px` canvas height.

## Acceptance Criteria
- `npx oxlint`, `npx tsc -b`, `npx vite build` pass with 0 errors.
- Real Chrome verification on BOTH `/preview/cl-thiep-cuoi-<slug>` and `/legacy/cinelove/cinelove.me/template/<slug>/preview.html?open=true` across `390×844` and `1280×800` passes DOM invariants and visual section review.