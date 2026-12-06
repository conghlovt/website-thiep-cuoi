# Editor tối giản, đầy đủ chức năng

Ngày: 05/12/2026. Yêu cầu người dùng: tinh gọn giao diện chỉnh sửa thiệp, giữ các chức năng đã có và các sửa lỗi của đợt112.

## Phạm vi

Chỉ thay shell editor, bố cục bảng công cụ và cách công bố tùy chọn. Không đổi HTML/ảnh/font/animation của mẫu, lưu nháp, dữ liệu cá nhân hóa, API, xác nhận máy chủ hoặc xuất bản.

## Thiết kế

- Một hành động chính: Xuất bản; Xem trước và Lưu nháp là hành động phụ.
- Tên cặp đôi/ngày lễ luôn hiện trong Nội dung. Các phần còn lại nằm trong nhóm mở/thu gọn native, giữ input được mount và giữ nội dung khi đóng.
- Checklist sáu mục có một điểm mở rõ ràng trong inspector. Bỏ các nút xuất bản/preview trùng với thanh trên; chế độ chạy thử vẫn có tại canvas và trong cửa sổ Xem trước.
- Vị trí ảnh là khay mở rộng. Công cụ xem thiệp phụ chuyển vào menu Thêm có tên; chạy thử và thu phóng vẫn ngay dưới canvas.
- Nền trắng/kem nhạt, một màu Wine, ít khung/bóng/badge. Giữ các màu báo lỗi/cảnh báo và trạng thái lưu có nghĩa.

## Nghiệm thu

Desktop/mobile không overflow, canvas và iframe giữ ổn định. Các nhóm có thể dùng Enter/Space; menu hỗ trợ Escape và trả focus. Tất cả công cụ cơ bản/nâng cao, chỉnh chữ/ảnh, lịch, nhạc, QR, layer, đổi mẫu, khôi phục, theme, undo, lưu, preview, chia sẻ vẫn có lối vào. Các đường lưu lỗi/thành công, loading Retry và dữ liệu đúng đợt112 tiếp tục hoạt động.
