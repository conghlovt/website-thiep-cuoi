# Dùng luồng đăng nhập Owner local

Mở **http://localhost:5184/admin/login**. Tài khoản kiểm thử được tạo riêng trong
PostgreSQL local theo yêu cầu; email và mật khẩu được bàn giao trong tin nhắn kết quả.
Đây là email miền kiểm thử, không cần tài khoản Gmail hoặc gửi email xác minh.

1. Nhập email và mật khẩu rồi chọn **Tiếp tục đăng nhập**.
2. Lần đầu, chọn **Tạo khóa xác thực**. Trong Google Authenticator, Microsoft
   Authenticator hoặc ứng dụng tương thích, thêm tài khoản bằng **khóa thiết lập**
   hiển thị trên trang, chọn loại dựa trên thời gian.
3. Nhập mã sáu số trong ứng dụng rồi chọn **Xác minh và đăng nhập**. Đồng hồ điện thoại
   nên tự đồng bộ thời gian. Mã đã đăng nhập thành công không dùng lại được.
4. Sao chép hoặc tải bộ mã khôi phục, cất riêng, tích xác nhận đã lưu rồi vào Control
   Center. Bộ mã chỉ hiện một lần; mỗi mã chỉ dùng được một lần.
5. Lần đăng nhập sau dùng mã Authenticator; nếu không dùng được ứng dụng, chọn liên kết
   dùng mã khôi phục. Sau đăng nhập, **Bảo mật** cho phép thu hồi từng phiên hoặc đăng
   xuất mọi thiết bị.

Sau đăng nhập, khung Liquid Glass có lại sidebar tám nhóm, tìm kiếm nhanh và nút
sáng/tối. Trang tổng quan đọc số liệu thật từ DB. Các module nghiệp vụ còn chờ tích
hợp API hiển thị trạng thái kết nối rõ ràng.

Chế độ **Xem bản thiết kế** đã được gỡ theo yêu cầu. Admin mở trực tiếp workspace
Liquid Glass với số liệu và phiên thật, dùng chung ở development và production.

## Khởi động lại

Từ `D:\developer\Website\THIEP_CUOI_ONL`, bật PostgreSQL bằng `docker compose up -d
postgres` nếu DB chưa chạy. Mở hai terminal:

```powershell
cd D:\developer\Website\THIEP_CUOI_ONL\be
.\start-local.ps1 -Offline
```

```powershell
cd D:\developer\Website\THIEP_CUOI_ONL\fe\admin
npm run dev
```

Nếu Maven chưa có đầy đủ dependency trong cache, bỏ `-Offline`. Giữ nguyên hai file
riêng `.jwt-local-secret` và `.admin-mfa-local-key` trong `be`; không đưa chúng vào Git.
Tài khoản và MFA nằm trong DB, không cần tạo lại mỗi lần khởi động.

## Khi không vào được

- **Không kết nối được hệ thống**: kiểm tra API cổng 8093 và DB cổng 15433; Admin cần
  proxy `/api/v1` đang có trong cấu hình Vite.
- **Cấu hình bảo mật Owner chưa sẵn sàng**: dùng `start-local.ps1`; chạy Maven trực tiếp
  cần cấp cả `JWT_SECRET` và `ADMIN_MFA_KEY` cho tiến trình.
- **Email hoặc mật khẩu không chính xác**: dùng đúng Owner, tài khoản khách hàng không
  có quyền Admin. Thử sai nhiều lần sẽ bị giới hạn tạm thời.
- **Mã xác thực chưa đúng hoặc đã được sử dụng**: kiểm tra giờ điện thoại, đợi mã mới
  hoặc dùng một mã khôi phục chưa dùng. Phiên chờ MFA hết hạn sau 5 phút.
- **Phiên đã hết hạn/bị thu hồi**: đăng nhập lại; phiên đầy đủ tối đa 8 giờ.
- **Yêu cầu không đến từ trang quản trị đã cấu hình**: dùng localhost:5184 hoặc
  127.0.0.1:5184. Origin khác cần cấu hình allowlist phía backend chính xác.

Đổi mật khẩu local bằng `be\setup-owner.ps1 -Email '<email Owner>' -ResetPassword
-SkipBuild`: công cụ hỏi mật khẩu kín và thu hồi các phiên cũ. Nó giữ nguyên MFA đã
đăng ký; mất cả ứng dụng lẫn mã khôi phục cần xử lý đặc quyền riêng, không có đường
bỏ qua MFA công khai. Đưa lên môi trường thật cần HTTPS, cookie Secure, khóa MFA riêng
và tài khoản riêng do Owner quản lý; đợt này chỉ triển khai local.
