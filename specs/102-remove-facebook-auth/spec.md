# Gỡ đăng nhập Facebook

Yêu cầu: bỏ luồng đăng nhập/đăng ký Facebook khỏi Lovea; giữ email và Google đang chạy.

- Hai trang `/dang-nhap`, `/dang-ky` chỉ có Google và form email; bỏ cả nút, logo và ghi chú Facebook.
- API provider chỉ trả Google; không đăng ký OAuth client hay xử lý hồ sơ Facebook, kể cả khi môi trường cũ còn biến cấu hình Facebook.
- Cập nhật cấu hình mẫu, hướng dẫn hiện hành và hợp đồng thiết kế tương ứng. Giữ hồ sơ kiểm thử cũ như bằng chứng lịch sử.
- Không xóa dữ liệu tài khoản, bảng identity, migration cũ, danh mục hoặc nội dung thiệp. Các nguồn Facebook ngoài xác thực không thuộc phạm vi.
- Kiểm tra build frontend, backend tests, render mobile/tablet/desktop, trạng thái Google và loại bỏ endpoint Facebook.

Trạng thái bàn giao: cục bộ, chưa commit/push hoặc xuất bản. Chưa thực hiện consent bằng tài khoản người dùng.
