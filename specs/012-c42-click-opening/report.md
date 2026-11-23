# C42 — bìa ổn định, chạm mới mở

Đã xem video `Recording 2026-11-17 132853.mp4` (4 giây). Lỗi thấy rõ: bìa mờ và từng thành phần hiện ra khi vừa vào. Có hai lượt khởi tạo hiệu ứng: HTML lưu trữ và bộ animation của trang cha.

## Thay đổi
- Chuẩn bị sẵn 8 lớp bìa trước khi hiển thị; bìa không fade/slide lại khi iframe tải xong. Không sửa transform bố cục của node cha.
- Giữ phong bì đóng, dừng chuyển động nổi/bóng khi chờ và bỏ chuyển tiếp đóng nắp lúc khởi tạo.
- Chạm/click phong bì hoặc dòng hướng dẫn mới mở. Bấm tiêu đề, nền hoặc nút nhạc không mở thiệp.
- Giữ hiệu ứng mở: nắp lật 1,2 giây, ảnh kéo lên 1 giây với độ trễ gốc và tim xuất hiện. Hỗ trợ giảm chuyển động.
- Giữ ảnh sạch đã sửa, các hiệu ứng phía dưới, thao tác bàn phím, phát lại và demo được yêu cầu rõ ràng.

![Bìa khi chờ](idle-390.png)
![Sau khi chạm mở](opened-390.png)

## Kiểm tra
- Development và production: tải không dùng cache ở 390/1280; lấy mẫu từng khung hình của 8 lớp bìa trước và sau callback iframe. Opacity luôn 1, không có transition xuất hiện. Chờ không tự mở; tiêu đề/nút nhạc không mở; click phong bì chạy đúng transition và không tự cuộn.
- Bộ 7 sửa C42 qua development và production ở 390/768/1280: chạm thật, phát lại, Enter, demo, chữ trong nền, font ngày, lịch lễ, map dự phòng, RSVP và 14 tài nguyên ảnh đều đạt.
- Build production và lint thành công; 8 cảnh báo lint có sẵn. Không thay đổi backend.
- Test lấy mẫu cần đưa tab headless lên foreground để requestAnimationFrame hoạt động đều; lần kiểm tra production cuối đã đạt.

Bằng chứng: [development-opening.json](development-opening.json), [production-opening.json](production-opening.json), [development-browser.json](development-browser.json), [production-browser.json](production-browser.json).

Đã tắt máy chủ kiểm thử riêng cổng 5174/5175 và Chrome kiểm thử. Không tắt máy chủ của người dùng.
