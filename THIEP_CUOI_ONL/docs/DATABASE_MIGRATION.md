# Migration và rollback

V24__account_packages_and_pricing_policy.sql là migration bổ sung. Không sửa/xóa V1..V23, không truncate dữ liệu thiệp/media/khách/lịch sử mua. Đã chạy V1..V24 trên schema PostgreSQL dùng riêng cho QA và tự dọn schema thử nghiệm sau khi kết thúc; backend QA8095 cũng đã khởi động trên schema riêng và được dọn sau kiểm tra HTTP; chưa tự áp dụng vào dữ liệu vận hành.

Thay đổi: pricing_plans/pricing_plan_versions; entitlement_grants (snapshot, activated/purchased/first publication, previous grant, version, price, legacy); users (current entitlement, first Free publication); wedding_invitations (entitlement reference); pricing_orders (expiry/source/previous/order type/currency/original/credit). Thêm support_tickets, package_adjustments, index/constraint và trigger bất biến. Premium ngừng bán, không xóa lịch sử. Basic cũ 199.000đ/3 thiệp và Premium cũ 299.000đ/5 thiệp giữ snapshot riêng.

Trước triển khai: sao lưu PostgreSQL và media, kiểm tra khôi phục, đối chiếu grant lịch sử/chứng từ, thử migration trên bản sao được bảo vệ. Deploy backend và web/admin tương thích cùng phiên bản; frontend từ chối cấu hình public không đủ trường thay vì hiển thị sai giá.

Rollback ưu tiên ứng dụng về bản đã kiểm tra tương thích với schema bổ sung, giữ nguyên schema và toàn bộ đơn/grant mới. Không chạy DROP COLUMN/TABLE hay sửa Flyway checksum để quay lại. Nếu phải khôi phục backup, dừng nhận webhook/checkout và đối chiếu tất cả giao dịch phát sinh sau backup trước khi mở lại, tránh mất khoản thu và cấp quyền hai lần. Chưa diễn tập restore backup môi trường vận hành.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.
