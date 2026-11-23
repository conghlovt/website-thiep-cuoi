# Specification: Opening Effect Classification Across 277 Templates

**Feature Branch**: `045-opening-effect-classification`
**Status**: Completed

## Problem
`fullTemplateCatalog.json` previously marked `hasEnvelope: true` across all 277 templates indiscriminately, whereas inspecting actual archived HTML/config assets across CineLove (188) and Chung Đôi (89) shows:
- **129 templates with an opening effect**:
  - **89/89 Chung Đôi**: All use the envelope cover (`invite-envelope` / `"Phong bì mở thiệp"`).
  - **40/188 CineLove**:
    - 12 phong bì (`thiep-cuoi-41, 42, 44, 48, 53, 85, 116, 117, 118, 141, 150, 159`) -> `"Phong bì mở thiệp"`
    - 7 cửa trượt (`thiep-cuoi-25, 114, 115, 124, 127, 144, 145`) -> `"Cửa trượt mở thiệp"`
    - 6 rèm/thiệp mở (`thiep-cuoi-43, 56, 60, 102, 134, thiep-cuoi-tone-xanh`) -> `"Rèm mở thiệp"`
    - 11 khung ảnh/SLR (`thiep-cuoi-63, 73, 88, 97, 98, 100, 119, 123, 138, 143, 161`) -> `"Thiệp mở khung ảnh"`
    - 2 màn hình iPhone (`thiep-cuoi-61, 69`) -> `"Màn hình iPhone"`
    - 1 photobooth (`thiep-cuoi-99`) -> `"Photobooth mở màn"`
    - 1 ảnh động (`thiep-cuoi-104`) -> `"Ảnh động mở màn"`
- **148/188 CineLove templates without an opening effect**: `hasEnvelope: false`, `openingEffectLabel: ""`.

## Acceptance Criteria
1. `fullTemplateCatalog.json` accurately sets `hasEnvelope` and `openingEffectLabel` for all 277 templates.
2. `/mau-thiep` chooser displays accurate `Đã có hiệu ứng mở` / `Chưa có hiệu ứng mở` counts per collection (`40 / 148` for CineLove, `89 / 0` for Chung Đôi).
3. `/mau-thiep/:collection` provides working `Tất cả` / `Đã có hiệu ứng mở` / `Chưa có hiệu ứng mở` filter pills synced with `?opening=with|without` and preserves style/tier/search state.
4. `TemplateCard` and `InvitationDemoModal` display clear opening-effect status badges.
