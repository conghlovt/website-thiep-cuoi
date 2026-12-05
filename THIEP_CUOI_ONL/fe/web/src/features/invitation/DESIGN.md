---
name: Lovea Preview Workspace
description: Template information and preview shell; original invitation artwork is independent.
colors:
  wine: "#790c24"
  deep: "#490b15"
  paper: "#fff8ef"
  ink: "#38221c"
  muted: "#73645e"
  line: "#d9baa6"
typography:
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: "8px"
  panel: "12px"
  media: "16px"
spacing:
  small: "8px"
  medium: "12px"
  large: "20px"
---

## Overview

Operate mode cho thông tin mẫu và feed preview. Kế thừa Wine/Ivory và Inter của Lovea. Chỉ shell điều khiển nhận hệ này; màu, font, bố cục và animation trong tài liệu thiệp giữ nguyên.

## Colors

Wine cho nút chính/lựa chọn, Paper cho toolbar/panel, Muted cho metadata. Không dùng tên thương hiệu nguồn thay cho tên website trong browser title. Tên provider CineLove trong phân loại vẫn là dữ liệu hợp lệ.

## Typography

Toolbar14px, compact phone13px; điều khiển/body14px; input mobile16px. Title có thể hai dòng trên điện thoại và giữ đầy đủ accessible name. Placeholder có màu đọc được, không thay nhãn.

## Layout

Từ1360px giữ sidebar thông tin, sân khấu và panel phụ. Dưới1360px thêm toolbar quay lại/chọn mẫu khi sidebar không còn hiện. Dưới1024px panel QR/lời chúc thành native dialog. Card vừa vùng còn lại dưới toolbar; rail có thể cuộn riêng ở màn hình thấp. iframe nằm ngoài panel, không thay src/key/ref khi đổi tab, panel hoặc kích thước.

## Elevation & Depth

Native dialog là lớp nổi có nền che; panel giấy và viền nhẹ. Không blur hoặc mask để che lỗi chữ/mặt. Info có chuyển cảnh ngắn có sẵn, reduced-motion hiển thị ngay; không áp animation shell lên tài liệu thiệp.

## Shapes

Nút8px, panel12px, media16px. Nút điều khiển chính tối thiểu44px. Thông tin và nút nằm trong vùng có thể cuộn, không cố định chiều cao làm mất thao tác trên phone.

## Components

ModalSurface quản lý focus, dialog stack, khóa cuộn có nesting, Escape trong iframe cùng nguồn và trả focus về card đã mở. Chỉ dialog trên cùng xử lý Escape; form lời chúc bên trong có Escape riêng. Tháo listener/references của iframe đã rời DOM để không giữ tài liệu cũ trong bộ nhớ.

QR/share dùng route của đúng mẫu. Copy lỗi luôn có thông báo và liên kết chọn được, không báo thành công giả. Lời chúc trong demo ghi rõ minh họa và không gửi dữ liệu thật. Public route error có heading và cách phục hồi; không hiển thị mẫu khác khi không xác định được danh tính.

## Do's and Don'ts

Giữ thiết kế nguyên bản và chỉ mở thiệp theo thao tác đã có. Không tạo video/cursor mô phỏng. Không tăng số lượt thích bằng fallback giả, không hứa trial/ảnh vô hạn khi chưa có dữ liệu. Không coi viewport/touch mô phỏng là kiểm thử thiết bị vật lý.
