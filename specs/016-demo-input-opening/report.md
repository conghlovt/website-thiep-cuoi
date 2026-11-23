# Nhập thử form, chặn gửi demo và chạm mở thiệp

Đã đối chiếu video `Recording 2026-11-17 190324.mp4` dài khoảng 54 giây. Giữ khung preview bên trái, phần thông tin bên phải, hai nút chính và bảng lời chúc hiện tại.

## Hành vi mới

- Preview chi tiết vào ở trạng thái phong bì đóng, không tự cuộn. Có nút Chạm để mở thiệp rõ ràng; chạm đúng phong bì, dòng hướng dẫn hoặc nút mở sẽ chạy mở và cuộn. Phát lại đưa về trạng thái đóng chờ chạm.
- Người bật giảm chuyển động vẫn chạm để mở nhưng không bị tự cuộn. Điều khiển tạm dừng/tiếp tục và cuộn tay giữ nguyên.
- Bảng lời chúc có ô tên và nội dung, cho phép gõ bình thường. Bấm Xác nhận hiện thông báo demo, giữ bản nháp, không thêm tin vào danh sách và không lưu tin mới vào sessionStorage.
- Form RSVP cho nhập tên và thay đổi lựa chọn. Bấm Gửi xác nhận hoặc Enter chỉ hiện thông báo demo trong vùng nhìn thấy của iframe; không gửi, không điều hướng, không xóa dữ liệu đã nhập.
- Thông báo: “Đây là bản demo nên không thể gửi thông tin. Vui lòng tạo thiệp để sử dụng tính năng này.”
- Video demo cũng chặn gửi lời chúc và form nhúng. Bộ chặn chỉ được cài tại các màn hình preview, không được import/cài trong trang thiệp khách đã xuất bản.
- Hiệu ứng hover ở danh sách mẫu và 4 tin seed được giữ lại.

![Chờ chạm để mở](closed-1280.png)
![Form RSVP và thông báo demo](rsvp-demo-390.png)
![Ô tên, nội dung và xác nhận lời chúc](message-demo-390.png)

## Kiểm tra

- Build production thành công; lint thành công với 8 cảnh báo có sẵn.
- Bộ `verify-demo-input-opening.cjs` qua development và production ở 1280/390: chờ không mở/cuộn, click phong bì/nút mở, cuộn sau mở, replay đóng, nhập tên RSVP bằng thao tác bàn phím thật, đổi radio, click và Enter bị chặn, thông báo nằm trong viewport, nhập tên/nội dung lời chúc, bản nháp giữ nguyên, seed không tăng, không lưu bản gửi.
- Theo dõi Network trên toàn lượt kiểm tra: không có request ghi dữ liệu. Cả composer và form iframe ở Video demo đều bị chặn.
- Hồi quy production preview chi tiết: pause/resume/replay, thao tác tay, reduced motion, tắt âm thanh, bố cục responsive, hai nút chính, dọn iframe khi đóng và cuộn listing Chung Đôi đều đạt.
- Hồi quy bảng lời chúc: seed, chặn gửi, Escape, tách mẫu, dữ liệu Video demo đạt. Các test cũ đã được cập nhật theo yêu cầu mới, không còn đòi gửi thành công.
- Hover catalog production vẫn cuộn hơn 700 px trên C42, giữ đóng phong bì, không nhạc, gỡ iframe khi rời chuột/viewport.

Bằng chứng: [development](development.json), [production](production.json), [preview](../014-template-detail-preview/production.json), [lời chúc](../015-detail-demo-messages/production.json), [hover](../013-template-demo-scroll/production.json).

Đã tắt máy chủ kiểm thử riêng cổng 5174/5175 và Chrome kiểm thử sau nghiệm thu.
