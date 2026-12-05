# Implementation Plan — Avatar và dashboard tài khoản

Date: 2026-12-04. Spec: [spec.md](spec.md). Không tạo nhánh Git; setup-plan phân giải feature105 qua `.specify/feature.json`, không đổi mã có sẵn ngoài phạm vi.

## Summary

Thêm avatar Google/initials và dropdown vào Header; route `/dashboard/*` có shell riêng theo bố cục ảnh, giữ Wine/Ivory và Inter của Lovea. Sidebar và topbar trực quan; dữ liệu lấy từ tài khoản thật và bản nháp được ghi rõ trên thiết bị. `/pages`/editor/thiệp giữ nguyên.

## Technical Context

React19/TypeScript7/Vite8, React Router7 và Lucide đã có. Spring Boot/Java/PostgreSQL đã có, migration Flyway cộng thêm V11, không thay/xóa migration cũ. Không thêm dependency. Browser CDP dùng helper có sẵn, viewport320–1440px. API localhost8093 qua frontend5183; không đọc hoặc xuất khóa OAuth.

## Constitution Check

Feature slice mới `features/account-dashboard`; component tài khoản dùng chung trong `features/account`. Dữ liệu và view tách file. Operate-first, AA contrast, tabular-nums, control44px khi chạm, focus/empty/error/loading. Không giả số liệu, không scope ví/credit. Build/lint/backend tests/browser và workspace verification; báo riêng lỗi workspace cũ nếu vẫn còn.

## Phase0 — Research decisions

Đã truy vấn Graphify và đọc source thật. `UserResponse` chưa có ảnh; bổ sung avatarUrl optional. Thiệp server có ownership, bản nháp cục bộ không có userId, do đó không gắn nhãn đồng bộ cho nháp. Private RSVP cần enforce owner; public wishes chỉ giữ bốn trường công khai. Không có API ví/credit/notifications/tickets nên không dựng các mục đó. Yêu thích mới lưu theo user trên thiết bị. Hạn mức dùng catalog/pricing hiện có, không suy số ảnh dùng từ ảnh đã thay trong editor.

## Phase1 — Data and contracts

- AuthResponse/me bổ sung `avatarUrl?: string|null`; ảnh Google HTTPS đúng host,≤2048, thiếu/lỗi không chặn đăng nhập.
- `DashboardInvitation` adapter kết hợp owned DTO và local draft, dedup backendId, link preview chỉ published, chỉnh sửa khôi phục có validation.
- Private RSVP đầy đủ chỉ owner; public wish{id,respondentName,wishMessage,createdAt}.
- `useDashboardData(userId)` hủy kết quả khi đổi user, tối đa4 request RSVP đồng thời, độc lập lỗi thiệp và phản hồi.
- Router tách dashboard khỏi public Header/Footer; login/register/OAuth thành công vào `/dashboard`.

## Source structure

`features/account/{AccountAvatar,AccountMenu}.tsx` + stylesheet gọn dùng chung.
`features/account-dashboard/{AccountDashboard,DashboardSidebar,DashboardOverview,DashboardCollections,DashboardEngagement,DashboardSettings}.tsx`, data hook/adapter/favorites và `dashboard.css`.
Shared Header chỉ thay authenticated actions; AppRouter thêm lazy dashboard; auth pages/hook đổi success destination. Không chỉnh content/animation thiệp; chỉ sửa kiểu public wish cần thiết.

## Verification

54 backend tests hoặc số cuối sau thay đổi; kiểm tra thật migration/avatar/me/owner RSVP/public wish, không consent thay người dùng. Browser: khách bị yêu cầu đăng nhập, header avatar có/không/hỏng ảnh, dropdown/Escape/outside, dashboard trống/có dữ liệu/lỗi/đổi tài khoản, sidebar mobile, tìm kiếm, favorites, edit/copy/link, plan bounds, reduced motion. Không chạy build đồng thời browser để tránh hot reload do plugin build. Graphify extract/export một lần sau source hoàn tất.

## Post-design gate

Đáp ứng các nguyên tắc; không còn câu hỏi thiết yếu. Ảnh tham chiếu khóa cấu trúc, áp dụng code-first Operate, không tạo comp/asset giả. Điều chỉnh cần thiết public wish DTO bảo vệ dữ liệu riêng khi thêm dashboard.
