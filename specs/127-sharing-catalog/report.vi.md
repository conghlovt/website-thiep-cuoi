# Kết quả: link chia sẻ và trang mẫu thiệp

Đã thực hiện ba yêu cầu trên mã nguồn và bản local:

1. Link thiệp giữ URL hiện tại, có Open Graph/Twitter metadata trong phản hồi HTML đầu tiên: tên cô dâu/chú rể, lời mời và ảnh đã xuất bản. Ưu tiên ảnh photo trong snapshot, loại các ảnh QR đã khai báo; nếu chưa thay ảnh thì dùng nội dung mẫu. Không lấy bản nháp, không đưa guest token/tên khách vào canonical và không tăng lượt xem khi crawler đọc metadata. Nội dung lời mời trong sharedData cũng được hỗ trợ.
2. Xóa đúng nút “Quản lý tất cả thiệp của tôi (/pages)” ở ảnh thứ hai và import icon hết dùng. Giữ các đường quản lý thiệp khác.
3. Thêm nút yêu thích trên từng card và tab “Yêu thích” có số lượng, dùng API lưu mẫu vào tài khoản. Có xử lý chưa đăng nhập, lỗi tải và đồng bộ thay đổi từ popup chi tiết. Card luôn hiện tên mẫu/nút thao tác, dùng ảnh chụp nội dung bên trong thay bìa.157 ảnh WebP được chụp từ tài liệu mẫu thật, đã loại các lớp mở đầu khỏi ảnh tĩnh; tổng khoảng5,34MB. Không thay animation của thiệp khi mở xem thật.

## Kiểm tra

| Phần | Kết quả |
|---|---|
| Poster nội dung |157/157,0 lỗi, mỗi bản ghi `coverFree:true`; `interior-results.json`. Đã kiểm tra trực quan một số mẫu, gồm mẫu124 từng còn lớp phong bì |
| Catalog desktop1440/mobile390 |Lưu/bỏ lưu, lọc yêu thích, khách không ghi API, poster interior, tiêu đề/nút hiện thường trực và không tràn ngang;0 exception; `catalog-browser-results.json`, `catalog-grid-1440.png`, `catalog-grid-390.png` |
| Metadata HTML |2 kiểm tra qua: escaping, chỉ một og:title, URL ảnh tuyệt đối, canonical không có guest token, crawler không cần JavaScript, HTTP404 và HEAD, cả dev/built preview; `metadata.test.mjs` |
| Server production |HTTP metadata, proxy API, WebP, không lộ file source; `production-server-results.json` |
| Backend regression |254 bài,0 lỗi,21 bài phụ thuộc môi trường được bỏ qua trong lượt mặc định; `backend-tests.log` |
| API/PostgreSQL thật |12 bài qua,0 lỗi/0 bỏ qua; kiểm tra endpoint anonymous, ảnh chia sẻ tải được không cần đăng nhập, không tăng views, quyền package và snapshot; `backend-http-final.log` |
| Metadata/backend sau bổ sung lời mời sharedData |12 bài qua; `backend-share-final.log` |
| Build web/lint |`web-build-complete.log`, `web-lint-final.log`; build qua, không có lỗi lint. Các cảnh báo có sẵn được giữ nguyên |
| Graphify |Cập nhật JSON và xuất HTML; `graphify-complete.log` |

Browser yêu thích dùng fixture auth/API ghi riêng; không tạo bookmark thử trong dữ liệu khách hàng. Kiểm tra backend HTTP dùng schema PostgreSQL tạm và tự dọn sau test. API local8093 đã khởi động lại với code mới. Chưa triển khai production hoặc gửi link qua tài khoản Zalo/Facebook thật.

## Khi triển khai

Đã thêm `npm start` để phục vụ dist cùng metadata HTML và proxy backend; Vite dev/preview cũng được hỗ trợ. Cần cấu hình `LOVEA_PUBLIC_ORIGIN` thành tên miền HTTPS thật khi chạy sau reverse proxy. Chỉ phục vụ dist bằng static hosting sẽ không chạy lớp metadata động này. Chi tiết tại [deployment.vi.md](deployment.vi.md).

Ảnh đầu của người dùng là preview do ứng dụng nhận link tạo. Hệ thống cung cấp dữ liệu theo [Open Graph](https://ogp.me/); kiểu bo góc, font, tỷ lệ cắt và cache cuối cùng do ứng dụng nhận link quyết định. Không tự thay tên miền hoặc công bố website trong phiên này.

## Phân bổ số mẫu mỗi trang
Mặc định12 mẫu/trang, có chọn24/36 qua tham số size. Các mức chia hết cho lưới4/3/2 cột. Đổi số lượng hoặc bộ lọc trở về trang đầu; có hiển thị khoảng mẫu đang xem. Kiểm tra browser desktop/mobile, trang cuối và chuyển trang đã qua; pagination-results.json, pagination-build.log.
