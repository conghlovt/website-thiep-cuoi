# Báo cáo kiểm tra — Hover Auto-Scroll Card Preview

**Bản tối ưu hiện hành:** xem [báo cáo hiệu năng và ảnh mới](performance.md), `instant-preview-report.json`, `instant-edge-report.json` và `motion-stream-report.json`. Đã bỏ chờ hover/khởi tạo iframe cho157 mẫu, chuyển sang các đoạn ảnh nội dung thật được chuẩn bị trước. Phần dưới giữ lại kết quả của lần triển khai iframe ban đầu để đối chiếu, không phải mô tả cơ chế hiện tại.

## Lần triển khai iframe đầu — lịch sử

Ngày 04/12/2026. Trạng thái: **hoàn tất cục bộ, chưa xuất bản**.

## Phạm vi đã triển khai

Áp dụng cùng cơ chế cho Card ở trang chính, `/mau-thiep` và các trang bộ sưu tập như `/mau-thiep/cinelove`. Giữ giao diện bộ lọc đã khôi phục về bản buổi sáng. Không sửa dữ liệu danh mục, tài nguyên thiệp, backend hoặc mã animation/mở bìa gốc.

- Rê chuột ổn định 180ms mới tải nội dung thật. Iframe rộng 500px được thu tỷ lệ trong khung Card cố định; nội dung cuộn khoảng 50px hiển thị/giây.
- Chỉ một Card sở hữu bản xem trước. Card cũ dừng cuộn tiến và trả về điểm bắt đầu của nội dung trong 160ms; iframe được gỡ sau 180ms trước khi Card tiếp theo tải.
- Bỏ UI mở thiệp trong bản sao chỉ đọc. Với phong bì nằm trong trang, bắt đầu bên dưới vùng mở đầu để tránh khoảng trống. Thiệp thật/demo vẫn giữ bìa và chỉ mở khi người xem thao tác.
- Có gradient và nút “Xem thông tin mẫu” mở cửa sổ chi tiết hiện có. Giữ các thao tác dùng mẫu/demo. Badge phân loại, mã, lượt thích và lượt xem nằm ngoài tài liệu cuộn.
- Điện thoại/tablet chạm để bắt đầu; chạm lại, chạm ngoài, Escape, nút dừng hoặc vuốt làm hủy tương tác. Bàn phím Enter/Space bật/tắt, Escape trả focus về nút kích hoạt.
- Giảm chuyển động: nội dung thật đứng yên, có nút “Cuộn xuống”. Hàng mẫu trên trang chính tạm dừng khi một Card được tương tác.
- Không tải iframe trước tương tác; không tạo RAF cho các Card còn lại. Offscreen, đổi tab, route unmount đều giải phóng tài liệu, observer, listener và timer. Tài liệu xem trước tắt âm thanh và ngăn gửi form/điều hướng bên trong.

## Kết quả có bằng chứng

| Phần kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Toàn bộ kho mẫu | **157/157 đạt**, không lỗi JavaScript, tối đa 1 iframe; gỡ iframe sau từng lượt | `all-catalog-report.json` |
| Nội dung đúng mẫu | Đối chiếu slug với URL nguồn, nội dung văn bản/ảnh, chiều dài tài liệu, cuộn tiến; ghi nhận lịch/album khi có trong nguồn | Mỗi bản ghi trong `all-catalog-report.json` |
| Ba bề mặt giao diện | **26 kiểm tra đạt**: kho mẫu, bộ sưu tập, hàng mẫu trang chính, điện thoại 390px, tablet 820px, bàn phím và giảm chuyển động | `integration-report.json` |
| Card và badge cố định | Sai lệch tọa độ/kích thước đo được **0px** ở ba bề mặt; thêm kiểm tra Escape trên hàng mẫu không căn giữa lại Card | Mảng `geometry` trong báo cáo integration |
| Biên và lỗi tải | **9 kiểm tra đạt**: rê lướt, đổi tab thật, lọc/gỡ Card, HTTP 404, mở thông tin khi lỗi, thử lại, đổi giảm chuyển động khi đang chạy và cuộn thủ công tới cuối tài liệu | `edge-report.json` |
| Vuốt trên điện thoại | Hàng mẫu vẫn cuộn ngang sau khi đã chạm Card, iframe được gỡ, URL không đổi | `touch-pan-report.json` |
| Demo gốc | Bìa CL-122 giữ đóng trước thao tác; click thật qua CDP mở bìa gốc; không có iframe Card trong trang demo | `original-demo-report.json` |
| Điều phối vòng đời | **7 unit test đạt**: dwell, trả về, chuyển owner, hàng đợi, hủy, tái nhập và unmount | `coordinator.test.mjs` |
| Chuỗi chuyển động | **3 chuỗi × 9 ảnh**: cuộn bình thường, giảm chuyển động, rời Card/trả về; tọa độ Card không đổi | `motion-cdp-report.json`, `motion-cdp/` |
| Build/lint | Đạt; không có cảnh báo mới trong các thành phần triển khai. Còn cảnh báo cũ của editor/invitation và bundle lớn | `npm run build`, `npm run lint` |
| Detector | Thành phần xem trước mới: `[]`. Advisory ở lượt quét rộng chủ yếu thuộc badge/cỡ chữ có sẵn; token của control mới đã được ghi vào DESIGN.md | `detector-final-new-components.json`, `detector.json` |

Đã xem trực tiếp ảnh desktop, mobile, tablet, giảm chuyển động, trạng thái lỗi, demo gốc và các khung hình cuộn/trả về. Iframe chỉ hiện sau khi tài liệu có bố cục hợp lệ, font và ảnh đầu vùng xem đã được chờ tải có giới hạn; poster giữ bên dưới trong lúc tải/lỗi.

Impeccable `shot` đã chụp desktop/mobile ở `evidence/idle/`. Công cụ `motion-capture` của phiên bản cài sẵn không chụp được Card dưới nếp gấp với bộ bước/viewport được hỗ trợ; đã dùng CDP để ghi cùng URL, thao tác và vùng Card ở chế độ bình thường/giảm chuyển động, kèm thời gian thực và vị trí cuộn từng ảnh. Đây là bằng chứng chuyển động, **không phải phép đo FPS trên thiết bị thật**.

## Giới hạn và gate có sẵn

- Kiểm tra bằng Chromium trên máy phát triển, kích thước mobile/tablet và chạm giả lập. Chưa xác minh trên Safari/iOS, điện thoại thật hoặc trình đọc màn hình thật; chưa đo RAM/FPS trên nhiều cấu hình thiết bị.
- Khoanh vùng bộ nhớ bằng 1 browsing frame, tải trễ và giải phóng sau tương tác; không tuyên bố mức RAM tuyệt đối.
- `python scripts/verify-workspace.py` vẫn báo **5 lỗi có sẵn**: frontend/backend catalog khác nhau; thiếu `reference-assets/archives/chungdoi.com.zip`, `tools/investigation`, `tools/investigation/reference/mehappy_rules.css`, `tools/investigation/baselines/20261111`. Đây là trạng thái đã tồn tại trước tính năng; không sửa backend/dữ liệu hoặc tạo tài nguyên giả để làm gate xanh.
- Link localhost chỉ dùng trên máy đang chạy dự án. Chưa xuất bản ra internet.

## Chạy lại

Từ workspace root, với FE đang chạy ở cổng 5183:

```powershell
node --experimental-strip-types --test specs/092-card-hover-auto-scroll/coordinator.test.mjs
node specs/092-card-hover-auto-scroll/integration.cjs
node specs/092-card-hover-auto-scroll/edge-cases.cjs
node specs/092-card-hover-auto-scroll/touch-pan.cjs
node specs/092-card-hover-auto-scroll/original-demo.cjs
node specs/092-card-hover-auto-scroll/verify-motion.cjs
node specs/092-card-hover-auto-scroll/all-catalog.cjs
```

Chạy các kiểm tra trình duyệt tuần tự vì dùng chung Chrome QA. `QA_PAGES=8` cho phép kiểm tra riêng một trang danh mục khi chẩn đoán; lượt bàn giao đã chạy đầy đủ 9 trang.
