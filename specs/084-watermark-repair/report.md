# Sửa watermark/logo CineLove

Ngày: 02/12/2026. Trạng thái: cục bộ, chưa đẩy code/chưa xuất bản.

Đã xử lý 25 nhóm ảnh/vùng cắt được đánh dấu trong lần rà trước, xuất 28 biến thể theo đúng vùng cắt. Ánh xạ 29 đường dẫn cũ về ảnh đã xử lý. 11 mẫu có ảnh bị đánh dấu được sửa; CL88 dùng chung ảnh với CL153 cũng nhận bản sửa vệt chữ (tổng 12 mẫu được kiểm tra kỹ).

Đã bỏ chữ/logo CineLove trong khung preview và footer. Chuẩn hóa URL ảnh ở dữ liệu runtime, ảnh bìa phụ và các đường dẫn tương đối; giữ nguyên JSON gốc, tên, ngày lễ và toàn bộ nodes của 157 mẫu.

Xác minh: mở lại 157/157 preview không lỗi; không còn đường dẫn ảnh lỗi đã xác nhận đang hoạt động. Render 28 biến thể ảnh trong trình duyệt và OCR thẳng/xoay; không phát hiện chữ CineLove. Xem trực quan ảnh trước/sau và 24 viewport (390/1440px), 60 vị trí ảnh. Các bìa có nút trong nhóm kiểm tra mở bằng chuột ở mobile và Enter ở desktop; 2 lượt mở ảnh lớn của gallery CL53 dùng ảnh sạch. Những khung carousel được kiểm tra toàn bộ URL ảnh hiện có. Không thay đổi hiệu ứng mở.

Build và lint đạt; lint còn cảnh báo sẵn có ngoài các file sửa. Kiểm thử 2.615+ ánh xạ ảnh, hash ảnh gốc và 2.486 tài nguyên phục hồi; kiểm thử 157 dữ liệu nguồn/nodes và 51 media alias runtime đạt. Graphify đã cập nhật và xuất HTML.

Giới hạn: 3 ảnh nguồn CL13/CL17 trả 404 từ lượt rà trước, chưa có dữ liệu để đối chiếu. Chưa quét mọi frame video/GIF, mọi thiệp khách hàng đã lưu hoặc bản đang triển khai trên hosting. OCR có thể bỏ sót logo thuần hình/chữ quá mờ; không tuyên bố mọi file lưu trữ cũ đều sạch. Báo cáo trước/sau cố ý giữ ảnh có watermark làm chứng cứ.

Ảnh AI được tạo bằng built-in image_gen; chỉ ghép vào vùng chữ trên nền ảnh gốc, các phần ngoài vùng vá được giữ nguyên. Prompt và đường dẫn nằm trong generated.json, generated-extra.json, generated-skirt.json; vùng vá và phương pháp nằm trong patches.json. Tài nguyên sản phẩm: frontend/public/images/covers/cleaned/batch084/. Ảnh trung gian không được dùng đã chuyển sang support-assets trong hồ sơ này.

Preview và báo cáo tại 127.0.0.1:5173 chỉ mở được trên máy chạy dự án khi Vite hoạt động.
