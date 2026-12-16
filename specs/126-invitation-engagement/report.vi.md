# Kết quả sửa cá nhân hóa và phản hồi trong thiệp

## Bổ sung phủ toàn bộ luồng xem

Đã thay component lời chúc demo cũ trong card/detail thư viện bằng cùng bộ sổ lưu bút và lời chúc nổi đang dùng ở editor. Feed preview và route xem mẫu trực tiếp cũng gắn bộ này, có guard chặn ghi phản hồi thật ở chế độ demo. Thiệp xuất bản dùng iframe nhưng không có canvas snapshot vẫn được gắn phản hồi. Bộ render React cũ có sổ lưu bút/form gửi riêng và lời chúc nổi chung; RSVP chuyển guest token và không tự đưa lời chúc vừa gửi vào danh sách công khai. Bỏ nút Chia sẻ khỏi rail của feed preview; giữ tiện ích sao chép đường dẫn xem mẫu trong phần QR. Xóa hai component cũ `TemplatePreviewMessages.tsx`/`FloatingPreviewWishes.tsx` đã hết nơi dùng.

Bằng chứng bổ sung: `coverage-results.json` (preview thư viện1440/390 và guestbook/floating của renderer cũ,0 exception), `catalog-guestbook-1440.png`, `catalog-guestbook-390.png`, `followup-build-complete.log`, `followup-lint.log`, `followup-graph.log`. Kiểm tra renderer cũ dùng fixture endpoint; không ghi dữ liệu khách hàng. Không khẳng định đã so ảnh thủ công mọi mẫu.

Đã sửa đồng bộ tên, căn ảnh mới, sổ lưu bút và quyền nhạc riêng. Giữ ba gói và giá hiện có; không sửa snapshot giao dịch hoặc xóa dữ liệu thiệp/khách mời. Phần đổi thư mục và dọn tài nguyên của đợt125 được giữ nguyên.

- Tên: bổ sung liên kết cho nhãn tên nằm riêng, các trường đã rà soát trong mẫu cũ, và hai tên dùng chung một ô chữ. Giữ dấu nối/xuống dòng, hỗ trợ thứ tự cô dâu/chú rể khác nhau trong cùng mẫu. Bản nháp đã cá nhân hóa tên trước khi có liên kết cũng được áp dụng lại khi render. Những ô người dùng chủ động bỏ liên kết vẫn độc lập.
- Ảnh: nhận diện khuôn mặt bằng MediaPipe chạy tại trình duyệt, tải mô hình/WASM từ chính website. Tính lại vùng cắt theo tỷ lệ khung và vùng khuôn mặt, không giữ crop của ảnh cũ. Nếu khung quá hẹp cho cả nhóm, dùng contain để giữ các mặt; không nhận diện được thì căn giữa và thông báo cách chỉnh tay. Giữ khung, chuyển động và giao dịch hoàn tác hiện có. [API MediaPipe](https://developers.google.com/edge/api/mediapipe/js/tasks-vision.facedetector).
- Lời chúc: thêm sổ lưu bút trong tài liệu thiệp, form và danh sách hai cột khi đủ chỗ; mobile xếp dọc. Màu lấy từ mẫu, điều chỉnh độ tương phản; chỉ dùng dữ liệu công khai đã duyệt cho thiệp thật. Lời chúc nổi hiện từng tin, có nút ẩn, mobile thu gọn. Preview ghi rõ minh họa và không ghi phản hồi thật.
- RSVP: giữ kết nối form gốc và hộp xác nhận với API; chuyển đúng guest token và sự kiện. Sổ lưu bút gửi wishOnly/NONE, không tạo RSVP giả. Khi lỗi giữ nội dung nhập; chờ duyệt không tự đưa vào danh sách công khai.
- Quyền gói: thêm `media.music.external`, chặn tại lưu nháp/xuất bản/khôi phục; thư viện nhạc sẵn có vẫn dùng được. UI có hướng nâng VIP. Link riêng từng khách tiếp tục được backend kiểm soát, UI phân biệt link chung và riêng. Bảng so sánh lấy quyền từ API. Hợp đồng Premium cũ đã xác minh giữ tương thích; không ghi lại benefits đã mua.
- Dọn code: bỏ nút và handler chia sẻ khỏi thanh phản hồi; bỏ danh sách lời chúc modal cũ cùng CSS/state không dùng. Khi thay ảnh, bỏ tọa độ background cũ để tránh đè crop mới. Đưa việc quản lý host iframe vào hook riêng; loại thư viện vendor khỏi lint mã ứng dụng.

## Kiểm chứng

| Kiểm tra | Bằng chứng |
|---|---|
| Đồng bộ tên157/157 mẫu trong browser | `name-browser-results.json`; C4 có phần thân dùng nội dung chung nên kiểm tra tên ở bìa. Các mẫu khác kiểm tra tên render; không phải so ảnh từng layer của157 mẫu |
| Desktop1440/mobile390, sổ lưu bút, toast, không Share, phản hồi chờ duyệt/lỗi | `browser-results.json`, `guestbook-1440.png`, `guestbook-390.png` |
| Preview thật: thanh phản hồi nằm trong khung thiết bị | `editor-preview-1440.png` và `previewBounds` trong browser results |
| Nhận diện ảnh chân dung thật | `browser-results.json`: faceCount1, detectionFailed=false |
| Hình học crop, hai mặt, nhóm rộng, dấu nối tên |6 kiểm tra qua trong `geometry.test.mjs` |
| Backend toàn bộ, có PostgreSQL riêng cho QA |252 bài qua,0 lỗi/0 bỏ qua; `backend.log` |
| Quyền nhạc và link riêng sau thay đổi chính sách |24 bài qua; `backend-final-focused.log` |
| HTTP + PostgreSQL: RSVP, token khách, lời chúc chờ duyệt → hiện → ẩn |7 bài qua; `backend-http.log` |
| API local `/api/v1/platform/plans` | `http-plan-results.json`: Free0/Basic149000/VIP259000; nhạc riêng và link riêng false/false/true |
| Build web/admin; lint | `build.log`, `admin-build.log`, `lint.log`;12 cảnh báo có sẵn, không có lỗi hoặc cảnh báo ở các component phản hồi mới |
| Graphify | `graphify-refresh.log`; xuất lại graph JSON/HTML |

Browser UI dùng tài khoản/gói giả lập riêng và không ghi dữ liệu khách hàng; browser contract fixture ghi nhận payload thật của service nhưng giả lập phản hồi mạng. Các kiểm tra HTTP/PostgreSQL chạy API thật trong schema dùng riêng và dọn schema sau kiểm tra. API local8093 đã khởi động lại với bản sửa. Chưa triển khai production hoặc thử trên điện thoại vật lý. Nhận diện không bảo đảm tìm được mặt trong mọi ảnh; vẫn giữ chỉnh crop thủ công.
