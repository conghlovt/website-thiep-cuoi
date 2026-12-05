# Tasks: Trang giới thiệu Lovea

**Input**: `spec.md`, `plan.md`, `research.md`, `media-plan.md`, `data-model.md`, `contracts/marketing-ui.md`, `frontend/DESIGN.md`.
**Status**: UI đã triển khai cục bộ. T014/T015 là video tùy chọn chưa sản xuất. T004/T022/T023 còn kiểm tra bổ sung được ghi rõ bên dưới.
**Organization**: User stories độc lập theo spec; các kiểm tra có ý nghĩa được chỉ định ở quickstart, không tạo unit test sao chép CSS.

## Format: `[ID] [P?] [Story] Description`

Checkbox unchecked là công việc còn lại. `[P]` chỉ công việc có thể tách sau nền tảng, không phải yêu cầu tự chạy nhiều agent.

## Path Conventions

`frontend/` bên dưới là `THIEP_CUOI_ONL/frontend/`; `tests/` là `THIEP_CUOI_ONL/tests/`. Tệp mới được liệt kê trong plan là đề xuất, chưa tồn tại ở đợt tài liệu.

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Lập `frontend/src/features/marketing/loveaMediaManifest.ts`: ảnh đã duyệt, nguồn, quyền dùng, trạng thái pending/rejected và fallback từ media-plan; không tạo URL video giả. (FR-006, FR-007)
- [x] T002 Tạo `frontend/src/styles/lovea-marketing.css`, font subset và lớp scope theo `frontend/DESIGN.md`; kiểm tra không kế thừa vào invitation/editor. (FR-014, FR-016, FR-017)

## Phase 2: Foundational (Blocking Prerequisites)

- [x] T003 Tạo `frontend/src/features/marketing/loveaMarketingData.ts` tham chiếu count/mẫu/guide/FAQ và evidence có trạng thái xác minh; không clone dữ liệu kho. (FR-005, FR-008, FR-009, FR-011, FR-012)
- [ ] T004 Tạo summary giá từ `getPricingPlans()` trong cùng module marketing, có fixture thay giá/count để kiểm tra đồng bộ; không sửa giá gốc. (FR-009, FR-010)

**Checkpoint**: Data/media có trạng thái và CSS có ranh giới trước khi dựng section.

## Phase 3: User Story 1 - Về trang giới thiệu từ logo (Priority: P1)

**Goal**: Logo dẫn đúng trang, thương hiệu công khai Lovea và hành vi về đầu rõ.
**Independent Test**: Từ bảng giá/kho mẫu/thiệp của tôi và cuối home, kích hoạt logo bằng click/Enter.

- [x] T005 [US1] Cập nhật public brand/navigation trong `frontend/src/components/layout/Header.tsx`; menu mobile đóng đúng và nhãn tài khoản theo chức năng thật. (FR-001, FR-002)
- [x] T006 [US1] Xử lý route/cùng route và scroll-to-top trong `frontend/src/app/router/AppRouter.tsx` hoặc Header theo contract, không xóa bản nháp. (FR-001, FR-016)
- [x] T007 [US1] Cập nhật metadata HomePage và thương hiệu footer trong `frontend/src/pages/HomePage.tsx`, `frontend/src/components/layout/Footer.tsx`. (FR-002)

**Checkpoint**: US1 kiểm tra được mà không cần video.

## Phase 4: User Story 2 - Hiểu sản phẩm và khám phá mẫu (Priority: P1)

**Goal**: Đúng bố cục ảnh tham chiếu và đích mẫu thật.
**Independent Test**: Hero → CL122; bốn thẻ → đúng mẫu và chọn mẫu tạo bản nháp theo luồng có sẵn.

- [x] T008 [US2] Dựng `frontend/src/features/marketing/LoveaHero.tsx`, mockup màn hình thật CL122, tiêu đề/CTA HTML, lợi ích ba mục; loại hero cũ còn chữ. (FR-003, FR-004, FR-006)
- [x] T009 [US2] Dựng `frontend/src/features/marketing/LoveaCollections.tsx` từ ID thật CL122/66/74/149; giữ trọn bìa, scroll-snap/nút chủ động. (FR-003, FR-005)
- [x] T010 [US2] Dựng nhóm sáu lợi ích/tám tính năng trong `frontend/src/features/marketing/LoveaProductProof.tsx`; copy chỉ nêu chức năng đã xác nhận. (FR-003, FR-008)
- [x] T011 [US2] Dựng quy trình bốn bước và liên kết vào luồng hiện hữu trong `LoveaProductProof.tsx`; không đổi workflow chỉ vì minh họa. (FR-003, FR-008, FR-016)
- [x] T012 [US2] Chụp ảnh editor bằng bản nháp demo cho IMG-06; manifest pending dùng ảnh thiệp + CTA kho mẫu nếu chưa chụp được. (FR-006, FR-008)
- [x] T013 [US2] Tổ hợp các section trong `frontend/src/pages/HomePage.tsx`, CTA cuối và layout footer; xác nhận đủ R01–R13 với nhóm ba cột cuối. (FR-003, FR-004)

## Phase 5: User Story 3 - Media minh chứng (Priority: P2)

**Goal**: Có video thật thì phát có kiểm soát; chưa có vẫn xem được sản phẩm.
**Independent Test**: Pending/available/error media; mở/đóng bằng bàn phím và network zero-request trước phát.

- [ ] T014 [P] [US3] Nếu chọn dùng video, sản xuất V01 vào `frontend/public/media/lovea/` theo storyboard mở CL122 và duyệt poster/quyền dùng. Nếu chưa sản xuất, giữ trạng thái pending và không đánh dấu media đã có. (FR-006, FR-007)
- [ ] T015 [P] [US3] Nếu chọn dùng video, sản xuất V02 từ editor thật vào `frontend/public/media/lovea/`; không quay xuất bản thật/dữ liệu cá nhân. Chưa có dùng fallback của T012. (FR-006, FR-007, FR-008)
- [x] T016 [US3] Dựng `frontend/src/features/marketing/LoveaMediaDialog.tsx` khi cần video; luôn có nhánh ảnh + preview thật trong `LoveaProductProof.tsx`, nguồn chỉ gắn sau thao tác. (FR-007, FR-015)
- [x] T017 [US3] Kiểm tra close/Escape/focus, subtitle nếu thoại, lỗi/retry và reduced motion trong `tests/layout-qa/verify-lovea-home.cjs`; không auto-carousel/video. (FR-007, FR-014, FR-015)

T014/T015 là nhánh tùy chọn media, không chặn bản chỉ có preview. Các task UI/fallback vẫn bắt buộc; không coi video pending là đã sản xuất.

## Phase 6: User Story 4 - Giá và thông tin đáng tin (Priority: P2)

**Goal**: Không xuất bản claims giả hoặc link nội dung rỗng.
**Independent Test**: Thay fixture giá/count; loại evidence; kiểm tra links cẩm nang/FAQ.

- [x] T018 [US4] Dựng Lovea là gì/count động và trust fallback trong `frontend/src/features/marketing/LoveaTrustAndHelp.tsx`; không dùng số khách/rating thiếu nguồn. (FR-003, FR-009, FR-011)
- [x] T019 [US4] Dựng ba thẻ giá từ T004 trong HomePage/feature marketing; không tier Đối tác tự tạo. (FR-003, FR-010)
- [x] T020 [US4] Tổ hợp review hoặc product-proof fallback, ba guide và FAQ trong `LoveaTrustAndHelp.tsx`; accordion native/keyboard và link bài thật hoặc hướng dẫn chung. (FR-003, FR-011, FR-012)
- [x] T021 [US4] Chốt public contact/social/footer copy trong `frontend/src/components/layout/Footer.tsx`; chỉ dùng đích đã xác nhận, không bịa email Lovea. (FR-002, FR-012)

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T022 Kiểm tra/chỉnh responsive 320/390/768/1024/1440, zoom 200%, contrast, hit area, crop, font Việt và focus trong `tests/layout-qa/verify-lovea-home.cjs`; lưu ảnh sau tải font/ảnh. (FR-006, FR-013, FR-014)
- [ ] T023 Kiểm tra navigation/CTA/content fixtures và regression bản nháp/editor/preview/thiệp công khai; giữ dữ liệu nguồn và frontend-admin. Ghi kết quả trong `specs/085-lovea-introduction/verification.md`. (FR-001, FR-004, FR-005, FR-009, FR-010, FR-016)
- [x] T024 Đo network/media, LCP/CLS ba lượt có điều kiện đo, kiểm tra kích thước ảnh và lazy-load; lưu số thực vào `specs/085-lovea-introduction/verification.md`. (FR-015)
- [x] T025 Chạy build/lint FE, `python scripts/verify-workspace.py`, kiểm tra diff giới hạn và root/admin docs còn nguyên; ghi rõ mọi giới hạn thay vì báo đạt giả. (FR-016, FR-017)
- [x] T026 Cập nhật Graphify sau code, đồng bộ `frontend/DESIGN.md` theo UI thực tế, cập nhật tài liệu nghiệm thu và trạng thái cục bộ/xuất bản. (FR-017)

## Dependencies & Execution Order

Setup → Foundation → US1/US2 → US3/US4 → Cross-cutting. US3 không buộc có video: fallback chạy trước, video có thể bổ sung sau. Dữ liệu verified và contact chưa có thì dùng fallback/ẩn link, không invent để vượt gate.

### Parallel Opportunities / Example

Sau T001–T004, người phụ trách nội dung có thể làm T018–T021 trong khi section hero/collection được dựng; T014 và T015 có thể sản xuất riêng nhưng không sửa cùng bản nháp demo. Tất cả hợp nhất trước T022–T026.

## Implementation Strategy

MVP: thương hiệu/điều hướng + hero + mẫu thật, sau đó hoàn thiện đủ vùng trước phát hành. Bổ sung media không được làm thay đổi dữ liệu hay luồng tạo thiệp. Đã triển khai theo yêu cầu tiếp theo của người dùng.

## Phần kiểm tra còn lại

- T004: giá và số lượng đã dùng nguồn chung; chưa chạy fixture thay đổi dữ liệu nguồn.
- T016/T017: hoàn tất nhánh ảnh + preview, menu/FAQ/focus/reduced motion; không có video nên chưa có dialog/subtitle để kiểm tra.
- T022: đã render năm kích thước và kiểm tra font/overflow/focus/hit area; chưa đo contrast mọi vùng ảnh và zoom trình duyệt 200%.
- T023: đã kiểm tra chọn mẫu → draft/editor và mở preview CL122; chưa kiểm tra xuất bản thật/backend hoặc toàn bộ 157 thiệp công khai.
