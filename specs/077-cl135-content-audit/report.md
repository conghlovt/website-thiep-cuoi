# Kiểm tra nội dung CL135

CL135 vốn là mẫu thiệp ngắn trong kho gốc. Không phát hiện nội dung bị mất hoặc không cuộn tới được sau các lần đổi bìa/ảnh.

## Đối chiếu

- File preview gốc trong dự án giống từng byte với bản trong `reference-assets/archives/1cinelove.me.zip`; SHA-256 khớp provenance của cấu hình nguồn.
- Cấu hình CL135 có hash không đổi so với snapshot trước khi làm các bìa đợt 072.
- Nguồn có 31 node, gồm một node cấu hình ROOT và 30 node nội dung/trang trí; có 12 khối văn bản. Chỉ có một ảnh cưới nội dung là ảnh nắm tay; các ảnh còn lại là họa tiết/chữ trang trí.
- Canvas gốc cao khoảng 2744px ở chiều rộng 500px, ngắn hơn nhiều mẫu có album/câu chuyện dài.

## Nội dung thực tế

1. Tiêu đề thiệp, ảnh nắm tay, tên Tuấn Trần & Nhật Hạ và ngày 20/05/2050.
2. Lời mời chứng kiến ngày trọng đại.
3. Ngày lễ, địa điểm, lịch trình Check-In 10:30 – Lễ cưới 11:30 – Tiệc cưới 12:30.
4. Bản đồ/chỉ đường.
5. Xác nhận tham dự RSVP.
6. Lời kết và dòng trang trí chào mừng.

Bản gốc không có album nhiều ảnh, câu chuyện tình yêu, giới thiệu hai gia đình hay mã QR mừng cưới. Không tự thêm những phần đó trong lần kiểm tra này.

## Kiểm tra render

Đã mở bìa bằng nút và cuộn toàn bộ trang preview trực tiếp trên Chrome tại 390×844 và 1440×900. Cả hai kích thước đều nhìn thấy 30/30 node nội dung nguồn và 12/12 khối văn bản; không có khối chữ nguồn bị mất hoặc bị ẩn. Scroll container hoạt động, có chiều cao nội dung 2108px ở mobile và 2711px ở desktop. RSVP và lời kết đều nằm ở cuối và cuộn tới được. Node ROOT là metadata, không phải phần nội dung bị thiếu.

Không thay đổi mã sản phẩm hoặc nội dung thiệp khi kiểm tra, nên không chạy lại build và không tái tạo Graphify. Đã dùng Graphify định hướng, đối chiếu mã nguồn, archive gốc và render thực tế.

![Toàn bộ nội dung qua ba vị trí cuộn](content-overview.jpg)

Bằng chứng: `summary.json`, `render-audit.json`, `screenshots/` và ảnh thumbnail dài gốc trong kho tài nguyên. Chưa kiểm tra trình duyệt trên điện thoại vật lý; kết luận render áp dụng cho Chrome Windows với viewport giả lập.
