# Nội dung thiệp và Parallax Scrolling

03/12/2026 · **Cục bộ, chưa xuất bản hoặc push đợt này.**

- Bộ sưu tập: http://127.0.0.1:5173/#bo-suu-tap
- Kho mẫu: http://127.0.0.1:5173/mau-thiep

Các link127.0.0.1 chỉ dùng trên máy đang chạy dự án, không phải hosting truy cập từ thiết bị khác.

## Kết quả

Thẻ mẫu trên trang chính, kho mẫu mới và danh sách cũ hiển thị nội dung bên trong. Hero chuyển góc nhìn sang Nội dung thiệp; hình minh họa mẫu ở phần tính năng/cẩm nang cũng dùng nội dung. Bìa gốc vẫn được giữ cho demo và chi tiết; không sửa dữ liệu mẫu hoặc logic yêu cầu thao tác mở.

Bộ sưu tập có parallax thật theo cuộn trang: bốn lớp đổi vị trí với độ sâu khác nhau, nền chữ dịch ngược. Offset giới hạn±65px desktop/±40px mobile; không khóa cuộn, không tự cuộn, không vòng RAF liên tục. Metadata và CTA nằm ngoài lớp chuyển động. Reduced motion bỏ dịch chuyển theo cuộn, giữ toàn bộ thao tác chọn/xem/dùng mẫu.

## Ảnh và bằng chứng

- [Bộ sưu tập desktop](evidence/gallery-1440.jpg) · [mobile](evidence/gallery-390.jpg).
- [Kho mẫu desktop](evidence/catalog-1440.jpg) · [mobile](evidence/catalog-390.jpg) · [320px](evidence/catalog-320.jpg).
- [Danh sách cũ desktop](evidence/legacy-1440.jpg) · [mobile](evidence/legacy-390.jpg). Đây là ảnh vùng thẻ, không phải toàn trang.
- [Trước cuộn](evidence/parallax-start.jpg) · [Sau cuộn](evidence/parallax-scroll.jpg) · [Giảm chuyển động](evidence/parallax-reduced.jpg).
- [Chuỗi mẫu cuộn thường](evidence/scroll-normal/filmstrip.png) · [chuỗi giảm chuyển động](evidence/scroll-reduced/filmstrip.png).
- [Manifest157poster và SHA](interior-manifest.json): actual render từ tài liệu demo gốc, overlay bìa được đóng trong môi trường QA, WebP tổng4.887.270bytes (khoảng4,9MB). Hash file nguồn đối chiếu không đổi; không chỉnh JSON/nội dung thiệp. Các URL có query được chuẩn hóa pathname khi tính hash nguồn.

## Kiểm tra đã chạy

- 157/157poster tồn tại, đúng WebP và SHA; coverHidden=true; hash nguồn gốc giữ nguyên. Đọc pixel kiểm tra không có ảnh trắng/đen toàn phần: độ lệch chuẩnRGB thấp nhất27,8. Đây không phải xác nhận đã duyệt thủ công mọi chi tiết của157ảnh.
- Home render1440/1024/768/390/320px; kho mẫu mới và danh sách cũ render1440/390/320px: không tràn ngang, không poster lỗi. [Dữ liệu UI](evidence/ui-renders.json).
- [Kiểm tra nội dung/parallax](evidence/checks.json) qua: home4poster nội dung, catalog12poster/trang, danh sách cũ24poster đang hiển thị; không dùng ảnh bìa ở thẻ; lớp dịch ngược chiều nhau khi cuộn; selected card nằm trong stage; reduced translate=0; poster lỗi không fallback về bìa; demo bắt đầu đóng.
- 13 E2E home và 12 kiểm tra public/account chạy lại qua. Auth vẫn là contract simulation trong context riêng, không tài khoản thật/OAuth.
- Test hiện có verify-detail-cover-load.cjs qua tại1280/390px: giữ iframe tải chậm và tắt cache; cửa sổ chi tiết chỉ hiện trạng thái tải bìa rồi bìa, không ló nội dung trước. Compact preview gặp bìa có guard thì giữ poster thay vì lộ bìa, không gỡ guard của nguồn.
- Build/lint qua; cảnh báo có sẵn ngoài phạm vi vẫn tồn tại. Detector scoped qua. Motion review và finish review: **ship** ở phạm vi bằng chứng đã chấm.

## Giới hạn và chênh lệch nguồn

Motion tool báo duration0 do parallax dùng RAF theo sự kiện cuộn. Bổ sung chín ảnh ở các vị trí cuộn kiểm soát, normal/reduced cùng viewport1000×760, có mẫu giữ250ms ở cuối. Bằng chứng xác nhận vị trí/độ đọc, không đo FPS liên tục hoặc thiết bị vật lý. Chưa kiểm tra Safari/iOS và screen reader thật.

Poster CL74 chụp600px đầu thay vì700px để không đưa phần watermark ảnh bên dưới vào thumbnail; nội dung gốc vẫn nguyên. CL74 có ngày trong nội dung28/12/2026 khác ảnh bìa nguồn28/11/2026; không tự sửa ngày. Những chênh lệch dữ liệu cũ khác không được chuẩn hóa trong đợt chỉ đổi trình bày này.

Không thay catalog/ảnh bìa canonical, backend/admin hoặc nội dung thiệp gốc. Các chỉnh sửa sẵn có của người dùng trong preview được giữ; chỉ thêm điều kiện fallback nội dung cho modecard và đổi poster tĩnh trên TemplateCard. Workspace gate vẫn có các lỗi có sẵn đã ghi ở086 (catalogFE/BE khác và thiếu archive/tools); không báo toàn bộ workspace xanh. Graphify cập nhật sau mã nguồn; DESIGN/PRODUCT frontend bổ sung đúng hành vi mới.
