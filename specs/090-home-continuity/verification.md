# Kiểm tra trang chính — phần nối tiếp bộ sưu tập

Ngày03/12/2026. Trạng thái: **cục bộ, chưa xuất bản**.

## Thay đổi

Hai hàng thiệp dẫn sang cảnh lời mời cá nhân hóa trên nền wine. Input nối với phản hồi thật trong minh họa chưa lưu; mobile đặt tên khách trước ảnh. Editor là bằng chứng sản phẩm chính, lợi ích đi sau. Tám tính năng có chỉ mục dễ đọc; quy trình bốn bước có pane và đường chọn rõ. Ba gói vẫn lấy nguồn giá/giới hạn cũ. Cẩm nang có ảnh lớn và FAQ riêng, kết trang trở về wine/ảnh cưới.

Chỉ thẻ minh họa phản hồi cuộn, tối đa32px ngang/18px dọc/4độ và về0 khi đi vào cảnh. Không tự phát hoặc mở demo; không ẩn chữ hay thêm fade toàn trang. Dưới900px và reduced motion: thẻ tĩnh. Gallery157 mẫu, hero, header/footer, catalog và nội dung mẫu giữ nguyên.

## Đã kiểm tra

Lệnh `node specs/090-home-continuity/verify-home.cjs` đạt:

- 35 ảnh render theo7 vùng ở1440/900/390/320/720px: không tràn ngang, ảnh vùng đã tải xong. Ảnh lazy được yêu cầu tải trong môi trường QA trước khi chụp toàn vùng.
- Thứ tự mobile intro/input/preview/support; tên60 ký tự hiển thị đủ, reset hoạt động, không tràn khi tên dài.
- Bốn trạng thái quy trình, aria-expanded/aria-labelledby đúng; kích hoạt bằng chuột, touch giả lập và Space native. FAQ mở đồng thời hai câu đúng hành vi details.
- Nút giấy/wine có tỷ lệ tương phản10,19:1 và16,47:1. Không có Runtime.exceptionThrown trong phiên kiểm tra.
- Gallery vẫn có157 ID duy nhất. Các route và nguồn giá vẫn lấy từ thành phần hiện có; không thêm API, backend hoặc dữ liệu quảng cáo.
- Normal: offset thẻ khoảng24→13→2→0px; reduced: transform none, chữ opacity1. Có tám ảnh và số đo tại `motion/`.

Ảnh toàn khối: `evidence/continuation-1440.jpg`, `continuation-390.jpg`. Ảnh nối gallery: `handoff-1440.jpg`, `handoff-390.jpg`. Ảnh từng vùng và ca tên dài/FAQ/bàn phím trong cùng thư mục.

## Build, integrity, review

- Build và lint exit0; log trong `build.log`, `lint.log`. Còn warning có sẵn của editor/invitation và bundle lớn. Lỗi sao chép ảnh của lần build đầu đã hết khi chạy lại; bản cuối hoàn tất.
- Layout detector trước/sau không có finding trong phạm vi được quét (`layout-before.json`, `layout-after.json`). React review: state input/process nằm tại thành phần, hook dọn listener/observer/RAF, không thêm dependency hoặc vòng render cho scroll.
- Workspace verifier vẫn có5 lỗi nền: FE/BE catalog khác nhau; thiếu archive chungdoi.com.zip, tools/investigation, file mehappy_rules.css và baseline20261111. Không sửa các đường dẫn/dữ liệu ngoài phạm vi.
- Review motion: **ship** cho hiệu ứng thẻ và reduced alternative đã chụp. Review finish sau sửa: **ship** cho ảnh mobile kết trang và persistence; chi tiết `review.md`.
- Graphify extract/export đã thành công, bản đồ tại `graphify-out/graph.json` và HTML đã cập nhật.
- Tài nguyên ảnh tái sử dụng, không sinh ảnh hoặc sửa pixel. Nguồn metadata của hai ảnh cũ còn thiếu đã được bổ sung, SHA pixel trước/sau trùng nhau, bản dist đồng bộ; hai poster giữ nguyên. `artwork-origin.json` và `artwork-scan.log`:4 ảnh/0 thiếu nguồn. HTML thiệp và catalog không chỉnh sửa.

## Giới hạn

Impeccable shot trước thay đổi tạo được hai ảnh đầy đủ; lần chụp sau bị timeout kết nối Page.enable khi môi trường thiếu tài nguyên. Bằng chứng sau thay đổi dùng ảnh CDP theo vùng và toàn khối. Native motion-capture đã thử normal/reduced nhưng bị từ chối ở điều kiện rest/viewport; chuỗi CDP là bằng chứng thay thế. Không suy ra FPS, độ mượt trên thiết bị thật hoặc xác nhận chuỗi300ms của quy trình từ những ảnh này.

720px là kiểm tra khung bố cục hẹp tương đương nửa1440px, không phải browser zoom200% thật. Chưa kiểm tra Safari, bàn phím ảo trên điện thoại vật lý hoặc mọi tình huống backend. Không thay đổi schema/hành vi dữ liệu thiệp để phục vụ trang giới thiệu.

## Preview

[Phần mới trên trang chính](http://127.0.0.1:5173/#lovea-guest-experience). HTTP200 và anchor thực tế đã được kiểm tra trong trình duyệt. Link127.0.0.1 chỉ dùng trên máy đang chạy dự án; chưa tạo link công khai hoặc xác minh từ thiết bị khác.
