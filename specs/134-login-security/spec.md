# Đặc tả: Bảo vệ đăng nhập khách hàng

**Ngày**: 2026-12-14  
**Trạng thái**: Đang thực hiện

## User Scenarios & Testing

### US1 — Ngăn thử mật khẩu liên tục (P1)
Người dùng đăng nhập bằng email, mật khẩu; hệ thống hạn chế các lượt thử lặp lại theo tài khoản và nguồn mà không tiết lộ tài khoản có tồn tại.

### US2 — Đăng xuất thu hồi phiên (P1)
Khi đăng xuất thành công, phiên hiện tại bị thu hồi trên máy chủ; yêu cầu dùng lại thông tin xác thực cũ bị từ chối. Phiên thiết bị khác tiếp tục hoạt động.

### US3 — Bảo vệ thông tin xác thực trong trình duyệt (P1)
Thông tin bí mật của phiên không được lưu trong bộ nhớ mà JavaScript đọc được. Đăng nhập, đăng ký, Google OAuth, tải lại trang và chuyển tài khoản vẫn hoạt động.

### US4 — Đăng ký và đăng nhập xử lý phản hồi lỗi (P1)
Người dùng nhận được thông báo khi đăng ký hoặc đăng nhập thất bại; phản hồi thành công thiếu thông tin không được tạo hoặc thay đổi phiên đăng nhập.

### Edge Cases
- Thử quá giới hạn; nhiều máy chủ; dịch vụ lưu phiên không sẵn sàng; đăng xuất khi mạng lỗi; phiên hết hạn; dữ liệu phiên cũ; nhiều tab; OAuth callback; CSRF; thiết bị khác; khôi phục bản nháp.

## Requirements

### Functional Requirements
- **FR-001**: Giới hạn lượt đăng nhập sai theo tài khoản và nguồn, áp dụng phía máy chủ; phản hồi rõ khi bị giới hạn và không tiết lộ tài khoản.
- **FR-002**: Phiên được quản lý bền vững, thu hồi trên máy chủ khi đăng xuất; phiên khác không bị ảnh hưởng.
- **FR-003**: Không để bí mật phiên trong localStorage hoặc mã JavaScript; bảo vệ các yêu cầu xác thực dựa trên cookie khỏi CSRF.
- **FR-004**: Bảo toàn đăng nhập mật khẩu, đăng ký, OAuth, xác thực API và dữ liệu bản nháp theo đúng chủ sở hữu; quy định chuyển đổi phiên cũ an toàn.
- **FR-005**: Có kiểm thử hồi quy cho giới hạn, thu hồi, CSRF và các đường đăng nhập; ghi rõ giới hạn xác minh.
- **FR-006**: Đăng ký và đăng nhập chỉ lưu phiên sau khi phản hồi chứa token và thông tin tài khoản hợp lệ; phản hồi thiếu dữ liệu không thay đổi phiên sẵn có.

### Key Entities
- Phiên khách hàng: chủ sở hữu, định danh bí mật được băm, thời hạn và trạng thái thu hồi.
- Cửa sổ thử đăng nhập: tài khoản hoặc nguồn đã băm, số lần thử và thời hạn.

## Success Criteria
- **SC-001**: Thử sai vượt ngưỡng bị từ chối và khôi phục sau thời gian giới hạn.
- **SC-002**: 100% yêu cầu thử lại bằng phiên đã đăng xuất bị từ chối; phiên độc lập còn hiệu lực.
- **SC-003**: Bí mật phiên không xuất hiện trong localStorage hoặc phản hồi có thể đọc bằng JavaScript.
- **SC-004**: Đăng nhập, đăng ký, OAuth và bản nháp theo chủ sở hữu vượt kiểm thử hồi quy.

## Assumptions
- Phiên cũ cần đăng nhập lại khi triển khai nếu không chuyển đổi được an toàn.
- PostgreSQL là nguồn trạng thái chính; triển khai nhiều instance phải dùng chung trạng thái bảo mật.
