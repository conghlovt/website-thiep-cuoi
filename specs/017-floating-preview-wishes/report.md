Đã gỡ thanh Tạm dừng/Phát lại trong preview chi tiết. Sau khi cuộn, chạm, dùng phím cuộn hoặc nhập liệu, preview dừng và hiện nút Play tròn ở góc trên trái. Bấm Play tiếp tục tại vị trí hiện tại. Vùng lời chúc nổi và thanh nhập được đo khoảng 33,33% chiều cao preview, tin rút gọn một dòng.

![Nút Play và vùng tin nhắn gọn](../014-template-detail-preview/detail-390.png)

Đã kiểm tra development và production ở 1280/390, gồm dừng/tiếp tục tại chỗ, hiện/ẩn nút Play, hai nút hành động chính, reduced motion, form demo, vùng tin một phần ba và nhạc khi mở. Nhạc thực sự phát sau cú click và dừng khi đóng cửa sổ. Build và lint thành công.
Đã thay nút đếm tin bằng thanh Gửi lời chúc… nằm dưới các bong bóng. Bấm thanh sẽ mở form. Bong bóng chuyển sang nền hồng phấn sáng và chữ nâu đậm, cỡ chữ 10,5px. Kiểm tra production ở 1280/390 xác nhận vị trí thanh dưới tin nhắn, màu chữ mới, thao tác form và thông báo demo. Build và lint thành công.
Bổ sung ngày 18/11/2026. Bong bóng, bảng lời chúc, ô nhập và điều khiển preview có liquid glass với nền hồng trong, blur, viền sáng và bóng đổ. Seed tăng từ 4 lên 24. Phiên cũ được bổ sung các seed thiếu theo ID và giữ lời chúc đã lưu. Kiểm tra di chuyển dữ liệu dùng thêm 1 tin từ phiên cũ nên ảnh kiểm tra hiển thị tổng 25 tin.

![Liquid glass trên điện thoại](glass-panel-390.png)

Build production và lint thành công. Kiểm tra trình duyệt ở 1280/390 xác nhận blur 20 px và nền gradient của panel, chuyển động bong bóng, cập nhật seed cũ, giữ tin cũ, reduced motion, ẩn/hiện và thông báo chặn gửi demo. Bộ kiểm tra lời chúc còn xác nhận 24 tin seed, tách mẫu và hiển thị đúng số lượng trong Video demo.
# Hiệu ứng lời chúc nổi trong preview

Đã xem các đoạn 15–22 giây và 26–49 giây của video 190324. Preview chi tiết hiển thị các bong bóng lời chúc màu hồng trong suốt ở góc dưới trái sau khi mở thiệp. Tin mới xuất hiện từ dưới lên, đẩy các tin trước lên trên và mờ dần ở mép trên của vùng hiển thị.

Dùng 24 lời chúc mẫu, gồm bạn bè, gia đình và đồng nghiệp. Nhịp xuất hiện được chọn là khoảng 2,2 giây mỗi tin, thời gian chuyển động 450 ms. Hàng đợi giới hạn 7 phần tử. Mỗi bong bóng hiển thị tối đa 2 dòng, còn nội dung đầy đủ nằm trong bảng lời chúc.

Nút X cạnh hiệu ứng cho ẩn các bong bóng. Nút hình mắt bật lại. Icon hội thoại mở bảng lời chúc có ô tên và nội dung. Khi mở bảng, bộ đếm của hiệu ứng được dọn. Đóng bảng sẽ bắt đầu lại dãy tin. Phát lại thiệp đưa preview về trạng thái chờ mở và gỡ hiệu ứng.

Chế độ giảm chuyển động hiển thị 3 tin tĩnh. Khi tab bị ẩn, bộ đếm tạm dừng. Các lớp bong bóng cho phép thao tác chuột xuyên qua để cuộn thiệp.

![Máy tính](floating-1280.png)
![Điện thoại](floating-390.png)

## Kiểm tra

- Development và production đều đạt ở 1280 và 390 px. Bản kiểm tra đo được tin đầu dịch lên 40 px khi tin tiếp theo xuất hiện.
- Kiểm tra vị trí trong khung, màu trong suốt, animation, nút ẩn/hiện, dừng khi mở form, chạy lại khi đóng, reduced motion tĩnh và dọn khi phát lại/đóng popup.
- Kiểm tra hồi quy production đạt cho chạm mở thiệp, tự cuộn sau mở, replay, tên và lựa chọn RSVP, form lời chúc, thông báo demo, bản nháp và 4 tin seed. Theo dõi Network ghi nhận 0 request ghi dữ liệu.
- Build và lint thành công. Lint còn 8 cảnh báo có sẵn.

Bằng chứng được lưu trong [development.json](development.json) và [production.json](production.json). Kiểm tra nhập form và mở thiệp có trong [kết quả hồi quy](../016-demo-input-opening/production.json).

Đã tắt máy chủ kiểm thử riêng cổng 5174/5175 và Chrome kiểm thử.



