# Feature Specification: Tinh chỉnh bìa CL77

**Created**: 2026-11-30
**Status**: Implemented and verified in Chromium
**Input**: Tiếp tục quy trình Impeccable và Spec Kit như CL52 cho CL77.

## User Scenarios & Testing

### User Story 1 - Đọc lời mời tối giản (Priority: P1)

Khách đọc tên đôi, ngày cưới, khách mời trên vùng giấy sáng của bìa xám ghi bóng lá.

**Why this priority**: Chữ nhỏ, tên khách dài có thể đi vào nếp giấy bên phải.
**Independent Test**: Xem ở 360px, 390px và desktop, với tên mặc định và tên dài.
**Acceptance Scenarios**:
1. Given bìa đóng, when xem, then Hải Anh, Hồng Phúc và 29/11/2026 khớp nội dung.
2. Given tên dài, when cập nhật, then chữ không tràn khung, không chạm nếp giấy.

### User Story 2 - Mở thiệp (Priority: P1)

Khách mở bằng một lần nhấn hoặc bàn phím để xem nội dung.

**Why this priority**: Bìa phải dẫn vào thiệp đầy đủ.
**Independent Test**: Mở, phát lại và thử giảm chuyển động.
**Acceptance Scenarios**:
1. Given bìa đóng, when mở, then bìa ẩn, nội dung hiện và không có lớp mở cũ cản khách.

### Edge Cases

- Tên dài có dấu, tên khách xuống hai dòng.
- Phát lại, bàn phím, giảm chuyển động.

## Requirements

### Functional Requirements

- FR-001: Giữ giấy xám ghi, bóng lá, cấu trúc đường cong và nét tối giản CL77.
- FR-002: Tăng độ rõ chữ và tách nhóm tên, ngày, khách.
- FR-003: Tên và ngày lấy từ nội dung CL77.
- FR-004: Nút mở có vùng chạm ít nhất 44px, có focus bàn phím.
- FR-005: Không tạo lớp mở thứ hai hoặc nút Bỏ qua.
- FR-006: Nội dung thiệp và mẫu khác không đổi.
- FR-007: Theo yêu cầu làm lại bìa, thay bố cục giấy can không ảnh bằng bìa ảnh studio chính CL77, viền trắng, nền ghi ấm và tiêu đề WEDDING serif. Ảnh nối với node ảnh gốc để nhận thay đổi từ trình chỉnh sửa.
- FR-008: Bản thiết kế lại tiếp theo dùng ảnh studio tràn chiều ngang ở phần trên; tiêu đề WEDDING đặt trên lớp tối phía dưới ảnh, không che mặt; thông tin đôi trên giấy ngà phía dưới. Thay thế khung ảnh nhỏ của phiên bản trước.

### Key Entities

- Lời mời CL77: cô dâu, chú rể, ngày và khách.

## Success Criteria

### Measurable Outcomes

- SC-001: Không tràn chữ tại 360×800, 390×844 và 1440×900.
- SC-002: Tên và ngày khớp 100% nguồn.
- SC-003: Một lần nhấn mở vào nội dung, kể cả sau phát lại và khi giảm chuyển động.

## Assumptions

- Tinh chỉnh bìa hiện có bằng tài nguyên đã nhập.
- Bố cục mới kế thừa màu nền, typography và ảnh studio của nội dung CL77.
