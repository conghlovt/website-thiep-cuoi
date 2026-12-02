# Feature Specification: Tinh chỉnh bìa CL17

**Created**: 2026-11-30
**Status**: Implemented; desktop/mobile visual checks passed
**Input**: Dùng Impeccable và spec chỉnh sửa bìa CL17 theo ảnh lỗi người dùng cung cấp.

## User Scenarios & Testing

### User Story 1 - Đọc lời mời (Priority: P1)

Khách đọc được tên đôi, ngày cưới và tên khách ngay trên bìa.

**Why this priority**: Thông tin chính trong ảnh hiện tại quá nhỏ.
**Independent Test**: Mở demo CL17 trên điện thoại và đối chiếu nội dung thiệp.
**Acceptance Scenarios**:
1. Given bìa CL17 đóng, when khách xem ở chiều rộng 390px, then tên đôi rõ ràng, tách khỏi chữ Hỷ và không bị cắt.
2. Given dữ liệu tên thay đổi, when bìa cập nhật, then tên trên bìa khớp nội dung thiệp.

### User Story 2 - Mở lời mời (Priority: P2)

Khách có thể nhấn nút hoặc vuốt mở hai cánh bìa.

**Why this priority**: Thao tác phải dễ nhận biết và thực hiện.
**Independent Test**: Nhấn mở rồi phát lại bìa.
**Acceptance Scenarios**:
1. Given bìa đóng, when nhấn Mở thiệp, then nội dung thiệp được hiển thị và có thể cuộn.

### Edge Cases

- Tên dài: co chữ trong khung tên, không chồng ngày cưới.
- Giảm chuyển động: vẫn mở được nội dung.
- Màn hình thấp: nút mở nằm trong bìa; hướng dẫn được rút gọn.

## Requirements

### Functional Requirements

- FR-001: Giữ nhận diện đỏ đô, vàng, chữ Hỷ và hai cánh cửa của CL17.
- FR-002: Tên và ngày trên bìa lấy từ nội dung thiệp tương ứng.
- FR-003: Hiển thị lời kính mời, tên khách và nút mở rõ ràng.
- FR-004: Nút mở có vùng chạm ít nhất 44px.
- FR-005: Không thay đổi nội dung thiệp hoặc các mẫu khác.
- FR-006: CL17 mở hai cánh bằng chuyển động trượt phẳng; không nghiêng theo chuột, không phối cảnh hoặc xoay 3D.

### Key Entities

- Lời mời: tên cô dâu, chú rể, ngày cưới, khách mời.

## Success Criteria

### Measurable Outcomes

- SC-001: Không có khối chữ chồng nhau tại 390×844 và 1440×900.
- SC-002: Tên đôi và ngày khớp 100% với nội dung CL17.
- SC-003: Khách mở được thiệp bằng một lần nhấn.

## Assumptions

- Phạm vi là tinh chỉnh bìa CL17 hiện có.
- Sử dụng khung vector đã có trong dự án và nguồn dữ liệu hiện tại.

## Verification

- Inspected rendered screenshots at 390×844 and 1440×900: no overlapping text; source names and date visible; button stays within paper.
- Screenshots: `.impeccable/review/cl17-polish/`.
- Existing opening logic was preserved. Physical mobile device and opening animation were not re-tested in this refinement pass.
