# Thời hạn tài khoản

users.first_free_published_at ghi lần xuất bản Free đầu tiên của tài khoản và có trigger chống reset. Free mới chưa xuất bản không có expires_at. Xuất bản đầu đặt expires_at=first+72 giờ. Xuất bản lại, đổi mẫu/slug, xóa thiệp không reset. Migration backfill lần xuất bản đã biết sớm nhất.

Basic dùng activatedAt tại xác nhận quyền cộng 2 năm theo Asia/Ho_Chi_Minh, sau đó lưu Instant UTC. Các thiệp chung tài khoản dùng cùng grant/thời hạn. VIP expires_at=NULL, không dùng ngày giả 2099. Snapshot lịch sử dùng điều khoản tháng/ngày đã mua.

Mỗi request public, RSVP và link khách kiểm tra thời hạn; scheduler đồng bộ grant/order mỗi 60 giây. Đúng mốc hết hạn là ngừng công khai. Nội dung/media/khách vẫn giữ. Trang public 403/410 hiển thị thông báo trung tính, không lộ tài khoản hay giao dịch.

Đã kiểm tra mốc 72 giờ và không reset sau xuất bản lại/xóa thiệp trên PostgreSQL. Đã kiểm tra năm nhuận/múi giờ bằng Clock cố định. Gia hạn Basic hết hạn chưa có chính sách tự mua: liên hệ owner để điều chỉnh được audit.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.
