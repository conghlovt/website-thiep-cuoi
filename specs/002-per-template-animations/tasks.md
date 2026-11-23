---
description: "Task list for implementing per-template animation system for wedding invitations"
---

# Tasks: Xây Dựng Hệ Thống Animation Riêng Cho Từng Mẫu Thiệp Cưới

**Input**: Design documents from `specs/002-per-template-animations/`
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required), `constitution.md`

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user stories (US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

---

## Phase 1: Setup & Extraction (Shared Infrastructure)

**Purpose**: Quét và trích xuất 100% dữ liệu animation thực tế từ mã nguồn CineLove

- [x] T001 Write Python extraction tool `scripts/extract_template_animations.py` to scan all 188 templates and parse `{nodeId}-{type}-{duration}-{delay}-{easing}-{once}`
- [x] T002 Generate comprehensive template animation catalog in `frontend/src/features/invitation/animations/templateAnimationCatalog.json`
- [x] T003 [P] Audit and document specific animation configs for target templates (C38, C61, C81, C100) in `specs/002-per-template-animations/audit_report.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core types, registry, and keyframes module

- [x] T004 Create animation types and registry in `frontend/src/features/invitation/animations/animationRegistry.ts`
- [x] T005 [P] Create continuous CSS keyframes (`mrotate`, `heartFloat`, `heartScale`, `float`, `sideSway`, `blessingRise`) in `frontend/src/features/invitation/animations/animationKeyframes.ts`

---

## Phase 3: User Story 1 - Khôi Phục Đúng Bản Sắc Animation Riêng Từng Mẫu (Priority: P1) 🎯 MVP

**Goal**: Mỗi mẫu thiệp được nạp đúng cấu hình animation gốc từ catalog, không gán animation chung.

**Independent Test**: Mở mẫu C38, C61, C81, C100 trên trình duyệt: từng phần tử chạy đúng hướng, đúng duration (1.3s / 1.6s), delay và easing gốc.

- [x] T006 [US1] Build `SharedAnimationEngine` core in `frontend/src/features/invitation/animations/animationEngine.ts`
- [x] T007 [US1] Map template transitions (`slide-up`, `slide-down`, `slide-left`, `slide-right`, `scale-in`, `scale-out`, `fade-in`) dynamically in `animationEngine.ts`
- [x] T008 [US1] Connect `animationEngine` into `frontend/src/features/invitation/templateDomSync.ts`
- [x] T009 [US1] Add smart non-destructive fallback for un-keyed elements in `animationEngine.ts`

---

## Phase 4: User Story 2 - Bảo Toàn Animation Khi Chỉnh Sửa Trong Editor (Priority: P1)

**Goal**: Khi người dùng thay ảnh, sửa chữ, đổi ngày cưới trong Editor, toàn bộ animation gắn theo Node ID vẫn giữ nguyên 100%.

**Independent Test**: Thay ảnh cô dâu/chú rể và sửa tên trong Editor: lưu và xem trước, ảnh mới và tên mới vẫn chuyển động trơn tru.

- [x] T010 [US2] Ensure `updateNodeText` and `updateNodeImage` preserve `data-node-id` and animation attributes in `frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts`
- [x] T011 [US2] Implement Editor edit-state (reveal all for editing) vs preview-state (full animation replay) in `frontend/src/features/cinelove-editor/CineLoveEditorPage.tsx`
- [x] T012 [US2] Prevent canvas bridge re-renders from stripping animation transitions in `frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts`

---

## Phase 5: User Story 3 - Đồng Bộ Tuyệt Đối Giữa 3 Chế Độ (Demo, Preview, Published) (Priority: P1)

**Goal**: Đảm bảo 100% chuyển động giống nhau giữa Demo danh mục, Preview trong Editor và Thiệp xuất bản công khai.

**Independent Test**: So sánh trực quan cùng 1 mẫu ở 3 trang: thời gian xuất hiện, hướng chuyển động và độ trễ khớp nhau 100%.

- [x] T013 [P] [US3] Integrate `animationEngine` into `frontend/src/pages/TemplateFeedPreviewPage.tsx`
- [x] T014 [P] [US3] Integrate `animationEngine` into `frontend/src/pages/InvitationViewPage.tsx`
- [x] T015 [US3] Integrate `animationEngine` into `frontend/src/components/common/InvitationDemoModal.tsx`

---

## Phase 6: User Story 4 - Hỗ Trợ Đầy Đủ Hiệu Ứng Nâng Cao & Chuyển Động Liên Tục (Priority: P2)

**Goal**: Tự động kích hoạt các hiệu ứng xoay đĩa than nhạc, trái tim bay, trôi bồng bềnh và cuộn lời chúc.

**Independent Test**: Bật bài hát cưới trong thiệp: đĩa nhạc xoay tròn nhịp nhàng (`mrotate`), các trái tim bay lơ lửng (`heartFloat`).

- [x] T016 [US4] Inject continuous keyframe stylesheets dynamically based on template config in `frontend/src/features/invitation/animations/animationKeyframes.ts`
- [x] T017 [US4] Bind audio player rotation class `mrotate` to music toggle in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T018 [US4] Add support for `prefers-reduced-motion` to disable continuous motion gracefully in `animationEngine.ts`

---

## Phase 7: Polish, Verification & Reporting

**Purpose**: Kiểm thử trên Chrome Headless, build production và lập báo cáo kết quả

- [x] T019 Run Chrome CDP automated verification across target templates (C38, C61, C81, C100)
- [x] T020 Run `npm run build` in `frontend/` to verify zero TypeScript errors
- [x] T021 Generate complete audit report and documentation as required in User Prompt


## Phase 8: Convergence

- [x] T022 Fix hyphenated and numeric Node ID parsing in `frontend/src/features/invitation/animations/animationRegistry.ts` and `scripts/extract_template_animations.py`, regenerate the catalog and audit from actual HTML per FR-002, FR-003, FR-005, SC-001 (partial).
- [x] T023 Preserve original layout transforms, animate each transition wrapper once, and reveal only when entering the scroll viewport with safe fallback and cleanup in `frontend/src/features/invitation/animations/animationEngine.ts` and `templateDomSync.ts` per FR-004, FR-007, FR-009, US1/AC1, SC-002 and `001 FR-001, FR-007` (contradicts).
- [x] T024 Measure trailing content in canvas coordinates, synchronize fixed-height content wrappers, and retain the specified 50px footer padding in `frontend/src/features/invitation/templateDomSync.ts` per `001 FR-006, US4, T013-T015` and plan Non-Destructive (partial).
- [x] T025 Clean up repeated demo initialization and preserve rotated text in preview/editor CSS in `frontend/src/features/invitation/CineLoveFeedPreview.tsx` and `frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts` per FR-004, FR-006, FR-007, SC-003, SC-004 (partial).
- [x] T026 Add and run browser regression checks through live preview and editor for C38, C42, C61, C81, C100, deferred auto-scroll reveal, footer geometry, replay, reduced motion, and catalog parsing; run production build per SC-001 through SC-004 and `001 SC-001, SC-002, SC-005` (partial).
