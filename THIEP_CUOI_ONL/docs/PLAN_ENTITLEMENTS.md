# Quyền sử dụng theo tài khoản

PlanEntitlementService đọc current_entitlement_id và snapshot entitlement_grants. Mỗi thao tác tạo thiệp/nhập khách/kích hoạt khóa dòng users trong transaction trước khi đếm và ghi. Khách còn khóa thiệp thuộc đúng chủ sở hữu. Không tin hạn mức do trình duyệt gửi.

GET /api/v1/account/package trả tên, trạng thái, thời hạn, usage, limits và features cho chính tài khoản đăng nhập. GET /entitlements là alias. Public /platform/plans không trả grant, bảng quyền nội bộ hoặc dữ liệu tài khoản.

Basic/VIP: xuất PNG, slug chung tùy chọn, Excel, lượt xem cơ bản, lịch sử phiên bản. VIP: token khách cá nhân/ngẫu nhiên, xuất link theo lô, tùy chỉnh hình học/lớp, thống kê nâng cao, khôi phục và hỗ trợ kỹ thuật. Token và bộ đếm cá nhân được loại khỏi DTO khách Free/Basic. API phân trang tối đa 500 mỗi lần không phải quota thương mại.

Backend kiểm tra các cờ nâng cao và thay đổi left/top/width/height/opacity/hidden thực tế so với bản đã lưu; không dựa riêng vào cờ chế độ UI. Dữ liệu hình học lịch sử không bị xóa khi chỉ sửa chữ/ảnh. Undo cục bộ thông thường vẫn có ở mọi gói.

Free hiển thị footer Lovea sau nội dung ở renderer, ngoài vùng nội dung có thể cắt overflow. Paid tự bỏ footer theo quyền backend. Tài khoản lịch sử thiếu chứng từ không bị suy diễn ngày mua; cần owner đối chiếu trước khi nâng cấp.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.
