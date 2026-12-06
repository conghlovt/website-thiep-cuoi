# Kiểm tra bản editor tối giản

Ngày05/12/2026. Trạng thái cục bộ, chưa commit/push/xuất bản đợt113. Toàn bộ thay đổi chưa commit của đợt112 được giữ lại.

## Giữ đầy đủ chức năng

| Chức năng | Lối vào sau tinh gọn |
|---|---|
| Tên cặp đôi, ngày lễ | Nội dung → Thông tin chung, luôn hiện |
| Toàn bộ chữ, ảnh, bản đồ, lịch trong từng phần | Nội dung → mở nhóm tương ứng; tìm kiếm mở các nhóm khớp |
| Đổi ảnh/căn khung | Ảnh; shortcut trong từng phần; khay Vị trí ảnh dưới canvas |
| Font, màu, căn lề, cỡ chữ, crop ảnh, lịch, tọa độ, preset | Chọn node → Thuộc tính; Nâng cao giữ nguyên các công cụ chuyên sâu |
| Ngày/giờ, địa điểm, nhắc lịch | Lịch & sự kiện |
| Nhạc, hiệu ứng hạt | Âm nhạc; shortcut nghe thử/đổi hiệu ứng tại Thêm |
| Tài khoản và ảnh QR | Tiện ích; xem hộp QR tại Thêm |
| Layer, đổi mẫu, khôi phục | Nâng cao → Các lớp / Đổi mẫu / Khôi phục |
| Undo, nền vùng làm việc | Menu ba chấm cạnh tên thiệp |
| Animation, bìa/ruột, lên đầu/cuối | Thêm → bảy công cụ xem thiệp, đều có tên |
| Chạy thử, tốc độ, tạm dừng/phát lại/dừng | Chạy thử dưới canvas; chế độ chạy thử trong Xem trước |
| Zoom/vừa khung | Ngay dưới canvas |
| Lưu nháp, preview, publish/chia sẻ | Header; các dialog và API giữ nguyên |
| Checklist sáu mục | Thuộc tính → Kiểm tra trước khi xuất bản, có link đến đúng công cụ |

Không xóa handler nghiệp vụ, dữ liệu mẫu hoặc chức năng. Bỏ badge trang trí và ba nút lặp trong inspector; các luồng đó có sẵn tại header/preview. Nhóm details giữ control mount, nên đóng/mở không làm mất dữ liệu.

## Kiểm tra đã chạy

| Bộ kiểm tra | Chrome | Edge |
|---|---:|---:|
| Responsive/keyboard/touch/AX + progressive disclosure |127/127|127/127|
| Lưu/xuất bản/clipboard/focus/lỗi backend giả lập |53/53|53/53|
| Loading Retry,8s chậm/20s timeout |9/9| Không chạy bộ timer riêng |
| Dữ liệu tên/vai/ngày, sửa và tải lại trên5 mẫu |47/47| Không chạy bộ dữ liệu riêng |

Tổng416 assertion đạt. Không có exception không bắt trong báo cáo. 10 viewport từ320 đến1920px, có màn hình ngang844×390. Bộ kiểm tra mới thực sự mở các nhóm và menu, dùng Enter/Space/touch/Escape và kiểm tra đủ bảy công cụ canvas; không coi control ẩn là đã thao tác được.

TypeScript/Vite build đạt. Lint exit0, còn7 warning có sẵn. `git diff --check` đạt. Graphify được cập nhật và xuất lại HTML. Rà React Best Practices: không thêm thư viện/fetch/effect reset form; useId ổn định, menu được định vị khi mở, không có cập nhật vị trí mỗi frame.

Ảnh before/after trong `browser-checks/`, chụp sau khi font và ảnh đầu trang sẵn sàng. Các bộ API dùng fixture và profile riêng, không tạo tài khoản/ghi DB/xuất bản thiệp khách thật. Chưa kiểm tra Safari/Firefox, thiết bị vật lý hoặc bàn phím ảo iOS.

Link đã kiểm tra render: http://localhost:5183/editor-template/thiep-cuoi-122 . Địa chỉ này chỉ dùng trên máy chạy dự án; chưa cung cấp URL công khai hoặc LAN trong đợt này.
