# Quản lý owner

Trang Gói & giá quản lý Free/Basic/VIP; Premium chỉ giữ trong lịch sử. Form có giá, số thiệp, khách, thời hạn, nội dung công khai và allowlist quyền đã có. Cập nhật cần version mới nhất, lý do/xác nhận và MFA gần đây; ghi pricing_plan_versions, không sửa snapshot giao dịch cũ.

Khách hàng: GET /api/v1/admin/packages/{user} trả usage/trạng thái/thời hạn và 100 grant gần nhất. POST /{user}/adjust nhận ACTIVATE, EXTEND, QUOTA, SUSPEND, REVOKE, RESUME. EXTEND Basic 1..20 năm; QUOTA 1..10000 thiệp; không reset trial. Form cấp quyền và form thời hạn/quota đều yêu cầu xác nhận. users.plan_tier không còn được sửa trực tiếp qua route hỗ trợ cũ.

GET /admin/packages/metrics tổng hợp tài khoản theo gói, giao dịch có order_payments, gói hết hạn trong 30 ngày, thiệp công khai đang hoạt động. Tổng tiền hiển thị là thực nhận trước hoàn tiền, không gọi đó là lợi nhuận; sổ tài chính giữ hoàn tiền riêng. Cấp quyền thủ công không làm tăng số bán.

GET /admin/packages/support-tickets trả 200 yêu cầu gần nhất. PATCH /support-tickets/{id} đổi OPEN/IN_PROGRESS/RESOLVED, cần lý do và MFA/audit. Trang Gói & giá có hàng đợi; khách VIP có form gửi và lịch sử yêu cầu.

Đã chạy browser owner bằng phiên/HTTP fixture ở desktop/mobile; backend AdminWorkspaceDatabaseTest đã chạy phiên đăng nhập/MFA/CSRF thật và xác nhận thanh toán, nhưng chưa gắn browser owner vào phiên thật trong cùng lượt end-to-end; không coi dữ liệu fixture là số liệu kinh doanh.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.
