# Tối ưu Hover Auto-Scroll Card Preview — 04/12/2026

Trạng thái: **đã triển khai cục bộ, chưa xuất bản**. Bản này thay cơ chế tải iframe sau hover của lần triển khai đầu.

## Thay đổi

- Chuẩn bị trước đoạn ảnh đầu cho các Card gần viewport. Hover kích hoạt ngay; bỏ dwell180ms và thời gian chờ exit của Card trước.
- Bản xem nhanh dùng ảnh WebP kết xuất từ **toàn bộ nội dung thật của từng thiệp**, không phải kéo một ảnh hero. 157 mẫu có1.233 đoạn, tổng52,61MiB tài nguyên trong repository; trình duyệt chỉ tải các đoạn cần dùng.
- Khi xem, chỉ một Card có RAF. Dịch bằng transform65px hiển thị/giây; không đọc layout hay setState từng frame. Tối đa3 đoạn ảnh trong DOM, cache JavaScript giữ tối đa16 ảnh. Browser cache do trình duyệt quản lý riêng.
- Vị trí/kích thước Card, badge và hàng xóm giữ nguyên. Khi rời, trả/fade160ms, gỡ sau180ms. Giữ nút Dừng tới cuối exit và fade overlay trước khi gỡ để nút thông tin không đổi dòng giữa chuyển cảnh.
- Giữ thao tác chạm, Enter/Space, Escape, vuốt, chạm ngoài, giảm chuyển động và nút thông tin. Mẫu mới chưa có bản chụp dùng fallback tài liệu thật.
- Thiệp gốc, dữ liệu, ảnh nguồn, mở bìa và animation của demo/chi tiết không sửa.

## Bằng chứng

| Kiểm tra | Kết quả / nguồn |
|---|---|
| Trước tối ưu |193ms mới mount,1009ms sẵn sàng,1044ms bắt đầu cuộn trên desktop cục bộ — `performance-baseline.json` |
| Hover và chuyển Card đã chuẩn bị | Desktop45,4ms; chuyển Card59,7ms; hàng trang chính30,8ms — `instant-preview-report.json` |
| Nội dung nguồn |157 mẫu,1.233 đoạn,0 ảnh nguồn lỗi; SHA256 của nguồn và từng đoạn khớp — `strip-provenance.json`, `strip-validation-report.json` |
| Kho mẫu và tương tác |157/157 mẫu;26 kiểm tra trên kho mẫu, bộ sưu tập, hàng trang chính, desktop1440px, điện thoại390px, tablet820px — `instant-preview-report.json` |
| Hình học và điểm nối | Sai lệch Card/badge0px; không reset tại biên đoạn, không nhân đôi RAF, tối đa3 đoạn — mảng `geometry`/`continuity` trong báo cáo |
| Biên / lỗi mạng |9 kiểm tra đạt: đổi Card nhanh, ẩn tab, offscreen, lọc,404 ảnh, thông tin sau lỗi, thử lại và đổi reduced motion — `instant-edge-report.json` |
| Mạng lạnh có giới hạn | Lần thử ảnh đầu ở120ms latency/200.000bytes/s mất606ms, gồm thao tác đưa con trỏ của harness; không hứa dưới100ms khi ảnh chưa tải — `instant-edge-report.json` |
| Vuốt điện thoại | Hàng mẫu cuộn ngang0→75px, giải phóng preview, URL không đổi — `instant-touch-pan-report.json` |
| Demo gốc | CL122 vẫn giữ bìa đóng cho tới click thật; click mở đúng — `original-demo-report.json` |
| Motion review | Impeccable reviewer: **ship** trên chuỗi composited normal/reduced/return; không còn thiếu mẫu giữa exit.87 frame tham chiếu, có timestamp thao tác, hold reduced và click bước thủ công — `motion-stream-report.json` |
| Chất lượng mã |7 unit test điều phối đạt; React quality review; build/lint đạt. Lint chỉ còn cảnh báo có sẵn ở editor/invitation |

Ảnh thực tế:

![Desktop](evidence/instant-desktop.png)

![Điện thoại](evidence/instant-touch-390.png)

![Chuỗi thoát có thời gian tương đối từ thao tác](motion-stream/return/filmstrip.png)

## Giới hạn và bảo trì

Bản nhanh là ảnh kết xuất: countdown, video và tương tác trong nội dung không chạy live trên Card; mở demo/chi tiết để trải nghiệm đầy đủ. Khi thay nội dung hoặc thay ảnh/font ở cùng URL cần tạo lại bản chụp; xem `quickstart.md`. Manifest có revision chống cache cũ. Các phần có sẵn trong nguồn đều được chụp, không tự thêm lịch/album nếu mẫu không có.

Đã kiểm tra bằng Chromium và giả lập viewport/touch/reduced motion. Chưa xác nhận trên thiết bị vật lý, Safari hoặc mạng di động thực tế; không tuyên bố60FPS cho mọi máy. Native Impeccable shot tạo ảnh desktop/mobile; motion dùng CDP screencast liên tục vì công cụ native trước đó không chụp đúng chuỗi dưới fold. Các chuỗi screenshot rời `motion-instant/` bị bỏ qua trong verdict do thiếu frame giữa exit; dùng `motion-stream/` làm bằng chứng hiện hành.

`python scripts/verify-workspace.py` vẫn báo5 lỗi đã có trước: frontend/backend catalog khác nhau và4 đường dẫn archive/investigation bị thiếu. Không sửa backend/dữ liệu/archive ngoài phạm vi. Build còn cảnh báo kích thước bundle có sẵn. Graphify được cập nhật sau sửa.

Preview đã kiểm tra HTTP200: [Kho mẫu](http://localhost:5183/mau-thiep), [Bộ sưu tập](http://localhost:5183/mau-thiep/cinelove), [Trang chính](http://localhost:5183/#bo-suu-tap). Các link này **chỉ dùng trên máy chạy dự án**, chưa có địa chỉ xuất bản hoặc truy cập từ thiết bị khác được xác nhận.
