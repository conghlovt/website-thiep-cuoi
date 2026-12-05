# Tinh chỉnh avatar trong thanh menu — 04/12/2026

Phạm vi hẹp: AccountMenu.tsx và account-menu.css. Giữ ảnh Google/initials,7 mục dropdown, liên kết Google refresh, đăng xuất, Header/sidebar/auth và nội dung các trang.

Baseline thực tế: trigger72×44/ảnh36 trên mọi màn hình; parent inline baseline gây lệch tâm khoảng1,8px trong public Header và0,5px dashboard. Không phát hiện tràn viewport hoặc lỗi chuyển avatar↔hamburger ở baseline.

Điều chỉnh: parent flex loại khoảng hở baseline; ảnh30px; trigger58×44 trên tablet/desktop,44×44 tròn và ẩn chevron dưới640px. Palette trong suốt nhẹ trên hero tối, giấy/Wine khi cuộn hoặc nền sáng; focus tương ứng rõ ràng. Dropdown vẫn304px, có cuộn nội bộ màn hình thấp và safe-area bên phải mobile. Không thêm engine/animation hoặc backend/API.

Kiểm tra: render Home/catalog/About/bảng giá/hỗ trợ và dashboard trên320–1920px, chạm/chuột/bàn phím/focus/Escape/outside, đổi chiều/chiều cao thấp, ảnh thiếu/hỏng, đủ7 mục, menu lẫn nhau; build/lint, cập nhật Graphify và ảnh bàn giao. Dữ liệu browser là fixture QA, không phiên đăng nhập thật.
