# Đồng bộ menu với trang Về Lovea

Yêu cầu: thanh menu trên trình duyệt đồng bộ theo `/ve-lovea`. Áp dụng component Header công khai dùng chung: trang chủ, kho mẫu và bộ sưu tập, bảng giá, hỗ trợ, hướng dẫn, pháp lý, tài khoản và Thiệp của tôi. Editor, admin và nội dung thiệp không nằm trong shell này.

- Dùng cùng khung, chiều cao, logo, chữ, khoảng cách và nút pill của Về Lovea.
- Dùng cùng menu thu gọn và hành vi đóng khi chọn trang, bấm ngoài, đổi focus hoặc Escape.
- Giữ active route, hành vi tài khoản, điều hướng tạo thiệp và palette tối/sáng phù hợp với nền và vị trí cuộn.
- Không thay đổi nội dung các trang, tính năng đăng nhập Google/email, danh mục, bìa hoặc chuyển động thiệp.

Nguyên nhân đã đo trong Chrome1440px trước sửa: Về Lovea78px/logo37px/nav11px position static; trang chủ/kho mẫu/bảng giá/hỗ trợ72px/logo30px/nav13px position fixed. Trên390px chiều cao64px so với66px.

Kiểm tra: đối chiếu geometry giữa các route trên desktop/tablet/mobile; menu chuột/chạm/bàn phím, cuộn, chuyển route trực tiếp và SPA; trạng thái khách/đã đăng nhập giả lập riêng cho UI; build/lint; cập nhật Graphify. Cục bộ, chưa xuất bản.
