# Feature Specification: Tinh chỉnh bìa CL60

**Created**: 2026-11-30
**Status**: Implemented and verified in Chromium
**Input**: Dùng Spec Kit và Impeccable chỉnh sửa, tinh chỉnh bìa CL60.

## User Scenarios & Testing

### User Story 1 - Đọc bìa phong thư hồng (Priority: P1)

Khách đọc được tên đôi, ngày cưới và lời kính mời trên bìa phong thư hồng có nơ lụa.

**Why this priority**: Chữ và nút trên bản trước quá nhỏ khi xem điện thoại.
**Independent Test**: Xem bìa ở 360px, 390px và desktop.
**Acceptance Scenarios**:
1. Given CL60 đóng, when xem bìa, then tên Mai Lan và Tuấn Minh, ngày 28/05/2026 khớp nội dung thiệp.
2. Given tên dài, when cập nhật, then chữ vừa trong khung, không che nơ hoặc ngày.

### User Story 2 - Mở vào nội dung (Priority: P1)

Khách mở thiệp bằng nút hoặc bàn phím và xem được toàn bộ nội dung.

**Why this priority**: Lớp rèm cũ từng che nội dung sau khi mở bìa.
**Independent Test**: Mở, xem nội dung, phát lại, mở lần nữa.
**Acceptance Scenarios**:
1. Given bìa đóng, when nhấn mở, then không còn lớp rèm cũ che thiệp.
2. Given giảm chuyển động, when mở, then nội dung vẫn hiện và cuộn được.

### Edge Cases

- Tên đôi và tên khách dài; tên có dấu tiếng Việt.
- Mở lặp lại hoặc nhấn nhiều lần khi đang mở.
- Bàn phím và giảm chuyển động.

## Requirements

### Functional Requirements

- FR-001: Giữ phong thư hồng, nơ lụa và hoa có sẵn của CL60.
- FR-002: Tên đôi và ngày lấy từ chính nội dung thiệp.
- FR-003: Tăng độ rõ chữ, vùng tên rộng và phân cấp ngày, lời mời, khách.
- FR-004: Nút mở có vùng chạm ít nhất 44px, nhận diện focus khi dùng bàn phím.
- FR-005: Mở xong không còn rèm cũ cản tương tác hoặc che nội dung.
- FR-006: Không thêm nút Bỏ qua; không đổi nội dung bên trong hoặc mẫu khác.
- FR-007: CL60 chỉ có một lớp mở là bìa phong thư hồng mới; rèm mở cũ bị vô hiệu hóa từ lúc tải, kể cả khi phát lại.

### Key Entities

- Lời mời CL60: tên đôi, ngày cưới và khách mời.

## Success Criteria

### Measurable Outcomes

- SC-001: Không có chữ chồng nhau trên ba kích thước 360×800, 390×844 và 1440×900.
- SC-002: Tên và ngày khớp 100% với dữ liệu thiệp.
- SC-003: Mở bằng một lần nhấn, xem được ảnh và lịch bên trong.
- SC-004: Hai lần mở liên tiếp và chế độ giảm chuyển động không để lại lớp che.

## Assumptions

- Phạm vi là tinh chỉnh bìa hiện có, sử dụng tài nguyên đã nhập.
- Cơ chế mở phong thư hiện tại và dữ liệu bên trong được giữ lại.
