---
name: Lovea Invitation Editor
description: Focused editing workspace; invitation artwork retains its own design.
colors:
  wine: "#790c24"
  wine-deep: "#490b15"
  paper: "#fff8ef"
  white: "#ffffff"
  workspace: "#f7f5f3"
  ink: "#302826"
  muted: "#73645e"
  line: "#e8e0d9"
  selected: "#f5e8dc"
  scrollbar: "#bda99c"
typography:
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  control: "8px"
  strip: "10px"
  panel: "12px"
  modal: "14px"
  canvas: "16px"
spacing:
  small: "8px"
  medium: "12px"
  large: "20px"
components:
  primary-action:
    backgroundColor: "{colors.wine}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    height: "44px"
---

## Overview

Operate mode cho `/editor/:pageId` và `/editor-template/:templateId`. Giữ Inter, giấy sáng và Wine của Lovea; ưu tiên thiệp, công cụ và trạng thái lưu. Tài liệu chỉ áp dụng shell editor; không thay thế DESIGN.md của public/admin hoặc thiết kế trong iframe.

## Colors

Wine dành cho hành động chính/lựa chọn, nền giấy ấm cho bảng nổi. Lỗi dùng màu ngữ nghĩa và mô tả cách thử lại. Tên theme Ấm/Sáng/Tối chỉ đổi nền vùng xem, không đổi màu thiệp hay ép dark mode lên form.

## Typography

Nhãn công cụ 12px, dữ liệu quan trọng 14–16px; input mobile16px để đọc và sửa. Metadata trong danh sách dày11px. Không dùng font trang trí của thiệp cho điều khiển editor. Giữ nguyên bộ font bên trong iframe.

## Layout

Mobile đến600px: thanh công cụ chính nằm cuối màn hình, cuộn ngang tự nhiên; nút sửa chữ, thay ảnh, hồ sơ cưới, lịch, bìa, nhạc, khách mời, đổi mẫu và cài đặt dùng chung hành vi với desktop. Bảng nội dung/thuộc tính mở thành bottom sheet có nút đóng44px, focus và Escape của `<dialog>`, tối đa76dvh và safe-area. Các nút nổi mở xem trước/cài đặt; màn hình thấp520px ẩn nút nổi. Top toolbar giữ xem trước/lưu/xuất bản; không tải lại iframe khi mở bảng.

Từ1200px: hai sidebar, canvas ở giữa.1200–1439px: rail64 + nội dung280 + inspector300px. Dưới1200px: năm thao tác chính luôn hiện; mỗi lần chỉ mở một bảng `<dialog>` bên cạnh. Bảng có vùng cuộn riêng. Màn hình thấp520px ẩn lối tắt ảnh và gợi ý; công cụ ảnh vẫn ở Nội dung. Thanh điều khiển cuộn ngang bằng thao tác gốc của trình duyệt.

Canvas giữ hệ tọa độ500px, `iframe/ref/key` hiện có. ResizeObserver đo vùng khả dụng, scale mặc định vừa chiều rộng; phóng to chủ động dùng cuộn trong workspace. Mở bảng/resize không tải lại tài liệu thiệp.

## Elevation & Depth

Form và thanh điều khiển dùng viền nhẹ. Chỉ dialog/popover dùng bóng mềm có độ lệch. Không dùng blur trang trí hoặc gradient nhiều màu trên thanh công cụ.

## Shapes

Điều khiển8px, strip10px, panel12px. Vùng bấm chính44px; không mở rộng khung nội dung thiệp để tạo khoảng trống.

## Components

Toolbar có tên thiệp, lựa chọn, xem trước, lưu, xuất bản và live status. Native dialog giữ focus, hỗ trợ Escape và trả focus; preview cùng nguồn xử lý Escape cả khi focus nằm trong iframe. File input dùng `sr-only`, có tên và focus trên nhãn. Tool/theme có trạng thái chọn.

Lưu trên thiết bị, xác nhận máy chủ và phiên bản xuất bản là ba trạng thái riêng. Chỉ phản hồi hợp lệ từ máy chủ mới tăng syncedRevision. Checklist cho biết đã có dữ liệu, không chứng nhận tên/ngày đúng. Xuất bản trong menu trạng thái cũng đi qua xác nhận API.

### Thay ảnh nhanh và khách mời120

Thay ảnh nhanh nằm đầu công cụ Ảnh & nội dung: cặp thumbnail ảnh cũ/mới, tên tệp và
select vị trí. Chỉ một hành động Áp dụng cho cả lượt; lỗi/hủy giữ toàn bộ ảnh cũ. Tiến độ
upload và trạng thái đồng bộ máy chủ là hai thông tin khác nhau. Không thêm modal chọn
ảnh hoặc thay bố cục/animation trong iframe.

Khách mời dùng chế độ Nhập bằng tay/Nhập tệp CSV. Preview liệt kê lỗi/trùng theo dòng
trước khi xác nhận tạo. Danh sách có tìm kiếm, link read-only, copy, export và menu tác vụ
44px. Thu hồi/cấp lại/xóa cần xác nhận ngay tại hàng; không mở modal lồng trong panel.
Thiệp chưa xuất bản giải thích điều kiện và khóa copy/export. Copy/export không tự đánh
dấu đã gửi. Nút Tạo link theo khách mời sau xuất bản mở đúng panel cả ở mobile.

## Do's and Don'ts

Giữ nội dung, ảnh, font, lịch và animation của mẫu. Dùng mẫu thực để đối chiếu; không tự sửa ngày hoặc suy đoán tên cô dâu/chú rể. Không báo đồng bộ bằng navigator.onLine; không ghi đè thay đổi phát sinh trong lúc lưu. Không áp chuyển động của trang marketing vào vùng thao tác.

## Hardening112

Upload label là containing block của input file ẩn để không tạo overflow ra ngoài workspace. Hành động mở Thuộc tính tách khỏi focus nhập liệu; shortcut checklist phải chuyển cả công cụ và bảng compact. Mục chọn có pressed state, layer/ảnh/bản đồ/lịch có nút bàn phím riêng. Vùng bấm compact44px; swatch vẫn thể hiện màu thật.

Giờ lễ xếp một cột trong panel hẹp, QR có thể xuống dòng. Khi chạy thử ở màn hình thấp, dành chỗ cho canvas bằng cách ẩn shortcut ảnh/hint và thu thanh điều khiển; các công cụ vẫn có trong Nội dung. Không dùng chuyển động hoặc blur trang trí trên thanh chạy thử.

Canvas và preview có báo tải chậm8s, lỗi20s và hành động Retry44px không bị scale. Chỉ retry/đổi nguồn có chủ đích tạo iframe mới. Toast dùng manual popover, có live status và không nhận focus/pointer; Clipboard chỉ xác nhận sau promise thành công.

Tên/vai/ngày khởi tạo lấy từ binding mẫu đã đối chiếu; lịch trang trí đầu tiên không được ghi đè ngày lễ. `personalizedFields` chỉ ghi sau thao tác sửa rõ ràng, không coi default là dữ liệu khách đã xác nhận và không tự di trú bản nháp cũ.

## Minimal113

Ưu tiên canvas và một hành động chính Xuất bản. Xem trước/Lưu nháp là hành động phụ; số mục đã sửa nằm trong menu tùy chọn. Rail bỏ badge trang trí nhưng giữ tên công cụ và pressed state.

Thông tin chung luôn hiện. Nội dung theo từng phần dùng native details/summary, mặc định thu gọn; tìm kiếm mở các phần phù hợp. Checklist và vị trí ảnh là các nhóm mở rộng có nhãn, không unmount control khi thu gọn. Checklist giữ đủ sáu lối vào; nút publish/preview trùng trong inspector đã được gom về header và cửa sổ Xem trước.

Canvas chỉ hiện Chạy thử, Thêm và thu phóng. Menu Thêm dùng native popover, đặt cạnh nút khi mở, giữ đủ hạt rơi/nhạc/animation/bìa/QR/lên đầu/xuống cuối. Escape trả focus; menu thoát vùng overflow của dock. Không có animation trang trí mới.

Nhóm form phẳng, ít nền màu và bóng. Bảng thuộc tính chỉ hiển thị lựa chọn phù hợp với node đang chọn. Sidebars desktop rộng300px ở màn hình lớn; compact vẫn dùng dialog và vùng bấm đã kiểm tra trong112. Shell này không thay phong cách của mẫu thiệp.

## Preview118

Trình xem trước tiếp tục dùng mode Operate: Inter cho điều khiển, Paper làm nền thanh công cụ và Wine cho lựa chọn. Toolbar gom tên khung xem, Khách xem thử, ba thiết bị, Chạy lại từ đầu, Video Demo, Xem mẫu gốc và Đóng thành nhóm rõ ràng. Mọi điều khiển giữ vùng bấm tối thiểu 44px, focus nhìn thấy và trạng thái chọn; input mobile 16px. Native dialog giữ focus, Escape từ iframe cùng nguồn và trả focus về nút mở.

Mobile dùng khung xem tràn vùng khả dụng; landscape thấp thu gọn thanh công cụ để dành chỗ cho thiệp. Safe areas và vùng điều khiển có giới hạn chiều cao giữ thao tác luôn tới được. Loading, tải chậm, lỗi và Retry nằm ngoài lớp scale. Thiết bị 390/768/1200px thay đổi kích thước vùng xem của cùng iframe, không đổi source/key hoặc tự chạy lại thiệp.

Thanh demo nằm cùng luồng bố cục và tiếp tục hiện khi tạm dừng, giữ phát/tạm dừng, chạy lại, âm thanh, tốc độ, tiến độ và dừng. Chỉ thao tác người dùng bắt đầu phát; việc đổi thiết bị, resize hoặc đổi surround không tự mở phong bì hay khởi động demo.

Surround rộng dùng màu đơn hoặc gradient đã xác thực từ cover/source đang tải, rồi palette V5 đã đối chiếu, catalog và neutral. Không dùng URL hoặc ảnh nền mới. Cùng helper phục vụ editor preview, trang thiệp public và LoveaFeedPreview; quy tắc surround của shell/iframe cùng ngưỡng 601px. Trong iframe chỉ html/body nhận nền, không sửa root, nội dung, ảnh, font, animation hoặc thiết kế mobile của mẫu. Feed chỉ nhận nền chính và foreground cục bộ đủ tương phản với các điểm màu gradient; layout/source/key giữ nguyên.

Nguồn đặc tả và kiểm tra: `specs/118-responsive-invitation-preview/`. Kết quả nghiệm thu lấy từ bằng chứng thực tế do đợt kiểm tra ghi lại; phần này không xác nhận số lượng bài kiểm tra hoặc thiết bị đã đạt.


## Editor132 responsive refinement

The document identity groups the editable title and truthful save state in one block. Desktop inspector is collapsed until the visitor selects an item or opens Customize; its close control returns focus to the toolbar. Existing iframe/ref/key stay mounted while panels, mode and viewport change. Left content remains visible on desktop; below1200px one native panel opens at a time.

Mobile main tools are Content, Photos, Calendar, Music and More. More keeps text, cover/effects, guests, RSVP/wishes, templates, settings and preview; layer/history actions retain their account entitlements. A selected item exposes Edit Details above the tool strip. Inputs remain16px in compact panels, primary controls44px or larger; save status remains visible in landscape. Redundant cover-open success toasts do not obscure the canvas dock.

Preview recipient controls use an inline native details disclosure; replay/presentation, source link, real device sizes and transport stay available. Short landscape suppresses floating demo wish decoration to protect the preview area; the invitation guestbook is preserved. Scoped implementation: editor-refinement.css. Verification: specs/132-editor-responsive-refinement.
