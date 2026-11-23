# Cuộn xem thiệp ngay trong ô mẫu

Theo video `Recording 2026-11-17 145709.mp4`, ô mẫu cần chạy dọc qua nội dung khi rê chuột, các nút vẫn cố định.

## Đã làm
- CineLove: rê chuột hoặc focus bàn phím sẽ tải một iframe xem trước sau 180 ms. Thiệp được chuẩn bị bằng bộ dữ liệu/ảnh/hiệu ứng dùng chung; cuộn sau 650 ms với tốc độ theo chiều rộng ô. Không phát nhạc hoặc tự mở phong bì; không dùng bộ phát demo toàn màn hình.
- Chung Đôi: dùng ảnh listing dài sẵn có, cuộn ảnh khi hover/focus thay vì chỉ dịch ảnh bìa.
- Rời chuột, ra khỏi viewport, ẩn tab, bấm nút hoặc đổi trang: gỡ iframe, hủy requestAnimationFrame và bộ quan sát hiệu ứng. Chỉ ô đang tương tác tải nội dung sống, các ô khác giữ ảnh tĩnh. Nếu tải lỗi vẫn giữ ảnh bìa.
- Người dùng bật giảm chuyển động sẽ xem ảnh tĩnh. Trên cảm ứng, không khởi chạy chỉ vì chạm vào ô để mở chi tiết.
- Popup chi tiết vẫn chỉ có hai nút đã yêu cầu: Chỉnh sửa mẫu này và Video demo.

![Khi rê chuột](hover-start.png)
![Nội dung được cuộn xuống](hover-scrolled.png)

## Kiểm tra
Bộ kiểm tra `verify-catalog-hover-scroll.cjs` kiểm tra cuộn nội dung thật C42, âm thanh tắt, phong bì giữ đóng, dọn iframe khi rời chuột/ra khỏi viewport/mở chi tiết, focus bàn phím, reduced motion, ảnh listing Chung Đôi và hai nút popup. Không thay đổi hành vi của thiệp toàn màn hình.

Bằng chứng development: [development.json](development.json). Kết quả production được lưu ở `production.json` sau lượt kiểm tra cuối.

Đã đạt cả development và [production](production.json): sau khoảng 3,2 giây, ô C42 cuộn hơn 700 px, có 126 lớp hiệu ứng được bind; không phát nhạc, phong bì vẫn đóng. Build production thành công; lint thành công với 8 cảnh báo có sẵn. Đã rà hai component theo checklist React về cleanup, tải có điều kiện, trạng thái và bàn phím. Đã tắt máy chủ kiểm thử riêng và Chrome kiểm thử sau nghiệm thu.
