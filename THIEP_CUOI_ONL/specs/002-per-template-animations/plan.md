# Implementation Plan: Xây Dựng Hệ Thống Animation Riêng Cho Từng Mẫu Thiệp Cưới

**Branch**: `002-per-template-animations` | **Date**: 2026-11-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-per-template-animations/spec.md`

## Summary

Triển khai kiến trúc **Shared Animation Engine + Per-Template Animation Configuration**:
1. Trích xuất tự động 100% cấu hình chuyển động nguyên bản từ `data-transition-key` của toàn bộ 188 mẫu thiệp cưới CineLove (chuẩn `{targetNodeId}-{type}-{durationSec}-{delaySec}-{easing}-{once}`).
2. Xây dựng catalog đăng ký trung tâm `templateAnimationCatalog.json` và module `animationRegistry.ts`.
3. Xây dựng `SharedAnimationEngine` quản lý vòng đời chuyển động, IntersectionObserver mốc 1/3 viewport, fallback an toàn, và hỗ trợ Accessibility `prefers-reduced-motion`.
4. Bổ sung các keyframes chuyển động liên tục (`mrotate`, `heartFloat`, `heartScale`, `float`, `sideSway`, `blessingRise`).
5. Kết nối đồng bộ Node ID bền vững qua `templateDomSync.ts` và `cineLoveCanvasBridge.ts` để khi sửa text, thay ảnh, đổi ngày cưới trong Editor, animation không bao giờ bị mất hoặc reset sai lệch.
6. Thống nhất 100% trải nghiệm chuyển động giữa cả 3 chế độ: Demo, Preview và Published.

---

## Technical Context

**Language/Version**: TypeScript 5.6+, Python 3.10+, React 19 / Vite 8, Modern CSS3
**Primary Files**:
- `frontend/src/features/invitation/animations/templateAnimationCatalog.json` (Catalog cấu hình 188 mẫu)
- `frontend/src/features/invitation/animations/animationRegistry.ts` (Registry & type definitions)
- `frontend/src/features/invitation/animations/animationEngine.ts` (Core engine điều phối animation)
- `frontend/src/features/invitation/animations/animationKeyframes.ts` (Các CSS keyframes liên tục)
- `frontend/src/features/invitation/templateDomSync.ts` (DOM bridge & tích hợp engine vào template iframe)
- `frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts` (Bảo toàn animation khi sửa ảnh/chữ trong Editor)
- `frontend/src/pages/TemplateFeedPreviewPage.tsx` (Chế độ Demo)
- `frontend/src/pages/InvitationViewPage.tsx` (Chế độ Published)
- `frontend/src/components/common/InvitationDemoModal.tsx` (Chế độ Modal Demo)

---

## Constitution Check

- [x] **Non-Destructive**: Không ghi đè layout gốc của các template HTML; không xóa component; không ép CSS toàn cục làm vỡ typography.
- [x] **Zero Assumption**: Không tự suy đoán animation; 100% trích xuất từ `data-transition-key` và CSS thực tế của từng mẫu thiệp.
- [x] **Per-Template Isolation**: Mỗi mẫu có cấu hình riêng biệt trong registry, C38 có slide-up/slide-left/slide-right riêng, C61 có fade-in/scale-in/scale-out riêng, C81 có scale-in riêng, C100 có fade-in riêng.
- [x] **Edit-Proof**: Liên kết animation bằng `data-node-id` ổn định, bảo toàn trọn vẹn khi thay đổi nội dung chữ, ảnh, ngày cưới.
- [x] **Universal Consistency**: Cùng một engine và registry phục vụ cả Demo, Editor Preview và Published.

---

## Phase 0: Research & Data Extraction

1. **Khảo sát cấu trúc transition key gốc của CineLove**:
   - Cấu trúc: `{nodeId}-{type}-{durationSec}-{delaySec}-{easing}-{once}`
   - Ví dụ C38: `gWfqITRa0Q-slide-up-1.3-0-ease-out-false`, `k8RPTN-rM8-slide-left-1.3-0-ease-out-false`, `J4Z7Cdgw9F-slide-right-1.3-0.2-ease-out-false`
   - Ví dụ C61: `WWViR0yvA6-scale-in-1.6-0-ease-out-false`, `Tt_f_Gu3pN-fade-in-1.6-0-ease-out-false`, `SCWFT7obV4-scale-out-1.6-0-ease-out-false`
2. **Kịch bản trích xuất**:
   - Viết script Python `scripts/extract_template_animations.py` quét toàn bộ thư mục `template/*/preview.html` để tạo ra `templateAnimationCatalog.json`.
3. **Các loại animation chuẩn được nhận diện**:
   - `slide-up`: `transform: translateY(35px); opacity: 0;` -> `translateY(0); opacity: 1;`
   - `slide-down`: `transform: translateY(-35px); opacity: 0;` -> `translateY(0); opacity: 1;`
   - `slide-left`: `transform: translateX(-45px); opacity: 0;` -> `translateX(0); opacity: 1;`
   - `slide-right`: `transform: translateX(45px); opacity: 0;` -> `translateX(0); opacity: 1;`
   - `scale-in` / `zoom-in`: `transform: scale(0.90); opacity: 0;` -> `scale(1); opacity: 1;`
   - `scale-out`: `transform: scale(1.10); opacity: 0;` -> `scale(1); opacity: 1;`
   - `fade-in`: `opacity: 0;` -> `opacity: 1;`

---

## Phase 1: Architecture & Module Contracts

```text
frontend/src/features/invitation/animations/
├── templateAnimationCatalog.json   # Cấu hình JSON chi tiết của 188 mẫu
├── animationRegistry.ts            # Tra cứu cấu hình theo templateId & nodeId
├── animationKeyframes.ts           # CSS keyframes liên tục (mrotate, heartFloat...)
└── animationEngine.ts              # Shared Animation Engine áp dụng vào DOM
```

### Module Contracts

#### 1. `AnimationRegistry` (`animationRegistry.ts`):
```ts
export interface AnimationElementConfig {
  id: string;
  targetNodeId: string;
  type: 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'scale-in' | 'scale-out' | 'fade-in' | string;
  duration: number; // tính bằng giây (ví dụ 1.3 hoặc 1.6)
  delay: number; // tính bằng giây (ví dụ 0 hoặc 0.2)
  easing: string; // ví dụ "ease-out"
  once: boolean;
}

export interface TemplateAnimationConfig {
  templateId: string;
  elements: Record<string, AnimationElementConfig>; // key là targetNodeId
  continuousKeyframes?: string[];
}

export function getTemplateAnimationConfig(templateSlug: string): TemplateAnimationConfig | null;
export function parseTransitionKey(key: string): AnimationElementConfig | null;
```

#### 2. `SharedAnimationEngine` (`animationEngine.ts`):
```ts
export function applyPerTemplateAnimations(
  doc: Document,
  templateSlug: string,
  isEditorMode = false
): () => void;
```
- Khởi tạo transition ban đầu riêng cho từng node theo đúng duration, delay, easing của mẫu đó.
- Kích hoạt khi tiến vào mốc 1/3 viewport (`rootMargin: '0px 0px -30% 0px'`, threshold 0.15).
- Hỗ trợ `prefers-reduced-motion`.
- Tự dọn dẹp listeners & observers khi unmount.

---

## Phase 2: Editor & Multi-Mode Integration

1. **Bảo toàn khi sửa trong Editor**:
   - Trong `cineLoveCanvasBridge.ts`: Khi cập nhật DOM (`updateNodeText`, `updateNodeImage`), bảo toàn nguyên vẹn thuộc tính `data-node-id`, `data-transition-key` và các class chuyển động.
2. **Đồng bộ 3 chế độ**:
   - `TemplateFeedPreviewPage`: gọi `applyPerTemplateAnimations(doc, templateSlug, false)`.
   - `InvitationViewPage`: gọi `applyPerTemplateAnimations(doc, templateSlug, false)`.
   - `InvitationDemoModal`: gọi `applyPerTemplateAnimations(doc, templateSlug, false)`.
   - `CineLoveEditorPage`:
     - Trong khi chỉnh sửa: hiển thị trạng thái `is-revealed` để người dùng dễ thao tác.
     - Khi chuyển sang tab Preview: reset và kích hoạt lại toàn bộ chuỗi animation của mẫu đó từ đầu!
