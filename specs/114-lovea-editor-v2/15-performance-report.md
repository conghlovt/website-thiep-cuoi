# Hiệu năng — số đo cục bộ

Manifest nguồn cuối tổng10.618.296 byte cho157 mẫu; frontend tải theo mẫu đang mở, không tải cả danh mục vào editor. Media có thumbnail tối đa640px, phân trang24 mục phía FE, lazy/decode async, hash tái sử dụng và ảnh hiển thị tối đa3200px cho JPEG/PNG. GIF giữ animation; WebP cần thumbnail chuẩn do browser tạo. Tệp gốc giữ riêng.

Không cập nhật vị trí bằng React state mỗi frame. Save queue tuần tự theo page/token, history giới hạn50 transaction và20MiB; media URL được chia sẻ trong snapshot. Capability private chỉ ở bộ nhớ, không ghi vào document.

Bằng chứng: editor-performance-final.log, browser-checks/editor-performance.json và performance-summary.json. Ba lượt trước/ba lượt sau chạy xen kẽ trên Edge headless, GPU disabled, Vite dev, cùng dependencies/assets;25 lần gõ thật/lượt. Baseline173 file FE từ ZIP trướcV2 ở bản sao riêng, không ghi đè source hiện tại. Bảng dùng trung vị ba lượt.

| Chỉ số | Trước | Sau |
|---|---:|---:|
|Input event → next RAF P95|247,1ms|168,3ms|
|Long tasks|25|16|
|Layout count|349|150|
|Layout time|2060,38ms|34,23ms|
|Style count|652|454|
|Style time|271,14ms|208,55ms|
|Script time|2713,06ms|2366,91ms|
|RAF interval P95|200ms|100ms|

Không gọi input→RAF là INP thực địa, không suy FPS điện thoại/GPU dropped frames.16 long tasks còn lại cho thấy vẫn cần profiling trên thiết bị mục tiêu. LocalStorage đồng bộ và page editor lớn là giới hạn còn lại, không cam kết mượt tuyệt đối.

Điều hướng SPA unmount thật trong cả6 lượt không còn iframe/media đang phát; DOM nodes cuối557 trước/563 sau, documents counter25 ổn định. Chưa có heap snapshot dài hạn để kết luận không có mọi memory leak. Hiệu chuẩn hard navigation ban đầu không dùng làm chứng cứ cleanup vì history/BFCache khác SPA. Tham khảo [Chrome BFCache](https://developer.chrome.com/docs/lighthouse/performance/bf-cache), [Chrome memory tools](https://developer.chrome.com/docs/devtools/memory-problems).

Không đo benchmark đồng thời với job catalog dài. Trace thô nằm trong thư mục bị Git bỏ qua, không đưa vào trang công khai.
