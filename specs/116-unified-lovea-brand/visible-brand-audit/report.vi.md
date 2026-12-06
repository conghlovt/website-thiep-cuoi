# Rà soát thương hiệu hiển thị cho người dùng — 06/12/2026

Đợt rà soát sâu tìm thấy hai phần còn sót sau lần thống nhất thương hiệu trước: favicon dự phòng vẫn là Vite và tên CineLove trong địa điểm mặc định của 8 mẫu. Đã sửa ở lớp trình bày của Lovea; không viết lại tài nguyên gốc, tài khoản hoặc dữ liệu thiệp đã lưu.

## Phát hiện và xử lý

| Phần | Trước | Sau |
|---|---|---|
| `/favicon.svg`, fallback `/favicon.ico` | Biểu tượng Vite, dù icon chính đã là Lovea | Cùng byte với logo Lovea hiện có; HTTP 200, MIME SVG đúng |
| C54, C69, C74, C104, C105, C107, C108, C159 | Tên nhà cung cấp còn trong địa điểm mẫu | Token thương hiệu trong giá trị mặc định hiển thị thành Lovea |
| Chữ người dùng đã sửa | Bộ gỡ credit cũ chưa bỏ qua node `data-cl-dirty` | Bỏ qua node do editor sở hữu; giữ nguyên nội dung khách đã nhập |

Nguyên nhân các địa điểm bị sót: bộ gỡ credit trước đây chỉ tìm một số cấu trúc có `contenteditable`, trong khi một số tên địa điểm nằm ở text node khác. Hàm mới duyệt text node trong canvas, đối chiếu đúng node mặc định từ source và không phụ thuộc `contenteditable`. Hàm chạy cả khi chuẩn bị HTML độc lập và khi dựng source trong ứng dụng, trước khi áp dụng nội dung người dùng.

Không thay tên/ngày cưới, địa chỉ đường phố, ảnh/font, layout hoặc chuyển động. Không tạo domain/email Lovea tưởng tượng. JSON source, manifest, HTML gốc và dữ liệu đã lưu được giữ nguyên. Đây là đổi nhãn thương hiệu trong dữ liệu mẫu, không xác nhận có một khách sạn/trung tâm tiệc cưới thật tên Lovea.

## Bằng chứng

| Kiểm tra | Bằng chứng |
|---|---|
| Public, tài khoản và editor |81/81 trạng thái duy nhất: desktop 1440, tablet 768, mobile 390; trang chủ, về Lovea, kho mẫu, giá, hỗ trợ, hướng dẫn, pháp lý, đăng nhập/đăng ký, trang thiệp và 404; 10 màn hình dashboard và menu avatar — `public-final.json` |
| Toàn bộ 157 mẫu | Trước sửa: 298/314 lượt đạt, 16 lượt lỗi thuộc 8 mẫu. Sau sửa: 314/314 đạt, không có runtime exception — `templates-before.json`, `templates.json` |
| Các mẫu vừa sửa |17/17: 16 render desktop/mobile, mở bằng thao tác thật và chờ hiệu ứng kết thúc; 1 kiểm tra runtime — `affected.json`, ảnh `edge/fixed-*.png` |
| Ranh giới dữ liệu | 15/15 kiểm tra DOM thật, gồm field editor, source JSON, text tùy chỉnh, prose “ngày chung đôi”, script/style, URL ảnh, idempotence và hàm serialize độc lập — `default-boundaries.json` |
| Unit và routing | 50/50 brand unit; 12/12 namespace/routing; không thêm dependency — `unit.log`, `alias.log` |
| Build/lint | Web build đạt 31,93 giây, lint sạch — `web-build.log`, `web-lint.log` |
| Output production và bảo toàn | 157/157 output đạt; 330 tệp được bảo vệ không đổi; FE/BE catalog bằng byte, không đổi trường ngoài source/demo/detail — `../final-verification.json` |
| Import graph | Web 216 file/213 reachable; không parse error/dynamic import chưa biết/dependency thừa. Ba tệp tooling/policy ngoài graph vẫn có consumer |
| Workspace và Graphify | Workspace không có failure, giữ 4 cảnh báo lịch sử cũ. Graphify đã extract đúng phạm vi app và export HTML — `workspace.json`, các log Graphify |

Quét nội dung DOM, title/meta, alt/title/aria-label, link ngoài và các giá trị input hiện ra. Có cuộn để kích hoạt phần nội dung và ảnh tải muộn ở các trang chính. Hai ảnh editor marketing hiện dùng cũng đã được xem trực tiếp. Các lượt kiểm tra này bổ sung cho ma trận chức năng 942 trạng thái của đợt trước; không tính chúng là một lần chạy lại toàn bộ ma trận đó.

Đã mở và xem ảnh trang chủ desktop, menu tài khoản mobile cùng contact sheet gồm 16 render cuối của các địa điểm vừa sửa, sau khi mở hết lớp bìa và đợi chuyển động kết thúc. Các tên Lovea hiển thị trong đúng node địa điểm; xem `affected-contact-sheet.jpg`. Tổng hợp có thể tạo lại bằng `node specs/116-unified-lovea-brand/visible-brand-audit/summarize.cjs`.

## Giới hạn và phần tên cũ được giữ

- Còn 9 báo cáo lịch sử trong `public` có nhắc CineLove, tên mã hoặc đường dẫn cũ. Không được liên kết từ giao diện ứng dụng hiện hành; giữ nội dung làm bằng chứng thay vì sửa lịch sử: các báo cáo watermark, bốn tài liệu editor-v2 và `screenshots/lovea-ui-audit/index.html`.
- Alias kỹ thuật, host/đường dẫn tài nguyên gốc, metadata provenance, migration cũ và nội dung người dùng tự nhập không bị thay hàng loạt. Cụm “ngày chung đôi” là nội dung cưới và được giữ.
- Không có quyền thay tên ứng dụng trên Google OAuth Console từ mã nguồn. Chưa kiểm tra trang consent bên ngoài, email do dịch vụ ngoài gửi hoặc tên ứng dụng trên thiết bị thật.
- Đây là Chrome/Edge desktop với viewport mô phỏng, chưa phải Safari/iOS/Android vật lý. Không chạy OCR toàn bộ ảnh/video; không tuyên bố mọi pixel của mọi ảnh đã được nhận diện thương hiệu tự động.
- Một số bản đồ nhúng hiện ô trống/thông báo chặn từ dịch vụ ngoài trong lượt chụp. Lượt này không chỉnh API hay nội dung bản đồ; kết quả thương hiệu không đồng nghĩa đã nghiệm thu toàn bộ dịch vụ nhúng.
- Một lần chụp toàn trang vượt timeout; đã dùng các khung hình theo viewport. Một lượt cuối bị timeout giao thức touch của browser helper; giữ bản ghi `public-transport-attempt.json` và kiểm tra lại hai assertion còn lại trong context mới. Không xem timeout công cụ là lỗi sản phẩm hoặc bỏ qua một assertion thất bại về thương hiệu.
- Giữ các giới hạn semantic fields và cảnh báo build đã báo trong báo cáo 116 trước đó; đợt này chỉ xử lý thương hiệu hiển thị.

## File ứng dụng sửa trong lượt rà soát này

- `fe/web/public/favicon.svg`
- `fe/web/src/features/invitation/loveaTemplateBrand.ts`
- `fe/web/src/features/invitation/sourceTemplateRuntime.ts`
- `fe/web/src/features/invitation/legacyTemplatePreparation.ts`
- `fe/web/src/features/invitation/templateDomSync.ts`

Đã triển khai cục bộ, chưa push hoặc xuất bản. Website: http://localhost:5183/. Các link localhost chỉ dùng trên máy chạy dự án.
