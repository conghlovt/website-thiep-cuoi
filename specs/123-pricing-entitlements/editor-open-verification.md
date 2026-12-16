# Kiểm tra lỗi mở trình chỉnh sửa — 08/12/2026

Phạm vi: toàn bộ 157 mẫu đang xuất bản trong API/catalog; luồng /editor-template/:templateId → /editor/:pageId.

## Nguyên nhân và sửa lỗi

1. Editor chỉ khởi tạo từ window.load của iframe. Bản đồ/ảnh/media phụ có thể giữ sự kiện này dù canvas và các node đã có. LoveaEditorPage hiện phát hiện canvas/node sẵn sàng để khởi tạo, có giới hạn thời gian và dọn timer khi đổi mẫu/rời trang.
2. Hai route dùng cây component khác nhau, làm workspace bị tạo lại khi chuyển sang đường dẫn nháp. Nếu bản vừa tạo chưa đọc lại được từ localStorage (ví dụ các tab cập nhật cùng lúc), editor mất bản đang giữ và chuyển nhầm sang tra cứu cloud/đăng nhập. AppRouter hiện giữ cùng cấu trúc CatalogTemplateRoute/Suspense cho hai route; route nháp không bị phụ thuộc vào tải catalog. Workspace giữ bản đã mở đúng owner; khi lưu cục bộ thất bại, giữ editor và báo lỗi lưu, không chuyển tới nháp chưa tồn tại.

## Kết quả đã chạy

- Desktop 1440px (Chrome): 157/157 mở được; 0 lỗi JavaScript; mỗi canvas có 39–307 node; đường nội dung khớp mẫu yêu cầu. Chi tiết editor-open-report.json.
- Điện thoại 390px (Edge): 157/157 mở được; 0 lỗi JavaScript, 0 canvas trống. Chi tiết editor-open-report-390.json. Tổng cộng 314 lượt mở desktop/mobile sau bản sửa cuối.
- editor-pending-media.browser.cjs: qua desktop/mobile, cố tình giữ yêu cầu ảnh chưa trả để chặn window.load; editor vẫn mở. Đã đổi tên chú rể và kiểm tra nội dung canvas cập nhật.
- editor-storage-failure.browser.cjs: qua; chặn ghi nháp bằng QuotaExceededError, editor vẫn mở và báo lỗi bộ nhớ; không chuyển nhầm sang đăng nhập.
- npm run build: qua sau sửa cả hai file ứng dụng. npm run lint: không có error, còn các warning hooks/effects đã có.
- verify-workspace.py: qua; catalog FE/BE giống nhau, giữ 157 demo. Graphify extract/export HTML đã cập nhật.

## Tái chạy

```powershell
node THIEP_CUOI_ONL/tests/editor/all-templates-open.browser.cjs
$env:QA_SPA='true'
$env:QA_WIDTH='390'
node THIEP_CUOI_ONL/tests/editor/all-templates-open.browser.cjs
node THIEP_CUOI_ONL/tests/editor/editor-pending-media.browser.cjs
node THIEP_CUOI_ONL/tests/editor/editor-storage-failure.browser.cjs
```

QA_TEMPLATE_IDS cho phép lọc mẫu; QA_BROWSER=edge dùng Edge/cổng CDP riêng. Các bài browser chỉ dùng profile QA riêng, không xóa nháp của người dùng. Kiểm tra việc mở/chỉnh nội dung, không thực hiện xuất bản hoặc thanh toán thật. Không chỉnh ảnh gốc/bố cục mẫu hay dữ liệu vận hành trong bản sửa này.

## Bổ sung: truy cập bằng IP LAN

Người dùng cung cấp đường dẫn http://192.168.1.2:5183/editor-template/cl-thiep-cuoi-42. Đã tái hiện màn hình trắng: isSecureContext=false, crypto.randomUUID không tồn tại; loveaAutosave.ts gọi hàm này ngay khi import khiến ứng dụng dừng trước khi hiện editor. localhost được trình duyệt xử lý khác nên lượt kiểm tra trước không phát hiện được.

Đã thêm utils/randomUuid.ts: dùng randomUUID khi có, nếu không dùng crypto.getRandomValues tạo UUID v4. Cập nhật ID writer, khôi phục bản nháp, khôi phục dashboard và tạo sự kiện. Không dùng Math.random thay cho nguồn ngẫu nhiên an toàn.

- random-uuid.test.mjs: 2/2 qua; 1000 ID fallback duy nhất/đúng UUIDv4 và nhánh native.
- editor-lan.browser.cjs: qua trên địa chỉ LAN thật với randomUUID undefined; CL42 mở được và giữ canvas khi đổi 1440→390→768→1440→390, không lỗi JavaScript.
- Screenshot: specs/111-codebase-cleanup/browser-checks/after/lan-cl42-mobile-fixed.png và after-edge/lan-cl42-resize-*.png.
- npm run build/lint đã chạy lại; build thành công, lint không có error. verify-workspace.py qua.

Kết quả cuối tại IP LAN: 157/157 mẫu mở được trên mobile390, 0 lỗi JavaScript. Chi tiết editor-open-report-lan-390.json.
