# Hệ thống gói Lovea

Nguồn bán hiện hành là pricing_plans và pricing_plan_versions trong PostgreSQL. Public API chỉ chiếu các trường giá/nội dung và bảng so sánh đã cho phép. Giao diện không dùng bảng giá dự phòng viết cứng.

| Gói | Giá một lần | Thiệp | Khách mỗi thiệp | Thời hạn |
|---|---:|---:|---|---|
| Free | 0đ | 1 | 20 | 72 giờ từ lần xuất bản đầu của tài khoản |
| Basic | 149.000đ | 2 | Không giới hạn theo gói | 2 năm lịch từ kích hoạt |
| VIP | 259.000đ | 3 | Không giới hạn theo gói | Không tự hết hạn khi dịch vụ còn duy trì |

Tất cả mẫu, chỉnh sửa nội dung/ảnh, hiệu ứng, album, nhạc, video cưới và bản đồ có ở mọi gói. Basic được khuyên dùng. Không có phân cấp chất lượng ảnh.

Trước đây OrderService có giá dự phòng và quyền rải rác theo nhãn gói. Hiện quote/checkout và các cổng quyền sử dụng đi qua PlanEntitlementService; snapshot giao dịch tách khỏi cấu hình bán tương lai. Catalog không gắn huy hiệu tầng gói.

Đọc PLAN_ENTITLEMENTS.md, PAYMENT_FLOW.md và TESTING_REPORT.md trước khi nghiệm thu. Chạy localhost: PostgreSQL hiện có, backend ./mvnw.cmd spring-boot:run với cấu hình môi trường của dự án; web npm run dev tại fe/web (5183), admin tại fe/admin (5184). Proxy hiện trỏ backend 8093; không chạy nhiều backend vào cùng database khi thử migration. Không đưa secret vào mã nguồn.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.
