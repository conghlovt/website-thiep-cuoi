# Kế hoạch và hướng thiết kế

Kế thừa cơ chế signature có sẵn, bổ sung profile độc lập và CSS giới hạn theo quartet. Không đổi cấu hình mẫu nguồn. Đối chiếu hash toàn bộ config và profile cũ, danh mục chỉ đổi bốn mục.

CL122: chữ lớn đỏ trên giấy trắng ngà, hai nếp thư tách dọc; không dùng ảnh có chữ sẵn. CL129: chân dung trong khung vòm đôi và sao vàng gốc, rút vòm lên. CL135: tên lệch trái và cửa sổ nắm tay, lật giấy theo gáy trái. CL153: ảnh biển, nét khung đỏ và tên dưới ảnh, hai cánh thư tách ngang. Mỗi bìa một điểm nhấn.

Dùng Chrome CDP kiểm tra thật và ghi bằng chứng tương tác, trạng thái nội dung, thời điểm cuộn; build, lint, kiểm tra danh mục rồi cập nhật graph.

## ??ng b? c? s? d? li?u

API ki?m tra th?c t? v?n tr? ?nh c? v? initializer ch? seed m?t l?n. B? sung V4 ch? c?p nh?t thumbnail_url cho ??ng b?n original_slug, ?p d?ng SQL v?o PostgreSQL c?c b? trong transaction. Ch?p baseline v? ??i chi?u m?i tr??ng, x?c nh?n thi?p ng??i d?ng kh?ng ??i, API tr? ??ng b?n URL m?i; ki?m tra migration ch?y l?p an to?n trong transaction rollback. Kh?ng ??i m? Java ho?c c? ch? seed chung.
