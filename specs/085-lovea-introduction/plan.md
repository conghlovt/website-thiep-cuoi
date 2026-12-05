# Implementation Plan: Trang giới thiệu Lovea

**Branch thực tế**: `feat/completed-covers-watermark-lovea-20261203` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)

**Input**: `specs/085-lovea-introduction/spec.md`. Feature context của Spec Kit là `085-lovea-introduction`; script báo tên feature này, không phải đã tạo/chuyển nhánh Git.

**Status**: Đã triển khai UI cục bộ theo yêu cầu tiếp theo; chưa xuất bản. Kết quả và phần còn mở ở verification.md/tasks.md.

## Summary

Tái cấu trúc HomePage tại `/` theo 13 vùng của ảnh tham chiếu và thương hiệu Lovea. Giữ kho mẫu, preview, editor, bản nháp và nội dung thiệp. Hình thiết bị chứa screenshot thật; video chưa có dùng preview thật. Hệ thiết kế ghi trong `frontend/DESIGN.md`, giữ nguyên tài liệu admin ở gốc.

## Technical Context

**Language/Version**: TypeScript và React 19 theo package hiện có.
**Primary Dependencies**: Vite, Tailwind CSS, React Router, Lucide hiện có; không thêm framework/animation library.
**Storage**: Không tạo database/persistence mới; giá/mẫu lấy từ service hiện có; trạng thái menu/FAQ/media ở UI.
**Testing**: build/lint hiện có, Chrome CDP harness `tests/layout-qa/chrome-harness.js`, visual/mobile/keyboard/reduced-motion/regression.
**Target Platform**: Web; 320/390/768/1024/1440px, zoom 200%.
**Project Type**: Marketing feature trong ứng dụng frontend hiện hữu.
**Performance Goals**: LCP ≤2,5s, CLS ≤0,1 trong bài đo mobile ghi điều kiện; không tải byte video trước thao tác. Chưa đo thiết kế mới.
**Constraints**: Không bịa số liệu, giữ tên/ngày mẫu; CSS không lan vào canvas/editor; không video nền autoplay.
**Scale/Scope**: Một trang chủ, header/footer công khai, 13 vùng, bốn mẫu đề xuất và hai video cần sản xuất; không thêm CMS/trang lịch sử công ty.

## Constitution Check

| Nguyên tắc | Cách đáp ứng | Kết quả kế hoạch |
|---|---|---|
| I. Domain clarity | Feature marketing riêng, HomePage tổ hợp section; không nhập admin | Đạt |
| II. Accessibility | AA, keyboard, tabular-nums cho số/giá; landing là Persuade, không áp giao diện admin | Đạt |
| III. Contract-driven state | Một nguồn giá/mẫu, media có trạng thái, không backend giả | Đạt |
| IV. Verification/workspace integrity | Tasks có build, visual, workspace verifier, regression; root docs/user changes giữ nguyên | Chưa thực thi UI mới |
| V. No scope creep | Không đổi dữ liệu thiệp, editor, backend/admin; thiếu media có fallback | Đạt |

Đã đối chiếu trước/sau thiết kế tài liệu, không cần ngoại lệ constitution. Không đánh dấu kiểm thử UI mới là đã đạt.

## Project Structure

### Documentation (this feature)

`spec.md`, `plan.md`, `research.md`, `media-plan.md`, `data-model.md`, `contracts/marketing-ui.md`, `quickstart.md`, `tasks.md`, `checklists/requirements.md`, ảnh/evidence và `current-render.json` trong `specs/085-lovea-introduction/`. PRODUCT/DESIGN riêng trong `THIEP_CUOI_ONL/frontend/`.

### Source Code (proposed — not created this phase)

```text
THIEP_CUOI_ONL/frontend/
  src/pages/HomePage.tsx
  src/components/layout/Header.tsx
  src/components/layout/Footer.tsx
  src/features/marketing/
    loveaMarketingData.ts
    loveaMediaManifest.ts
    LoveaHero.tsx
    LoveaCollections.tsx
    LoveaProductProof.tsx
    LoveaTrustAndHelp.tsx
    LoveaMediaDialog.tsx
  src/styles/lovea-marketing.css
  public/media/lovea/
THIEP_CUOI_ONL/tests/layout-qa/verify-lovea-home.cjs
```

**Structure Decision**: Tổ hợp section vào HomePage; data layer marketing chỉ tham chiếu nguồn hiện hữu. CSS giới hạn `.lovea-marketing`/component, không ghi đè `:root` hay style thiệp. Không tách ứng dụng hoặc dựng backend.

## Phase 0 — Research

Đã xem render hai viewport, logo navigation, ảnh sau lazy-load, nguồn giá/mẫu và media lựa chọn. Giữ phong cách người dùng đã chỉ định bằng ảnh; không mở vòng chọn thẩm mỹ khác. Nguồn bằng chứng trong `research.md`; trạng thái tài nguyên trong `media-plan.md`. Các đầu vào chưa có như rating/video/logo chuẩn có fallback rõ, không tạo giả.

## Phase 1 — Design and Contracts

Mô hình nội dung tại `data-model.md`, UI contracts tại `contracts/marketing-ui.md`, nghiệm thu tại `quickstart.md`. Không cần API mới. Media gate trước xuất bản: vector logo chuẩn, quyền quảng bá ảnh, screenshot editor, V01/V02 nếu muốn dùng video. Bản chỉ có preview thật vẫn phải hoạt động độc lập.

## Phase 2 — Proposed implementation order

1. Manifest media, kiểm chứng copy và CSS/font isolation.
2. Header/logo + hero và collection đúng ID.
3. Lợi ích/editor/tính năng/quy trình.
4. Giá một nguồn, trust/guide/FAQ và CTA/footer.
5. Media dialog khi có video; fallback không phụ thuộc dialog.
6. Visual, keyboard, performance, regression, build/lint, workspace verifier và cập nhật Graphify.

## Complexity Tracking

Không có ngoại lệ constitution, dependency hoặc persistence mới. Video là tài nguyên sản xuất theo điều kiện; không tạo file giả để hoàn thành giao diện.
