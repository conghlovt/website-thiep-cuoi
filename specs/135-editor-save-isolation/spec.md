# Đặc tả: Bảo vệ bản nháp khi đổi tài khoản

**Ngày**: 2026-12-14  
**Trạng thái**: Đang thực hiện

## User Scenarios & Testing

### US1 — Đổi tài khoản trong lúc lưu (P1)
Khi một người dùng bắt đầu lưu thiệp rồi phiên thay đổi trong lúc chờ dữ liệu, bản nháp của người trước không được gửi bằng phiên của người sau. Người dùng được thông báo không thể đồng bộ và bản nháp đã lưu trên thiết bị được giữ nguyên.

### US2 — Tiếp tục chỉnh sửa bình thường (P1)
Khi tài khoản không thay đổi, nội dung được cập nhật, lưu và xem trước như trước; khi máy chủ không nhận bản lưu, trạng thái không báo đồng bộ thành công.

### Edge Cases
- Đăng xuất hoặc đổi tài khoản khi đang tải quyền lợi; lưu bản mới hoặc cập nhật bản cũ; dữ liệu thiết bị không sẵn sàng; nhiều tab.

## Requirements

### Functional Requirements
- **FR-001**: Xác minh phiên khởi tạo bản lưu vẫn là phiên hiện tại ngay trước khi gửi bất kỳ bản nháp nào sau bước bất đồng bộ.
- **FR-002**: Khi phiên thay đổi, dừng gửi, không đánh dấu đã đồng bộ và giữ bản nháp cũ trên thiết bị.
- **FR-003**: Không thay đổi nội dung, chức năng lưu, xem trước và giao diện ngoài phạm vi lỗi.
- **FR-004**: Có kiểm thử tái hiện chuyển phiên trong lúc tải quyền lợi và kiểm tra hành vi thông thường ở desktop và mobile.

### Key Entities
- Bản nháp: nội dung, chủ sở hữu, phiên bản cục bộ và xác nhận máy chủ.
- Phiên lưu: tài khoản bắt đầu thao tác và trạng thái quyền lợi tải bất đồng bộ.

## Success Criteria
- **SC-001**: Không có yêu cầu lưu khi phiên thay đổi trong thời gian chờ quyền lợi.
- **SC-002**: Luồng chỉnh sửa và bản xem trước vượt các kiểm thử desktop và mobile đã xác định.

## Assumptions
- Máy chủ tiếp tục kiểm tra quyền sở hữu đối với bản nháp đã tồn tại; frontend có trách nhiệm không chuyển bản nháp mới giữa các phiên.
