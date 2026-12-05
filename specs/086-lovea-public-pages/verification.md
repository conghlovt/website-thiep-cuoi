# Kiểm tra và bàn giao — 03/12/2026

**Đã triển khai cục bộ, chưa xuất bản/push đợt này.** Header đã bỏ mục Trang chủ; logo vẫn về trang chính. Bốn mục menu dẫn đến bốn trang riêng, thêm hai trang tài khoản theo quyết định email của người dùng.

| Trang | URL cục bộ | Ảnh desktop | Ảnh mobile |
|---|---|---|---|
| Về Lovea | http://127.0.0.1:5173/ve-lovea | [Xem](evidence/ve-lovea-1440-full.jpg) | [Xem](evidence/ve-lovea-390-full.jpg) |
| Mẫu thiệp | http://127.0.0.1:5173/mau-thiep | [Xem](evidence/mau-thiep-1440-full.jpg) | [Xem](evidence/mau-thiep-390-full.jpg) |
| Bảng giá | http://127.0.0.1:5173/bang-gia | [Xem](evidence/bang-gia-1440-full.jpg) | [Xem](evidence/bang-gia-390-full.jpg) |
| Hỗ trợ | http://127.0.0.1:5173/ho-tro | [Xem](evidence/ho-tro-1440-full.jpg) | [Xem](evidence/ho-tro-390-full.jpg) |
| Đăng nhập | http://127.0.0.1:5173/dang-nhap | [Xem](evidence/dang-nhap-1440-full.jpg) | [Xem](evidence/dang-nhap-390-full.jpg) |
| Đăng ký | http://127.0.0.1:5173/dang-ky | [Xem](evidence/dang-ky-1440-full.jpg) | [Xem](evidence/dang-ky-390-full.jpg) |

Các URL127.0.0.1 chỉ dùng trên máy đang chạy dự án, không phải hosting truy cập từ thiết bị khác.

## Đã kiểm tra

- 18 bản render thật: 6 trang × 1440/390/320px; font và ảnh tải đủ; không có runtime exception. Kiểm tra layout viewport và vị trí menu, không chỉ scrollWidth. [Dữ liệu render](evidence/renders.json).
- 12 luồng trình duyệt qua: routes/metadata/menu; logo Enter về home; catalog 12 mẫu/trang, chuyển trang và reload; search/empty/reset/preview CL122; lọc màu; 3 giá và CTA tương phản; FAQ Space; search hỗ trợ và bài viết đúng ID; menu cảm ứng/Escape; bảng giá mobile và ưu tiên email; form validation/error/retry/password reveal; session/logout; đăng ký đồng ý điều khoản, trùng email và payload đúng. [Kết quả](evidence/interactions.json).
- 11 E2E trang chủ chạy lại qua: hero/gallery/preview/draft/editor, vuốt, bàn phím, fallback ảnh giữ nguyên. Menu test cập nhật sang About route riêng theo yêu cầu mới.
- Build production và lint qua. Lint còn cảnh báo cũ ngoài phạm vi marketing; build còn cảnh báo chunk lớn có sẵn. Không thay backend, frontend-admin, catalog, nội dung thiệp hoặc giá nguồn.
- Impeccable detector chạy một lần cho phần mới. Finish review đã xử lý2lỗi: header pricing mobile bị mở rộng do hidden text ở bảng; social disabled đứng trước email trên mobile. Verdict sau sửa: **ship** cho hai lỗi đã chấm, không phải chứng nhận OAuth/backend thật.

## Tài khoản: phân biệt kết nối và kiểm thử

Form email nối trực tiếp authService hiện có: POST /api/v1/auth/login và /register; giữ token store sẵn có, không lưu password. Header cập nhật session, có Đăng xuất. Thông báo pending, lỗi và focus được triển khai. Hai social provider disabled và có chú thích chưa kết nối, theo quyết định người dùng.

Kiểm thử thành công/401/trùng email dùng phản hồi API **mô phỏng trong browser context cách ly**, không tạo tài khoản thật hay gửi mail. Có probe API hiện tại bằng thông tin không hợp lệ nhậnHTTP400; điều này xác nhận endpoint phản hồi, không xác nhận đăng nhập thành công. Chưa kiểm thử tài khoản thật/DB hoặc OAuth, không tuyên bố đã làm.

## Điều chỉnh dữ liệu so với ảnh

- Hiện có157mẫu cưới. Count hiển thị lấy nguồn; copy cũ188mẫu/CineLove được chuẩn hóa trong lớp hiển thị, không sửa file nguồn.
- Dùng3gói Free0/Basic199.000/Premium299.000 và giới hạn cấu hình. Không tạo gói Studio, giá149.000, khuyến mại hoặc checkout theo ảnh minh họa.
- About không đưa mốc2023/10.000cặp đôi hoặc testimonial không có bằng chứng. Support dùng5bài hướng dẫn hiện có, không thêm chat/email giả. Bỏ cam kết phản hồi dưới1phút chưa kiểm chứng ở lớp trình bày.
- Media kế thừa ảnh cưới CL122, thumbnail kho, screenshot editor và stationeryWebP từ spec085. Không dùng ảnh AI cho nội dung chữ/màn hình editor mới. Nguồn stationery ở specs085/generated-hero.json; không sinh ảnh mới trong đợt này.

## Giới hạn còn lại

- Chưa kiểm thửSafari/iOS, thiết bị vật lý, screen reader thật hoặc đo hiệu năng field; keyboard và reduced motion kiểm tra trongChrome.
- verify-workspace.py còn5lỗi có sẵn: catalogFE/BE khác nhau, thiếu archive chungdoi.com.zip và3đường dẫn tools/investigation. Các file này không bị sửa trong đợt này; không báo toàn bộ workspace gate xanh.
- Các trang /huong-dan, /phap-ly và editor là luồng sẵn có, không thiết kế lại toàn bộ nội dung. Không xuất bản thiệp, không thanh toán và không triển khaihosting.

Graphify cập nhật sau mã nguồn. PRODUCT/DESIGN ở root admin giữ nguyên; frontend/DESIGN.md bổ sung hệ giao diện thực tế của sáu trang.
