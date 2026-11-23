---
description: "Task list for restoring wedding invitation templates, hiding scrollbars, auto-trimming footer blank space, and implementing 1/3 viewport multi-directional animations"
---

# Tasks: Khôi Phục Template Và Hoàn Thiện Trải Nghiệm Cuộn & Animation

**Input**: Design documents from `specs/001-restore-templates-fix-regression/`
**Prerequisites**: [plan.md](./plan.md) (required), [spec.md](./spec.md) (required), `constitution.md`

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user stories (US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, verification scripts, and backup safety

- [x] T001 Inspect git status and verify backup state in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T002 [P] Setup automated Chrome verification script in `scratch/verify_scroll_and_animation.js`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core scroll & animation engine foundations required for all stories

- [x] T003 Ensure non-destructive DOM synchronization rules without `display: none` in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T004 Define cross-browser hidden scrollbar utility classes in `frontend/src/features/invitation/cineLoveFeedLayout.css`

---

## Phase 3: User Story 1 - Khôi Phục Hiển Thị Nội Dung & Animation Mở Thiệp / Cuộn Trang (Priority: P1) 🎯 MVP

**Goal**: Toàn bộ nội dung văn bản và ảnh cưới hiển thị 100%, animation mở thiệp và cuộn trang hoạt động mượt mà mà không có chữ bị ẩn.

**Independent Test**: Mở bất kỳ mẫu thiệp nào trên trình duyệt, chạm mở thiệp và cuộn từ đầu đến cuối: toàn bộ text xuất hiện đầy đủ, animation mở thiệp thực thi trơn tru.

- [x] T005 [P] [US1] Remove destructive hiding logic and ensure all invitation text boxes render fully in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T006 [US1] Preserve envelope opening transitions and touch interaction triggers in `frontend/src/features/invitation/CineLoveFeedPreview.tsx`
- [x] T007 [US1] Ensure fallback visibility timer marks all un-revealed elements as visible after loading in `frontend/src/features/invitation/templateDomSync.ts`

---

## Phase 4: User Story 2 - Loại Bỏ Scroll Lồng Nhau & Ẩn Hoàn Toàn Thanh Cuộn (Priority: P1)

**Goal**: Ẩn triệt để 2 thanh cuộn trên cả desktop và mobile bằng CSS cross-browser chuẩn (`scrollbar-width: none`, `::-webkit-scrollbar { display: none }`), bảo toàn 100% cảm ứng vuốt và con lăn chuột.

**Independent Test**: Cuộn thiệp trên mobile và desktop viewport: 0 thanh cuộn xuất hiện trên màn hình, trang vẫn cuộn trơn tru bằng chuột và cảm ứng.

- [x] T008 [P] [US2] Hide scrollbars on outer feed layout container (`.feedLayout_stage__zQjhY`, `.feedLayout_card__Nx6Wg`) in `frontend/src/features/invitation/cineLoveFeedLayout.css`
- [x] T009 [US2] Inject cross-browser hidden scrollbar CSS into template iframe document (`html`, `body`, `[data-autoscroll-root]`) in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T010 [US2] Ensure single smooth scroll axis without nested lock in `frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts`

---

## Phase 5: User Story 3 - Xử Lý Text Chồng Lấn Bằng Giải Pháp An Toàn (Non-Destructive) (Priority: P2)

**Goal**: Tên cô dâu, chú rể và ký tự `&` cùng thông tin hai bên gia đình được tự động căn chỉnh khoảng cách hợp lý, không chồng lên nhau và giữ nguyên phong cách thiết kế gốc.

**Independent Test**: Kiểm tra với tên ngắn và tên dài tiếng Việt có dấu: khoảng cách giữa chú rể, dấu `&` và cô dâu >= 10px, không cắt dấu tiếng Việt.

- [x] T011 [US3] Refine `preventTextCollisions` to measure bounding rects dynamically and shift vertically with gap >= 10px in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T012 [P] [US3] Preserve original typography styles, avoid hardcoded absolute coordinates in `frontend/src/features/invitation/templateDomSync.ts`

---

## Phase 6: User Story 4 - Tự Động Co Khít Chiều Cao & Loại Bỏ Khoảng Trắng Cuối Thiệp (Priority: P2)

**Goal**: Tự động đo tọa độ đáy của phần tử cuối cùng trong thiệp và điều chỉnh chiều cao canvas vừa khít nội dung thực tế (+ 50px đệm dưới), loại bỏ khoảng trắng vô nghĩa ở chân trang.

**Independent Test**: Cuộn xuống cuối thiệp cưới: trang dừng lại ngay sau phần tử nội dung cuối cùng (+ 50px), không còn khoảng trống màu trắng dài hàng nghìn pixel.

- [x] T013 [US4] Implement `trimTemplateTrailingWhitespace` to calculate `maxBottom` of all visible nodes in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T014 [US4] Apply calculated height dynamically to `#root-page-container` and `.pc-content` in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T015 [US4] Sync canvas height with editor canvas container in `frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts`

---

## Phase 7: User Story 5 - Đa Dạng Hóa Animation & Kích Hoạt Tại 1/3 Viewport (Priority: P2)

**Goal**: Các thành phần trong thiệp ban đầu được ẩn tinh tế, chỉ kích hoạt khi cuộn vào sâu 1/3 viewport (`rootMargin: '0px 0px -30% 0px'`, trigger boundary ~ 0.70 container height), với hiệu ứng đa dạng (slide-left, slide-right, slide-up, zoom-in, fade-in).

**Independent Test**: Cuộn chậm từ trên xuống: phần tử chỉ bắt đầu chuyển động khi tiến vào 1/3 màn hình; khối bên trái trượt từ trái, khối bên phải trượt từ phải, ảnh cưới zoom nở nhẹ, tiêu đề trượt từ dưới lên.

- [x] T016 [US5] Update `IntersectionObserver` configuration with `rootMargin: '0px 0px -30% 0px'` and `threshold: 0.15` in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T017 [US5] Update synchronous scroll trigger threshold to `containerHeight * 0.70` in `checkTemplateScrollReveals` in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T018 [US5] Implement CSS keyframes and classes for Option B transitions (`slide-left`, `slide-right`, `slide-up`, `zoom-in`, `fade-in`) in `frontend/src/features/invitation/templateDomSync.ts`
- [x] T019 [US5] Implement Option A conditional fallback direction assignment for unkeyed nodes based on horizontal position and node type in `frontend/src/features/invitation/templateDomSync.ts`

---

## Phase 8: Polish & Verification

**Purpose**: Cross-cutting testing, build validation, and visual regression verification

- [x] T020 Run browser verification with Chrome CDP script across viewports (375px, 390px, 768px, 1280px)
- [x] T021 Execute frontend production build (`npm run build`) in `frontend/`
- [x] T022 Clean up temporary scratch scripts and verify live preview at `http://192.168.0.101:5173/mau-thiep`

---

## Dependencies & Execution Order

- **Phase 1 (Setup)**: Completed.
- **Phase 2 (Foundational)**: Completed.
- **Phase 3 (US1 - MVP)**: Completed.
- **Phase 4 (US2)**: Completed.
- **Phase 5 (US3)**: Completed.
- **Phase 6 (US4)**: Completed.
- **Phase 7 (US5)**: Completed.
- **Phase 8 (Polish)**: Completed.
