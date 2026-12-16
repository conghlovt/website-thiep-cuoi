# Nâng cấp

Free → Basic: 149.000đ. Free → VIP: 259.000đ. Basic hiện hành đang hoạt động → VIP: 110.000đ theo cấu hình giá hiện hành. Quote và đơn đều được server tính. Không cho mua trùng gói, hạ cấp VIP hoặc tự thu phí gia hạn Basic hết hạn khi chưa có chính sách.

Kích hoạt tạo grant mới với previous_grant_id, giữ grant/đơn cũ và đổi con trỏ users.current_entitlement_id. Giữ nguyên ID thiệp, slug, nội dung, ảnh, khách và phản hồi. Pending order lưu source_grant_id; quyền thay đổi giữa tạo đơn và nhận tiền sẽ được đối soát.

Basic/Premium lịch sử giữ snapshot và thời hạn đã mua. Không đổi tên Premium sang VIP hàng loạt. Tài khoản chỉ có nhãn trả phí thiếu điều khoản đáng tin được đánh dấu LEGACY_REVIEW_REQUIRED: không tự tạo ngày mua hoặc ngừng thiệp cũ vì một ngày hết hạn suy đoán.

Owner có thể cấp gói hiện hành hoặc gia hạn/điều chỉnh quota với xác nhận, lý do, MFA và audit; thao tác không được tính là giao dịch bán.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.
