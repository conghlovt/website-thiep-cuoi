# Nghiệm thu trình duyệt với API và PostgreSQL thật

Kết quả cập nhật ngày 07/12/2026 sau khôi phục giao diện Liquid Glass: **9/9 kịch bản đạt**, 29 phản hồi HTTP thực, không giả lập route/API. Chromium chạy tại desktop 1440×900 và điện thoại 390×844. Không phát hiện lỗi JavaScript; Axe WCAG 2A/AA và 2.1AA có **0 vi phạm** tại login desktop và dashboard mobile.

Đã chạy toàn bộ vòng đời bằng tài khoản kiểm thử dùng một lần trong schema PostgreSQL cách ly: đăng nhập mật khẩu → tạo khóa MFA → tính TOTP RFC 6238 bằng Node crypto → xác minh → xác nhận đã lưu mã khôi phục → đọc dashboard thật. Dashboard hiện 2 khách hàng, 157 mẫu, 0 thiệp và 0 đơn chờ, đúng bộ dữ liệu kiểm thử. Reload giữ phiên đã xác thực và không hiển thị lại bộ mã khôi phục.

Trình duyệt nhận cookie riêng `lovea_owner_session` với `HttpOnly`, `SameSite=Strict`, path `/api/v1`; JavaScript không đọc được cookie này. Local storage chỉ có tùy chọn giao diện, session storage trống. Chưa xác minh MFA thì frontend không yêu cầu dashboard/danh sách phiên.

Phiên thứ hai đăng nhập trên mobile bằng mã khôi phục rồi mở bản thiết kế development. Desktop hiển thị hai phiên, xác nhận và thu hồi phiên mobile qua API thật; mobile kiểm tra lại, gỡ bỏ bản thiết kế và trở về đăng nhập. Mã khôi phục đã dùng bị từ chối, mã chưa dùng tiếp theo đăng nhập thành công. Đăng xuất từ bản thiết kế ở cả hai trình duyệt được máy chủ xác nhận; reload vẫn ở trạng thái chưa đăng nhập.

Lần kiểm tra này chạy trên frontend đã khôi phục sidebar/header/sheet Liquid Glass; xem thêm báo cáo workspace-restoration. Vite kiểm thử dùng cổng 5284 và proxy 18094 qua cấu hình tạm riêng, đã dừng sau khi hoàn thành. Cấu hình ứng dụng chính vẫn dùng backend 8093. Runner ghi marker hoàn tất để bài kiểm tra backend đóng API và xóa schema/fixture. Không sử dụng tài khoản Owner làm việc thật; khóa MFA, cookie và mã khôi phục chỉ giữ trong bộ nhớ của runner, không ghi vào ảnh/báo cáo.

Ảnh đã xem: `desktop-login.png`, `desktop-dashboard.png`, `desktop-security.png`, `mobile-login.png`, `mobile-dashboard.png`. Từng kiểm tra và trạng thái HTTP được ghi trong `results.json`; không có nội dung response nhạy cảm. Runner tái lập: `../admin-login-live.cjs`, cần fixture bỏ qua Git do bài kiểm tra `AdminOwnerDatabaseTest` cung cấp và cấu hình Vite kiểm thử tương ứng.
