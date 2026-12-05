# Đồng bộ thanh menu theo Về Lovea

Đã đồng bộ `/dang-nhap` và `/dang-ky` với header của `/ve-lovea` theo yêu cầu mới. Header dùng cùng nguồn CSS được nạp trực tiếp bởi component Header, nên truy cập thẳng trang tài khoản vẫn có đủ kiểu dáng; không phụ thuộc tải trang About trước.

Chung logo, khung89%/max1280px, cỡ chữ, nút pill, biểu tượng UserRound/Sparkles, chiều cao60–78px desktop/64px mobile. Trên điện thoại dùng logo và nút menu Burgundy44px, popup240px với bốn liên kết public và dòng đăng nhập. Đã bỏ biến thể nút chuyển tài khoản/popup264px riêng trong header; form vẫn có liên kết đăng nhập/đăng ký. Nền sáng của tài khoản dùng màu paper/Wine tương ứng trạng thái About sau cuộn; About giữ màu trên hero tối và chuyển màu khi cuộn.

Files: `Header.tsx`, `lovea-reference-header.css` mới, `lovea-about-reference.css` chuyển các quy tắc header sang file chung, `lovea-account-header.css` chỉ còn palette nền sáng, `lovea-account-compact.css` căn top theo chiều cao chung; DESIGN.md/sidecar/surface brief cập nhật hợp đồng hiện hành. Không sửa OAuth hoặc dữ liệu thiệp.

Chrome cục bộ:15 render ở320/390/820/1024/1440px cho cả ba route,12 assertion đạt, không runtime exception. Kiểm tra cùng chiều cao/logo/chữ/bo nút, popup và liên kết, vùng chạm44px, Escape trả focus, chạm ngoài đóng, vẫn đổi sang đăng ký và thấy form/provider, reduced-motion vẫn mở menu. Không tràn ngang. Độ rộng khung desktop có thể lệch theo scrollbar15px của từng trang; cả ba dùng đúng cùng công thức.

TypeScript/oxlint Header/build đạt, build mã thoát0. Detector không có lỗi/cảnh báo, còn2 gợi ý về cỡ chữ được giữ theo mẫu About tham chiếu. Tài liệu scoped đồng bộ và Graphify đã cập nhật/xuất HTML. Workspace gate vẫn có5 lỗi catalog/archive/tool path đã có từ trước, giữ ngoài phạm vi. Chưa kiểm thử thiết bị vật lý hoặc Safari/Firefox; không nhận định toàn bộ WCAG/hiệu năng từ lượt kiểm tra hẹp này.

Preview cục bộ tại `http://localhost:5183/dang-nhap` và `/dang-ky`; chỉ dùng trên máy chạy dự án, chưa xuất bản. Các báo cáo099 là bằng chứng lịch sử; hợp đồng header100 này thay phần menu264px/alternate-header trước đó.
