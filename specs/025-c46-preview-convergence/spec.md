# Đặc tả Hoàn thiện Mẫu Thiệp Cưới C46 (`thiep-cuoi-46` / `CL-046`)

**Mã tính năng**: `025-c46-preview-convergence`  
**Ngày cập nhật**: 2026-11-18  
**Trạng thái**: Sẵn sàng nghiệm thu  
**Mẫu ưu tiên**: `C46` (`id: cl-thiep-cuoi-46`, `originalSlug: thiep-cuoi-46`, `name: Thiệp cưới vòm trắng đỏ đô`)

## 1. Bối cảnh & Yêu cầu chức năng
Hoàn thiện toàn diện luồng xem mẫu thiệp `C46` (cả bản HTML standalone `/legacy/cinelove/templates/thiep-cuoi-46/index.html` và trình xem nhúng `/templates/cl-thiep-cuoi-46/preview`) cùng runtime dùng chung, bảo toàn bố cục vòm trắng đỏ đô `500×6881` và bộ dữ liệu gốc:

- **FR-001 (Mở thiệp & Tiêu đề)**: Giữ nguyên cơ chế `openingEffect: None`, toàn bộ 53 `TextBox`, 24 `MaterialBox`, 22 `PhotoBox` hiển thị rõ nét, không cắt chữ hay che khuất; văn bản thương hiệu cũ đã được chuẩn hóa sạch (`Grand Palace`).
- **FR-002 (Nút Chỉ đường & Google Maps)**: 3 nút `"Chỉ đường"` (`9AU_53rdki`, `lbU2J61wmo`, `rSyPUHsOKW`) dù `hyperlink` trong cấu hình gốc để rỗng (`""`) và mẫu không chứa node `UnifiedMap`/`SimpleMap` vẫn phải tự động suy luận địa chỉ theo cột/vị trí gần nhất trên thiệp (Nhà Trai: `Tư Gia Nhà Trai, Đề Thám - TP.Thái Bình`; Khách sạn cột phải: `Khách sạn Grand Palace`) để gắn thẻ `<a data-cl-hyperlink="true" href="https://www.google.com/maps/search/?api=1&query=...">`.
- **FR-003 (Ảnh sạch watermark & Khôi phục cục bộ)**: 3 ảnh cô dâu chú rể có vết lỗi xóa watermark trong `thiep-cuoi-46` được khôi phục cục bộ chính xác trong bounding box (`outsideRegionExact: true`, `outsideDiffPixels === 0` so với bản inpainted gốc):
  - `be6435a9-ec6c-4a04-837f-b37fefbfe30e.jpg` (`9d479095c31c3222fc1ed7f3-v2.webp`, `1059×704`, đồng thời là `thumbnailUrl` và `showcaseUrl` của C46): vá vùng miệng/răng (`b2`) và cổ tay/phông (`b3`) từ khung hình dọc sạch cùng buổi chụp (`63b7b491ad8b74c594f7eed7.webp`).
  - `e13442cb-f4d8-4e42-becc-a67a7f99c1ee.png` (`8285c8ea2200e5ce61446fbf-v2.webp`, `570×762`): vá vùng mắt phải chú rể (`b1`) bằng bản phục dựng sạch.
  - `6c3873c4-4e61-41d7-b6c1-441bcc3f4e06.png` (`ea2cccb16715b86e8fd2702e-v2.webp`, `568×762`): vá vùng cổ áo vest xám & mắt chú rể (`b1`) bằng bản phục dựng sạch.
- **FR-004 (Lịch, Đếm ngược, RSVP, QR & Runtime sạch)**: Lịch (`DSWo1uR0t8`), đếm ngược (`xS5uZJ9yBt`), RSVP (`fa9OGZN4ZZ`, nhập tên, chọn tham dự, chọn số khách bằng chuột/cảm ứng/bàn phím + thông báo demo), QR SVG offline (`3OO_79sfzW`), ẩn thanh `#cinelove-toolbar` và `.toolbar-toggle-button`/`.toolbar-toggle-pill`, không hiển thị nút mắt lời chúc nổi.
- **FR-005 (Kiểm thử đa thiết bị)**: Xác minh trên trình duyệt thật ở bản build production tại cả `390×844` (mobile) và `1280×800` (desktop), chạy oxlint, vite build và bộ kiểm tra ảnh/cấu hình sạch.
