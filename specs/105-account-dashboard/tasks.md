# Tasks — Avatar và khu vực tài khoản

Input: spec/plan/research/data-model tại feature105. Không có extension hooks. Tasks theo user story; không commit tự động.

## Phase1 — Setup
- [x] T001 Đối chiếu constitution/source và tạo spec/checklist tại specs/105-account-dashboard/spec.md.
- [x] T002 Tạo plan/data contracts/quickstart tại specs/105-account-dashboard/plan.md.

## Phase2 — Foundation
- [x] T003 [P] Bổ sung avatarUrl nullable, tối đa2048, HTTPS Googleusercontent tại backend/src/main/java/vn/thiepcuoi/user và migration V11.
- [x] T004 [P] Tạo adapter/hook nguồn dữ liệu và favorites tại frontend/src/features/account-dashboard/{dashboardData,useDashboardData,dashboardFavorites}.ts.
- [x] T005 Bảo vệ private RSVP bằng owner và tách PublicWishDto tại backend/src/main/java/vn/thiepcuoi/rsvp; khớp kiểu frontend/src/services/rsvpService.ts.

## Phase3 — US1 Avatar và entry point
- [x] T006 [US1] Thêm AccountAvatar/AccountMenu tại frontend/src/features/account với fallback, Escape/focus/outside.
- [x] T007 [US1] Gắn avatar vào frontend/src/components/layout/Header.tsx, bổ sung UserProfile avatarUrl và trạng thái session loading.
- [x] T008 [US1] Chuyển success destination Google/email tới dashboard trong frontend/src/features/marketing/{account/useSocialSignIn,pages/AccountPage}.tsx/ts.

## Phase4 — US2 Dashboard tác vụ
- [x] T009 [US2] Route và session guard lazy tại frontend/src/app/router/AppRouter.tsx và features/account-dashboard/AccountDashboard.tsx.
- [x] T010 [US2] Shell/sidebar/topbar theo ảnh tại features/account-dashboard/DashboardSidebar.tsx và dashboard.css.
- [x] T011 [US2] Tổng quan/recent/summary/limits tại features/account-dashboard/DashboardOverview.tsx.
- [x] T012 [US2] Danh sách thiệp/profiles/websites và restore/copy/edit tại features/account-dashboard/DashboardCollections.tsx.
- [x] T013 [US2] Wish/RSVP owner views và trạng thái dữ liệu tại features/account-dashboard/DashboardEngagement.tsx.
- [x] T014 [US2] Gói/account details/hỗ trợ tại features/account-dashboard/DashboardSettings.tsx, không fakefeature.

## Phase5 — US3 Search/favorites/responsive
- [x] T015 [US3] Search thực, favorite per-user và catalog shortcuts tại features/account-dashboard/AccountDashboard.tsx.
- [x] T016 [US3] Drawer/focus/touch/reduced-motion tại DashboardSidebar.tsx và dashboard.css.

## Phase6 — Verify/converge
- [x] T017 Chạy backend tests và owner/API smoke sau migration tại specs/105-account-dashboard/.
- [x] T018 Chạy build/lint/workspace verification, ghi rõ lỗi cũ tại specs/105-account-dashboard/verification.vi.md.
- [x] T019 Kiểm tra render/interaction Chrome/Edge desktop/mobile, ảnh/avatar thật hoặc fixture ghi rõ, không consent thay người dùng.
- [x] T020 Cập nhật DESIGN.md/surface, Graphify extract/export và đối chiếu toàn bộ yêu cầu spec105.

Dependencies: T001–2→foundation; US1→US2; US3 dùng data foundation và shell; verification sau source ổn định. T003/T004 và view độc lập có thể song song. Triển khai đủ ba story, không dừng ở MVP.

## Phase7 — Chỉnh menu theo ảnh bổ sung ngày04/12/2026
- [x] T021 Bổ sung đủ nhóm mục trong AccountMenu theo ảnh dropdown mới, giữ Credit AI ngoài phạm vi; route thật, nhãn gói/nâng cấp thật.
- [x] T022 Xác minh thiếu ảnh Google từ metadata DB/source; thêm googleLinked boolean và hành động OAuth cập nhật ảnh đúng loại tài khoản, không suy ảnh từ email.
- [x] T023 Build/lint/backend tests; kiểm tra render và thao tác Chrome/Edge, viewport320–1920 và màn hình thấp; sửa popup lệch trái trên public320px.
- [x] T024 Cập nhật hợp đồng thiết kế, ảnh bàn giao, báo cáo và Graphify sau chỉnh menu.
