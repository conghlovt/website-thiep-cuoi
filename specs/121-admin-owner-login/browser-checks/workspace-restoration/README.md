# Kiểm tra khôi phục giao diện Admin

Bộ kiểm tra này là bằng chứng lịch sử trước yêu cầu gỡ chế độ bản thiết kế. Không
chạy các assertion mở preview với ứng dụng hiện tại; xem `../preview-removed/`.

Runner `../workspace-restoration.cjs` kiểm tra giao diện Liquid Glass sau lớp đăng
nhập Owner. API được mô phỏng rõ ràng bằng tài khoản `owner@example.invalid` và số
liệu tổng hợp riêng cho lần kiểm tra. Kết quả này bổ sung cho
`../admin-login-live.cjs`, không thay thế bằng chứng đăng nhập thật với PostgreSQL.

Phạm vi kiểm tra:

- Truy cập thẳng đường dẫn nghiệp vụ kèm tham số đoán xem thiết kế khi chưa đăng
  nhập hoặc mới qua mật khẩu đều quay về bước xác thực; business store mẫu không
  được khởi tạo/đọc/ghi. Chế độ xem thiết kế chỉ bật bằng nút sau khi xác thực.
- Sau MFA, mặc định mở workspace có đủ tám mục điều hướng, lấy số liệu dashboard
  từ API; không khởi tạo dữ liệu mẫu.
- Các phần nghiệp vụ chưa có API hiển thị trạng thái kết nối trung thực; trang
  Bảo mật sử dụng danh sách phiên từ API riêng.
- Tìm kiếm bằng bàn phím, Escape, menu điện thoại, đổi giao diện, đăng xuất lỗi và
  đăng xuất thành công hoạt động trên desktop 1440px và mobile 390px.
- Xem thiết kế là hành động rõ ràng, chỉ có ở bản DEV sau xác thực. Cả 19 đường
  dẫn nghiệp vụ cũ, bao gồm chuyển hướng Cài đặt, được kiểm tra trong chế độ này;
  có nhãn dữ liệu mô phỏng, trở về workspace thật và đăng xuất được. Runner chuyển
  đường dẫn bằng history/popstate trong cùng SPA để giữ lựa chọn xem thiết kế
  trong bộ nhớ; tải lại trình duyệt phải trở về workspace thật.
- Bản build production không hiện lối vào xem thiết kế và tham số URL không mở
  dữ liệu mẫu, kể cả với phiên Owner đã xác thực.
- Ảnh chụp chỉ chứa số liệu kiểm thử hoặc dữ liệu mẫu đã ghi nhãn; không chụp
  khóa MFA, mã khôi phục, mật khẩu, cookie hoặc hồ sơ khách hàng thật.

Chạy từ gốc workspace sau khi frontend sẵn sàng:

```powershell
$env:ADMIN_UI_QA_ORIGIN = 'http://localhost:5184'
$env:ADMIN_UI_QA_PRODUCTION_ORIGIN = 'http://127.0.0.1:5384'
node specs/121-admin-owner-login/browser-checks/workspace-restoration.cjs
```

`ADMIN_UI_QA_PRODUCTION_ORIGIN` trỏ tới `vite preview` của bản build production.
Không đặt biến này thì runner ghi rõ phần production chưa chạy. Các ảnh, kết quả
JSON và báo cáo nằm cạnh tệp này. Chromium chạy headless qua Chrome cục bộ; kích
thước mobile là mô phỏng trình duyệt, không phải thử nghiệm thiết bị vật lý.
