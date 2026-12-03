# Phương án thực hiện

Thêm illustratedEntryProfiles.json vào renderer bìa chung; chỉ các selector illustrated-* và các profile trong danh sách nhận diện mới. Tái sử dụng cơ chế chuẩn bị nội dung, khóa focus, mở theo thao tác và dọn lớp chuyển động đã có. Hỗ trợ bỏ tiền tố Bride/Groom viết bằng dấu hai chấm toàn chiều rộng khi đọc tên.

Mỗi bìa có ảnh/màu, vị trí chữ, vùng khách mời và cấu hình chuyển cảnh riêng. CL58/CL62 dùng ảnh tĩnh chụp nguyên khung từ video cảnh gốc, không chạy video trên bìa. Chụp thumbnail sau khi font/ảnh đã decode. Chỉ cập nhật sáu trường bìa trong 19 hàng danh mục và migration V9 cập nhật thumbnail/preview, không sửa thiệp khách.

Kiểm tra trình duyệt thực bằng CDP; chạy tương tác chuyển động ở tab trước mặt để tránh bộ lập lịch nền của Chrome làm sai thời gian đo. Đối chiếu hash nguồn và các hàng/trường danh mục không thuộc phạm vi.
