# Kiểm tra bảo mật đăng nhập

- Đã biên dịch frontend và chạy các kiểm thử backend liên quan đến JWT, OAuth, quyền truy cập và giới hạn đăng nhập. Kiểm thử dùng mock, chưa xác minh migration trên PostgreSQL hay trình duyệt với tài khoản thử nghiệm.
- Đã bổ sung thu hồi token trên máy chủ cho đăng xuất; mỗi token mới có định danh duy nhất. Lưu token HttpOnly và bảo vệ CSRF chưa được triển khai.
- Security-audit với ảnh chụp riêng 10 file liên quan đã phát hiện hai vấn đề chặn phát hành: dùng địa chỉ proxy chung có thể chặn toàn bộ khách hàng; giới hạn theo email có thể bị lợi dụng để khóa tài khoản. Gate trả mã 1. Cần xử lý T009 và T010 và chạy lại rà soát trước khi đưa thay đổi vào vận hành.

## Đăng nhập và đăng ký — kiểm thử Playwright

- Tái hiện lỗi: cả đăng nhập và đăng ký lưu token dù phản hồi thành công thiếu thông tin tài khoản. Hai kiểm thử hồi quy thất bại trước khi sửa và đạt sau khi xác thực phản hồi trước khi lưu token.
- Tái hiện và sửa việc gửi số điện thoại đăng ký với tên `phone` thay vì `phoneNumber` theo hợp đồng backend.
- Bảy kiểm thử Chromium đạt: mật khẩu sai, yêu cầu đồng ý điều khoản, lỗi email đã tồn tại, trường số điện thoại, đăng nhập/đăng ký thành công và phản hồi không đầy đủ. Tất cả API xác thực trong các kiểm thử này đều giả lập; không chứng minh luồng backend hay PostgreSQL thực tế.
- Bản dựng frontend và các kiểm thử backend JWT/OAuth được chọn đã qua. Security-audit của riêng thay đổi frontend và cấu hình kiểm thử không có phát hiện mới; hai phát hiện về rate limit trước đó và việc lưu token trong localStorage vẫn còn mở.
