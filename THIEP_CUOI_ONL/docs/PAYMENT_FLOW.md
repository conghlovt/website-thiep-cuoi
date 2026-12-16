# Thanh toán và đối soát

GET /api/v1/orders/quote?planCode=BASIC|VIP tính giá phía server. POST /orders/checkout chỉ nhận planCode/invitationId; backend chụp giá, phiên bản gói, bên nhận và quyền nguồn. Cùng yêu cầu đang chờ trả lại đơn cũ; đơn chờ gói khác yêu cầu hoàn tất/hủy. Thời hạn 30 phút. Không tự xuất bản thiệp sau thanh toán.

GET /orders/{id}, /orders/my-orders kiểm tra chủ sở hữu. POST /orders/{id}/cancel hủy đơn chưa thanh toán. Checkout giữ lựa chọn qua đăng nhập, hiển thị QR và nội dung chuyển khoản, trạng thái, lỗi và nút kiểm tra lại; polling có giới hạn, dừng khi trả kết quả hoặc hết hạn.

Webhook SePay xác thực Apikey hằng thời gian; đối chiếu provider ID, reference, tài khoản nhận, số tiền, chiều tiền và tiền tệ. Một transaction ghi payment, ledger và grant. Lặp webhook không nhân khoản thu/quyền. Lỗi kích hoạt rollback toàn bộ. Lệch tiền/bên nhận/tiền tệ, đến muộn hoặc quyền nguồn đã đổi chuyển REVIEW_REQUIRED, không tự kích hoạt.

Owner xác nhận chứng từ cần MFA gần đây, mã giao dịch, số tiền, tài khoản, bằng chứng và lý do. Đơn REVIEW_REQUIRED còn cần resolveReview=true và checkbox xác nhận riêng. Cấp gói thủ công nằm ở package_adjustments, không giả lập khoản thu. Refund giữ chứng từ/sổ lịch sử; không ngầm đổi gói.

Tài liệu SePay đã đối chiếu: https://developer.sepay.vn/vi/sepay-webhooks/xac-thuc ; https://docs.sepay.vn/tich-hop-webhooks.html ; https://developer.sepay.vn/vi/tien-ich-khac/test-mode/mo-phong-giao-dich . Chưa gọi ngân hàng thật hoặc tunnel Production.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.
