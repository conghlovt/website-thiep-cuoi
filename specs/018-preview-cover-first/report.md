# Sửa ảnh nội dung hiện trước bìa

Lớp ảnh thumbnail bên trái popup chi tiết được render ngay, trong khi iframe bìa chỉ được gắn sau 180 ms và tiếp tục chờ tài nguyên. Ảnh nội dung vì vậy xuất hiện trước phong bì.

Đã gỡ lớp ảnh độc lập này. Component preview quản lý nền tải trung tính và chỉ hiện iframe khi đã chuẩn bị nguồn, trạng thái phong bì đóng và các binding. Trường hợp khởi tạo phát sinh lỗi có thông báo để người xem mở lại popup.

![Trong lúc chờ tải](loading-390.png)
![Bìa sau khi tải xong](cover-390.png)

## Kiểm tra

- Development và production đều đạt ở 1280/390 qua đường vào trang mẫu → chi tiết mẫu C42.
- Tắt cache và giữ request iframe trong 1,8 giây. Trong khoảng chờ, khung không có ảnh nội dung dự phòng, iframe có opacity 0, lớp tải trung tính hiển thị và vùng mở thiệp chưa được kích hoạt.
- Sau khi cho request tiếp tục, bìa hiện với phong bì đóng, scrollTop bằng 0 và nhạc đang dừng.
- Click thật vào preview mở thiệp, phát nhạc từ file cục bộ và bắt đầu cuộn. Đóng popup dừng nhạc.
- Build production và lint thành công, giữ 8 cảnh báo lint có sẵn.

Bằng chứng có tại [development.json](development.json) và [production.json](production.json). Bài kiểm tra cố ý chặn các dịch vụ HTTPS ngoài để tập trung vào tài nguyên thiệp cục bộ, vì vậy ảnh QR bên ngoài trong ảnh chụp kiểm tra không tải.

Đã tắt máy chủ kiểm thử riêng cổng 5174/5175 và Chrome kiểm thử sau nghiệm thu.
