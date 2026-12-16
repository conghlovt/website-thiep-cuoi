# Kiểm tra giao diện đăng nhập Owner

Kết quả: **11/11 kịch bản đạt**, không có lỗi JavaScript. Chạy trên Chromium với giao diện desktop 1440px và điện thoại 390px, sử dụng các phản hồi API giả lập theo hợp đồng 121. Đây là kiểm tra hành vi frontend; kết quả không thay thế kiểm thử backend, cookie và dữ liệu thật.

## Phạm vi đã kiểm tra

- Mở đường dẫn quản trị cần quyền: chuyển đến biểu mẫu đăng nhập, giữ đường dẫn nội bộ, chưa gọi dữ liệu riêng tư.
- Bàn phím, nhãn biểu mẫu, ẩn/hiện mật khẩu, thông báo sai thông tin và thử lại khi lỗi mạng.
- Thiết lập MFA bằng khóa thủ công/ứng dụng, mã sáu số sai, trạng thái chờ không mở bảng tổng quan.
- Mã khôi phục xuất hiện một lần, tải tệp và yêu cầu xác nhận đã lưu trước khi tiếp tục.
- Trang tổng quan lấy số từ API; module chưa nối API hiển thị trạng thái chưa sẵn sàng.
- Danh sách phiên, xác nhận thu hồi, gửi CSRF; đăng xuất tất cả chỉ trở về trang đăng nhập sau xác nhận của máy chủ. Lỗi đăng xuất giữ trạng thái hiện tại để có thể thử lại.
- Đăng nhập lần sau bằng mã khôi phục, không hiện lại bộ mã ban đầu.
- Kiểm tra lại phiên khi quay về cửa sổ: phiên bị thu hồi chuyển về đăng nhập với thông báo rõ ràng.
- Giao diện sáng/tối, không tràn ngang ở 390px. Axe WCAG 2A/AA và 2.1AA: **0 vi phạm** trên các trạng thái login và tổng quan đã quét.
- Bộ nhớ trình duyệt chỉ ghi lựa chọn giao diện `lovea_control_theme`; không lưu phiên, khóa MFA hoặc mã khôi phục.

## Kiểm tra mã và bản dựng

`npm run lint`, `npm run build`, `npm run verify:production`: **đạt**. Đã kiểm tra thêm bản dựng khi biến `VITE_ADMIN_DEMO=true` được đặt: demo vẫn bị loại khỏi production. Bản dựng cuối có JavaScript 286,08 kB (gzip 90,85 kB) và CSS 45,67 kB (gzip 9,64 kB). Impeccable detector không tìm thấy vấn đề trên màn hình auth và CSS mới.

Giao diện giữ font Be Vietnam Pro, logo, màu và token sáng/tối đang có. Ảnh kiểm tra dùng dữ liệu và khóa MFA giả; không có thông tin đăng nhập thật. Tệp `results.json` ghi lại từng kịch bản, các ảnh PNG cùng thư mục ghi lại login desktop, MFA, recovery mobile, dashboard mobile, security desktop và login tối mobile.

Lệnh chạy lại từ gốc workspace: `node specs/121-admin-owner-login/browser-checks/admin-login.cjs`. Runner dùng các gói Playwright tạm đã có tại `.tmp-control-center-qa/node_modules`, không thêm phụ thuộc vào ứng dụng. Backend thật, origin cookie, chống CSRF và vòng đời phiên được kiểm tra riêng trong đợt nghiệm thu tích hợp.
