# C42 — sửa ảnh sạch watermark

Đã thay cách đưa ảnh gốc có logo trở lại bằng bản sửa cục bộ trên ảnh đã sạch watermark. Phạm vi nghiệm thu lần này là C42.

- Kiểm tra trực quan 11 ảnh: giữ 6 ảnh sạch còn tốt, sửa 5 ảnh bị lỗi.
- Bốn ảnh dùng vùng sửa từ công cụ AI tích hợp `image_gen`; mắt cô dâu dùng vùng ảnh sạch từ chính cùng bức ảnh ở khung rộng hơn, căn chỉnh trước khi ghép để giữ đúng khuôn mặt.
- Chỉ thay vùng lỗi nhỏ; kiểm tra pixel ngoài vùng sửa giữ nguyên hoàn toàn, lưu WebP lossless và đối chiếu SHA-256. Không đưa nguyên ảnh AI tái tạo vào thiệp.
- QR vẫn giải mã được và có cùng nội dung. Hai tài nguyên màu/nền vốn không có logo được giữ nguyên.

![So sánh trước và sau](localized-review.jpg)

![Ảnh đã sửa trong thiệp thật](repaired-gallery-eye-390.png)

## Gắn vào bộ hiển thị

14 tài nguyên đã duyệt được ghi trong [reviewed-assets.json](reviewed-assets.json), có checksum kiểm tra trước khi xuất bản. Ảnh mới nằm ở `THIEP_CUOI_ONL/frontend/public/legacy/cinelove/repaired/`.

Manifest ưu tiên bản sạch đã duyệt; URL CDN, URL gốc được lưu trước đó và crop SVG cũ đều được chuyển sang bản sạch. Đã bỏ chính sách khôi phục ảnh có watermark cho C42. Các ảnh nguồn riêng vẫn được giữ để đối chiếu.

Giữ các sửa chức năng trước: chạm mở phong bì, chữ lời mời nằm trong nền, kiểu chữ ngày tháng, đường dọc lịch lễ, liên kết bản đồ dự phòng và lựa chọn RSVP.

## Kiểm tra

- Build production thành công; lint thành công với 8 cảnh báo có sẵn.
- 188 cấu hình nguồn: 12.479 node, 6.301 tham chiếu media hợp lệ.
- Bộ giải URL ảnh: 2.065 ánh xạ; 2.486 tài nguyên nguồn còn nguyên.
- Kiểm tra mới: 14 checksum tài nguyên đã duyệt, 5 crop SVG và URL cũ được chuyển đúng sang ảnh sạch.
- Kiểm tra trình duyệt development và production ở 390/768/1280: mở, phát lại, tự mở khi yêu cầu, lời mời, ngày tháng, lịch lễ, bản đồ dự phòng và lựa chọn RSVP đều đạt. Không có ảnh chân dung gốc mang watermark được render.
- Typography C42 đạt ở 360/390/430/768/1280, giữ đủ hai dòng chữ trang trí và font đã tải.
- 5 vùng sửa đều có `outsideRegionExact: true`; QR có cùng nội dung giải mã.

Bằng chứng: [development](development-browser.json), [production](production-browser.json), [kiểm tra pixel](localized-repair-verification.json), [QR](qr-verification.json).

Ảnh ứng viên AI và nguồn gốc lưu ở [generated-inputs.json](generated-inputs.json); prompt lưu ở [prompts.md](prompts.md). Công cụ sử dụng: image_gen tích hợp, sau đó ghép cục bộ bằng Python theo lựa chọn đã được người dùng cho phép.

Các tiến trình Vite kiểm thử riêng ở cổng 5174/5175 đã tắt sau nghiệm thu; không tắt máy chủ khác của người dùng.
