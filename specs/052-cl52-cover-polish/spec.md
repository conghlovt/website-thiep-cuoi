# Feature Specification: Tinh chỉnh bìa CL52

**Created**: 2026-11-30
**Status**: Implemented and verified in Chromium
**Input**: Dùng Impeccable và Spec Kit sửa bìa CL52 cho phù hợp.

## User Scenarios & Testing

### User Story 1 - Đọc lời mời (Priority: P1)

Khách đọc tên đôi trên vùng giấy trống, không lẫn với hoa hồng đỏ.

**Why this priority**: Bản cũ để tên lấn hoa, chữ phụ nhỏ.
**Independent Test**: Xem CL52 ở 360px, 390px và desktop.
**Acceptance Scenarios**:
1. Given bìa đóng, when xem, then Nguyễn Hải Yến, Phạm Công Vinh và ngày 28/12/2025 khớp nội dung.
2. Given tên dài, when cập nhật, then chữ không tràn khung hoặc chồng khối khác.

### User Story 2 - Mở nội dung (Priority: P1)

Khách mở bằng một lần nhấn hoặc bàn phím, đọc được nội dung bên trong.

**Why this priority**: Bìa phải nối đúng vào nội dung thiệp.
**Independent Test**: Mở và phát lại, kiểm tra giảm chuyển động.
**Acceptance Scenarios**:
1. Given bìa đóng, when mở, then bìa ẩn và nội dung không bị lớp mở cũ che.

### Edge Cases

- Tên đôi và tên khách dài có dấu tiếng Việt.
- Mở lại lần hai; bàn phím; giảm chuyển động.

## Requirements

### Functional Requirements

- FR-001: Giữ bảng màu giấy kem và hoa hồng đỏ tương ứng nội dung CL52.
- FR-002: Đặt tên ở vùng giấy trống, tách khỏi hoa và dải niêm phong.
- FR-003: Dùng tên và ngày từ nội dung CL52.
- FR-004: Nút mở có vùng chạm ít nhất 44px và focus bàn phím.
- FR-005: Không thêm lớp mở thứ hai hoặc nút Bỏ qua.
- FR-006: Giữ nội dung bên trong và mẫu khác.

### Key Entities

- Lời mời CL52: cô dâu, chú rể, ngày cưới, khách mời.

## Success Criteria

### Measurable Outcomes

- SC-001: Không tràn chữ ở 360×800, 390×844, 1440×900.
- SC-002: Tên và ngày khớp 100% nguồn thiệp.
- SC-003: Mở một lần vào nội dung, phát lại và giảm chuyển động hoạt động.

## Assumptions

- Đây là tinh chỉnh bìa hiện có, giữ tài nguyên hoa hồng và giấy kem.
- Không tạo ảnh người, không đổi nội dung ảnh studio hoặc cơ chế mở đã có.
