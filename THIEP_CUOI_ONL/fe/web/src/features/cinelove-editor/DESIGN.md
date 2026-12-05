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
