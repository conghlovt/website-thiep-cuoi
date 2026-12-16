# Kết quả kiểm tra khôi phục workspace Admin

**Ghi chú lịch sử**: Báo cáo này ghi nhận lúc bản xem thiết kế còn tồn tại. Sau đó
người dùng yêu cầu gỡ chế độ này; xem `../preview-removed/` và hướng dẫn hiện tại.

Ngày kiểm tra: 07/12/2026. Giao diện Liquid Glass đã vượt qua kiểm tra desktop
1440×900 và mobile 390×844 bằng Chrome headless. Đây là lần kiểm tra tiếp theo
trên giao diện đã khôi phục; các báo cáo trước vẫn mô tả thời điểm ban đầu.

| Bộ kiểm tra | Kết quả | Nguồn dữ liệu |
|---|---|---|
| `workspace-restoration.cjs` | 12 nhóm kiểm tra, 45 lượt đường dẫn, 4 quét axe không có vi phạm | API giả lập rõ ràng, tài khoản `.invalid`; DEV 5184 và production preview 5384 |
| `admin-login.cjs` | 11 nhóm kiểm tra đạt | API giả lập cho lỗi và trạng thái xác thực |
| `admin-login-live.cjs` | 9 nhóm kiểm tra, 29 phản hồi API thật | Backend 18094, PostgreSQL schema kiểm thử dùng một lần; không mock HTTP |

Workspace mặc định giữ đủ tám mục menu, lấy năm số liệu tổng quan từ API và
không đọc/ghi business store mẫu. Bảy mục nghiệp vụ còn lại hiển thị đúng màn
hình và trạng thái đang kết nối, không tự tạo dữ liệu khách hàng hoặc tài chính.
Tìm kiếm bằng Ctrl+K, Escape trả focus, menu điện thoại và đổi Daylight/Dark Glass
đã hoạt động; trang không tràn ngang ở các kích thước được kiểm tra.

Nút **Xem bản thiết kế** chỉ xuất hiện trong DEV sau phiên Owner đã xác thực.
Cả 19 đường dẫn nghiệp vụ cũ, gồm chuyển hướng Cài đặt, đều render ở hai kích
thước. Runner dùng history/popstate trong SPA để giữ lựa chọn xem thiết kế trong
bộ nhớ. Nhãn dữ liệu mẫu luôn hiện; nút **Về quản trị thật** và tải lại trang đều
trở về workspace thật. Truy cập chưa đăng nhập, phiên còn chờ MFA, và tham số URL
đoán trước đều không khởi tạo business store. Bản production đã build không có
nút xem thiết kế và không mở dữ liệu mẫu bằng tham số URL.

Đăng xuất lỗi giữ nguyên workspace và hiển thị thông báo lỗi. Đăng xuất thành
công rời khỏi workspace và tải lại vẫn ở trang đăng nhập. Kiểm tra API thật đã
xác nhận: thu hồi phiên điện thoại khi đang xem thiết kế làm giao diện mẫu được
gỡ bỏ sau tái kiểm tra phiên; đăng xuất từ bản thiết kế trên desktop và mobile
đều được backend xác nhận. Cookie HttpOnly/SameSite=Strict, MFA, mã khôi phục
dùng một lần và phiên sau reload tiếp tục đạt các kiểm tra hồi quy.

Ảnh minh họa:

- [Tổng quan thật desktop](desktop-real-overview.png), [Dark Glass](desktop-real-dark.png).
- [Tổng quan thật mobile](mobile-real-overview.png), [menu mobile](mobile-real-menu.png).
- [Bản thiết kế đầy đủ](desktop-preview-overview.png), [studio mẫu thiệp](desktop-preview-editor.png).
- [Đơn hàng mẫu mobile](mobile-preview-orders.png), [bản build production](production-real-overview.png).

Giới hạn: đây là viewport mobile mô phỏng, chưa phải thiết bị vật lý. Axe chỉ
quét bốn trạng thái đại diện, không phải chứng nhận toàn bộ WCAG. Các thao tác
nghiệp vụ ngoài dashboard và bảo mật vẫn đang chờ API; việc khôi phục thiết kế
không xác nhận chúng đã hoạt động với dữ liệu thật. Ảnh không chứa khóa MFA,
mã khôi phục, mật khẩu, cookie hoặc hồ sơ khách hàng thật.
