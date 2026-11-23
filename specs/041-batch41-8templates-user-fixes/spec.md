# Specification: Batch 41 — 8 User-Reported CineLove Template Fixes

**Feature Branch**: `041-batch41-8templates-user-fixes`
**Status**: In Progress

## Target Templates (8)
- `CL-127` (`thiep-cuoi-127`): Thiệp cưới đỏ đô váy voan dài
- `CL-144` (`thiep-cuoi-144`): Thiệp cưới bảng Just Married dải đỏ
- `CL-115` (`thiep-cuoi-115`): Thiệp cưới xanh olive studio tối giản
- `CL-151` (`thiep-cuoi-151`): Thiệp cưới phong bì rêu hoa trắng
- `CL-164` (`thiep-cuoi-164`): Thiệp cưới mùa thu lá vàng chữ Hỷ
- `CL-045` (`mau-den-trang`): Đen trắng
- `CL-132` (`thiep-cuoi-132`): Thiệp cưới đồi cỏ xanh chữ Love
- `CL-137` (`thiep-cuoi-137`): Thiệp cưới vườn xanh tung cánh hoa

## Root Cause Findings & Required Fixes
1. **`CL-127`, `CL-144`, `CL-115` (Opening wax seal & tap hint centered)**:
   - `sourceOpening.ts` set `.canvas-sliding-door__seal` transform to `'none'` when closed (`open=false`), overriding CSS `translate(-50%, -50%)` and shifting the wax seal down/right off the center seam.
   - `CL-127` `.canvas-sliding-door__tap-hint` sat at `bottom` colliding with the Detail Modal wish bar (`"Gửi lời chúc..."`) and wrapped onto two lines.
2. **`CL-151` (`95XdUA15tN` RSVP modal dual sides)**:
   - `95XdUA15tN` had `enableGuestSide: false` in source metadata, so the RSVP modal omitted Nhà trai / Nhà gái choice.
   - Fix in `archivedTemplateRepairs.ts` (`openRsvpDialog`) to always render explicit `"Nhà trai"` / `"Nhà gái"` / `"Cả hai nhà"` selection for `95XdUA15tN`.
3. **`CL-045` (`mau-den-trang` missing music)**:
   - Source archive omitted `audioKey` / `<audio>` tag (same family as `phong-bi-do`).
   - Inject local fallback wedding MP3 (`/legacy/cinelove/_external/assets.cinelove.me/mp3/5ec93b83-af0e-467b-8e2f-0209295fe912.mp3`) in `applyC42Presentation`, bind dynamic `getAudioEl()` lookup in `legacyTemplatePreparation.ts`, and update `hasMusic: true` in `fullTemplateCatalog.json`.
4. **`CL-164` (`thiep-cuoi-164` text covered by photos, readability & bottom RSVP gap)**:
   - `"Welcome To Our Wedding"` overlapped photo `4elQ9XGNKP`, `"SAVE THE DATE"` touched adjacent photos, text beside `dShB5Bab1G` overflowed right, faint gold/taupe copy lacked contrast, `"Thiết kế thiệp online tại cinelove.me"` leaked, and `"Gửi xác nhận"` had excessive gap before footer text.
5. **`CL-132` (`thiep-cuoi-132` text-photo symmetry & overlap)**:
   - Hero couple names lacked symmetry, `"Wed"` + `"ding"` and `fyCfOcpWB0` collided with photos `Bt67HrlNB4` / `fq3I6Ir3VZ`, `_I-cUR0aYT` & `"Đ & C"` overlapped `Qj8VEc2pVq`, section header pairs misaligned, and `"SAVE THE DATE"` crowded `"Thanks"`.
6. **`CL-137` (`thiep-cuoi-137` missing motion choreography)**:
   - All 47 transition nodes used uniform `fade-in` with 4 key portraits set `effectEnabled: false`.
   - Add per-template directional choreography (`zoom-in`, `slide-left`, `slide-right`, `slide-up`, `fade-in`) in `animationEngine.ts`, gentle ambient floating on petal/floral stickers, and standalone scroll-reveal motion upgrades in `templateLayoutCorrections.ts`.

## Acceptance Criteria
- `CL-127`, `CL-144`, `CL-115`: wax seal centered within `<= 2px` of door center in Detail Modal, mobile preview, and standalone HTML; `CL-127` tap hint 1 crisp centered line above modal wish bar.
- `CL-151`: RSVP modal displays both `"Nhà trai"` and `"Nhà gái"` selectable options alongside `"Cả hai nhà"`, with demo guard active.
- `CL-045`: `<audio>` loads local MP3 (`readyState >= 1`), toggles cleanly on `#audio-control-wrapper` click.
- `CL-164` & `CL-132`: zero text overlapped by photos, zero `ovX`, zero brand leaks, balanced typography contrast and spacing (verified visually via strip screenshots).
- `CL-137`: directional motion bound and revealed cleanly (`hiddenAfterScroll === 0`, ambient petal float active).
- Static checks (`verify-clean-images.mjs`, `verify-source-configs.mjs`, `oxlint`, `tsc -b`, `vite build`) and Chrome QA (`390×844`, `1280×800`, standalone, modal) pass.
