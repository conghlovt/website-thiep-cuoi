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

Từ1200px: hai sidebar, canvas ở giữa.1200–1439px: rail64 + nội dung280 + inspector300px. Dưới1200px: năm thao tác chính luôn hiện; mỗi lần chỉ mở một bảng `<dialog>` bên cạnh. Bảng có vùng cuộn riêng. Màn hình thấp520px ẩn lối tắt ảnh và gợi ý; công cụ ảnh vẫn ở Nội dung. Thanh điều khiển cuộn ngang bằng thao tác gốc của trình duyệt.

Canvas giữ hệ tọa độ500px, `iframe/ref/key` hiện có. ResizeObserver đo vùng khả dụng, scale mặc định vừa chiều rộng; phóng to chủ động dùng cuộn trong workspace. Mở bảng/resize không tải lại tài liệu thiệp.

## Elevation & Depth

Form và thanh điều khiển dùng viền nhẹ. Chỉ dialog/popover dùng bóng mềm có độ lệch. Không dùng blur trang trí hoặc gradient nhiều màu trên thanh công cụ.

## Shapes

Điều khiển8px, strip10px, panel12px. Vùng bấm chính44px; không mở rộng khung nội dung thiệp để tạo khoảng trống.

## Components

Toolbar có tên thiệp, lựa chọn, xem trước, lưu, xuất bản và live status. Native dialog giữ focus, hỗ trợ Escape và trả focus; preview cùng nguồn xử lý Escape cả khi focus nằm trong iframe. File input dùng `sr-only`, có tên và focus trên nhãn. Tool/theme có trạng thái chọn.

Lưu trên thiết bị, xác nhận máy chủ và phiên bản xuất bản là ba trạng thái riêng. Chỉ phản hồi hợp lệ từ máy chủ mới tăng syncedRevision. Checklist cho biết đã có dữ liệu, không chứng nhận tên/ngày đúng. Xuất bản trong menu trạng thái cũng đi qua xác nhận API.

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
