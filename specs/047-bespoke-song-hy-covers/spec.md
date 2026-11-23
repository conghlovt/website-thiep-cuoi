# Specification: Pilot Bespoke Traditional Double-Happiness Entry Covers (`CL-083` & `CL-164`)

**Feature Branch**: `047-bespoke-song-hy-covers`
**Status**: Completed (Pilot 2/10 — awaiting user review before remaining 8 templates)

## Problem
Templates in the **Truyền thống & Á Đông -> Chữ Hỷ truyền thống (`TRAD_SONG_HY`)** category with **Đỏ Son (`DO_HY`)** and **Nâu & Cam (`NAU_CAM`)** palettes previously lacked animated opening covers on 10 CineLove templates (`CL-003`, `CL-015`, `CL-017`, `CL-049`, `CL-075`, `CL-083`, `CL-084`, `CL-087`, `CL-096`, `CL-164`). Before rolling out covers across all 10 templates, the user requested building a 2-template pilot styled specifically after each template's own design aesthetic and palette, showing both the **inviter names** (Cô dâu & Chú rể) and **recipient guest name** (`Kính mời`).

## Scope (Pilot — 2 Templates)
1. **`CL-083` (`thiep-cuoi-83` — Đỏ Son `DO_HY`)**:
   - Style: **Cửa trượt mở thiệp (`SLIDING_DOOR`)** styled after `CL-083`'s crimson brocade panels, golden geometric side borders, red lanterns, square rounded-corner gold-rimmed `囍` seal, couple names (`Lê Quốc & Nguyễn Nhi`), date (`Thứ Hai · 16h30 · 30.11.2026`), and dynamic guest name (`?khach=` / `?guest=`).
2. **`CL-164` (`thiep-cuoi-164` — Nâu & Cam `NAU_CAM`)**:
   - Style: **Phong bì mở thiệp (`ENVELOPE`)** styled after `CL-164`'s autumn sand-beige `#C5AE91` & burnt sienna brown `#712804` palette, metasequoia golden foliage accents, cream seal badge with `囍`, dynamic guest name, and couple names (`Minh Khang & Ngọc Anh` or live editor overrides).

## Acceptance Criteria
1. Both `CL-083` and `CL-164` render their bespoke cover cleanly across `/thiep/:slug?khach=...`, `InvitationDemoModal`, and `CineLoveFeedPreview`, and dismiss cleanly in card hover preview (`TemplateCardLivePreview mode="card"`).
2. Clicking the seal / envelope / pressing Enter/Space smoothly animates open and reveals the underlying invitation (`data-cl-cover-open="true"`), while `?open=true` skips directly to opened state.
3. All text injected from query params (`?khach=`, `?guest=`, `?to=`) uses `.textContent` (XSS-safe) with character clamping.
4. `fullTemplateCatalog.json` reflects `CL-083` (`Cửa trượt mở thiệp`) and `CL-164` (`Phong bì mở thiệp`).
5. Visual screenshots at mobile (`390×844`) and desktop (`1280×800`) are verified and presented cleanly to the user for approval.
