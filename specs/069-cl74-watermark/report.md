# Làm sạch watermark CL74

Đã dùng Imagegen để xử lý ba ảnh còn chữ cinelove.me: ảnh đôi đứng dùng trên bìa/đầu thiệp/ảnh nhỏ, ảnh chú rể nâng voan và ảnh đôi ngồi. Giữ các dòng ghi tên studio gốc. Ảnh gốc lưu nguyên; bản sạch được lưu riêng trong public/images/covers/v5/CL74.

Cập nhật photo_clean_url của CL74, bổ sung ánh xạ ảnh sạch và các alias đường dẫn restored. Ba vùng cắt SVG tiếp tục dùng kích thước và viewBox cũ, thay dữ liệu ảnh nhúng bằng bản sạch. Không sửa tên, ngày, bố cục hoặc hiệu ứng mở.

Đã xem ảnh trước/sau, thumbnail và bản render của các ảnh trong nội dung. image-verification.json xác nhận 5 vị trí liên quan tải được từ ảnh sạch; ba lượt kiểm tra mobile, desktop và reduced motion bằng bàn phím đều mở đúng, không cuộn sớm. Preview.jpg và ảnh tổng hợp đợt 068 đã được cập nhật. Build frontend thành công; Graphify cập nhật và xuất lại HTML.

Giới hạn: sửa ảnh bằng AI có thể tái tạo chi tiết nhỏ; chưa kiểm tra trên thiết bị thật hoặc Safari. Giữ nguyên studio credits có sẵn trong ảnh vì yêu cầu chỉ xử lý cinelove.me.
