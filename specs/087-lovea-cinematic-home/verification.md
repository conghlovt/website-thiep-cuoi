# Trang chính Lovea theo phong cách điện ảnh

03/12/2026 · **Đã hoàn thành cục bộ, chưa xuất bản/push đợt này.**

Preview: http://127.0.0.1:5173/ — chỉ dùng trên máy đang chạy dự án.

## Thay đổi

- Cảnh mở đầu toàn chiều ngang trên nền wine sâu, ảnh cưới thật và chữ serif lớn. Giữ gương mặt sạch, chữ/CTA tách khỏi gương mặt. Chuyển Khoảnh khắc/Lời mời bằng nút thật; mở preview là hành động riêng.
- Bộ sưu tập đặt trên sân khấu tối, giữ chức năng chọn/vuốt/phím và CTA đúng mẫu; bìa đang chọn hiện trọn.
- Thử tên khách mời trực tiếp: nhập/xóa và nhìn kết quả trên minh họa lời mời. Có chú thích chưa lưu; không network/storage, không thay nội dung thiệp gốc. Từ minh họa có thể mở đúng mẫu hoặc vào editor thật.
- Phần giải thích khả năng cá nhân hóa, xem trước, thông tin ngày cưới nằm cạnh bản thử; các phần tính năng, quy trình, giá và hỗ trợ tiếp tục có trên trang.
- Không video giả, không autoplay hoặc animation lặp; chuyển cảnh sau thao tác650ms, reduced motion tức thời.

## Bằng chứng và kiểm tra

- [Desktop](evidence/home-1440-full.jpg) · [Mobile](evidence/home-390-full.jpg) · [Ảnh đầu trang desktop](evidence/home-1440-top.jpg).
- [Render thực tế](evidence/render.json): 1440/1024/768/390/320px; font/ảnh tải đủ, không tràn ngang. Review xác nhận khối thử tên, chữ, CTA và gương mặt nguyên vẹn ở cả năm kích thước.
- [13E2E trang chủ](evidence/interaction-checks.json) qua, không runtime exception: trạng thái scene/keyboard, nhập tên/reset/không persist, preview mở theo thao tác, chọn mẫu/editor, FAQ/menu, gallery swipe/keyboard và ảnh lỗi.
- 12 kiểm tra sáu trang công khai/tài khoản086 chạy lại qua. Phần auth vẫn là kiểm thử hợp đồng API mô phỏng trong context cách ly, không đăng nhập tài khoản thật hoặc OAuth.
- Build và lint qua; cảnh báo có sẵn ngoài marketing/chunk lớn vẫn được giữ rõ. Không sửa các component preview người dùng đang mở, catalog, nội dung thiệp, frontend-admin hoặc backend.
- Motion capture tại `.impeccable/review/motion/cinema-normal` và `cinema-reduced`: chín khung hình mỗi chế độ, không finding. Reviewer **ship** cho chuyển từ Khoảnh khắc sang Lời mời ở viewport1000px; không lóe, không mờ chữ điều khiển, reduced đổi ngay. Không suy rộng thành đo FPS thiết bị thật hoặc xác nhận mọi thao tác ngắt giữa chừng.
- Finish review: xử lý tài liệu DESIGN và bổ sung nguyên văn căn cứ bố cục do người dùng chỉ định từ ảnh trước; verdict sau sửa **ship** cho hai phát hiện đã chấm. Không có sửa UI trọng yếu sau bản render.

## Nguồn và giới hạn

Ảnh cưới và bìa CL122 từ media đã kiểm tra trong spec085, không sinh hoặc chỉnh bitmap mới. Hà Nhi & Mạnh Đạt,28/12/2026 lấy từ bìa/thông tin lễ đã đối chiếu. Bản thử tên là minh họa HTML riêng, không giả là bản sửa thiệp đã lưu.

Chưa kiểm tra Safari/iOS, screen reader thật hoặc hiệu năng trên thiết bị vật lý. Các lỗi workspace gate có sẵn ở086 vẫn tồn tại (catalogFE/BE khác nhau và thiếu archive/tools); các file đó không đổi trong đợt này. Graphify cập nhật sau mã nguồn. Các URL127.0.0.1 không truy cập được từ thiết bị khác như link hosting.
