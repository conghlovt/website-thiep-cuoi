# Implementation Plan: Khôi Phục Template Và Hoàn Thiện Trải Nghiệm Cuộn & Animation

**Branch**: `001-restore-templates-fix-regression` | **Date**: 2026-11-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-restore-templates-fix-regression/spec.md`

## Summary

Triển khai 4 quyết định kỹ thuật đã thống nhất:
1. Ẩn hoàn toàn 2 thanh cuộn (desktop & mobile) bằng CSS cross-browser chuẩn (`scrollbar-width: none`, `::-webkit-scrollbar { display: none }`), bảo toàn 100% cảm ứng vuốt và con lăn chuột.
2. Tự động tính toán đáy nội dung và cắt khít khoảng trắng thừa ở chân trang thiệp cưới (+ 50px đệm dưới).
3. Đặt mốc kích hoạt hiệu ứng cuộn chính xác tại 1/3 chiều cao màn hình (`rootMargin: '0px 0px -30% 0px'`, threshold 0.15).
4. Xây dựng bộ hiệu ứng xuất hiện đa dạng: Nền tảng Option B (kế thừa 100% `data-transition-key` gốc từ file zip) kết hợp Option A có điều kiện (tự động phân phối hướng thông minh: trái bay từ trái, phải bay từ phải, ảnh cưới zoom nở nhẹ, tiêu đề trượt từ dưới lên).

---

## Technical Context

**Language/Version**: TypeScript 5.6+, React 19 / Vite 8, Modern CSS3
**Target Platform**: Mobile (320px - 414px), Tablet (768px), Desktop (1024px - 1440px)
**Primary Files**:
- `frontend/src/features/invitation/templateDomSync.ts`
- `frontend/src/features/invitation/cineLoveFeedLayout.css`
- `frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts`
- `frontend/src/features/invitation/CineLoveFeedPreview.tsx`

---

## Phase 1: Technical Architecture & Contracts

### 1. Scrollbar Hidden Engine (`FR-004`)
- Container ngoài (`.feedLayout_stage__zQjhY`, `.feedLayout_cardRow__36Grw`, `.feedLayout_card__Nx6Wg`):
  ```css
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
  ```
  ```css
  &::-webkit-scrollbar {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
  }
  ```
- Tài liệu bên trong iframe (`html`, `body`, `[data-autoscroll-root]`, `[class*="customScroll"]`, `.pc-content`):
  Áp dụng cùng bộ quy tắc CSS ẩn thanh cuộn để người xem hoàn toàn không thấy bất kỳ vạch cuộn nào.

### 2. Auto-Trim Canvas Height Engine (`FR-006`)
- Trong `cleanTemplateWatermarks` và `preventTextCollisions`:
  Quét toàn bộ phần tử có thể hiển thị trong `#root-page-container`.
  `const maxBottom = Math.max(...nodes.map(n => n.offsetTop + n.offsetHeight));`
  Nếu `maxBottom > 500`:
  `#root-page-container.style.height = `${Math.ceil(maxBottom + 50)}px`;`
  `#root-page-container.style.minHeight = `${Math.ceil(maxBottom + 50)}px`;`
  `pcContent.style.minHeight = `${Math.ceil(maxBottom + 50)}px`;`
  Triệt tiêu hoàn toàn khoảng trắng vô nghĩa ở chân trang.

### 3. Scroll Reveal Trigger at 1/3 Viewport (`FR-007`)
- Cấu hình `IntersectionObserver`:
  ```ts
  {
    root: scrollContainer !== doc.documentElement ? scrollContainer : null,
    rootMargin: '0px 0px -30% 0px',
    threshold: 0.15
  }
  ```
- Cấu hình kiểm tra đồng bộ trong `checkTemplateScrollReveals`:
  `const triggerThreshold = containerHeight * 0.70;` (khoảng cách 30% từ đáy màn hình, tương đương 1/3 viewport).
  Chỉ khi `rect.top <= triggerThreshold && rect.bottom >= 0`, phần tử mới được kích hoạt `is-revealed`.

### 4. Diverse Cinematic Animation Suite (`FR-008`)
- **Option B (Gốc từ template zip)**:
  - `data-transition-key*="slide-left"`: xuất phát `translateX(-45px)`, chuyển động về `translateX(0)`.
  - `data-transition-key*="slide-right"`: xuất phát `translateX(45px)`, chuyển động về `translateX(0)`.
  - `data-transition-key*="slide-up"`: xuất phát `translateY(35px)`, chuyển động về `translateY(0)`.
  - `data-transition-key*="zoom"` hoặc `data-transition-key*="scale"`: xuất phát `scale(0.90)`, chuyển động về `scale(1)`.
  - `data-transition-key*="fade"`: xuất phát `opacity: 0`, chuyển động về `opacity: 1`.
- **Option A có điều kiện (Fallback cho các phần tử chưa có key)**:
  - Khối bên trái (`left < 200px`): `translateX(-35px)` trượt từ trái vào.
  - Khối bên phải (`left > 260px`): `translateX(35px)` trượt từ phải vào.
  - Khối ảnh cưới (`photo-component`, `img`): `scale(0.92)` nở nhẹ phóng to.
  - Khối tiêu đề / thiệp mời ở giữa: `translateY(30px)` trượt từ dưới lên.
- **Timing & Easing**:
  - Easing: `cubic-bezier(0.22, 1, 0.36, 1)` (chuẩn điện ảnh mềm mại MeHappy).
  - So le: 65ms giữa các dòng chữ, 80ms giữa các ảnh.
