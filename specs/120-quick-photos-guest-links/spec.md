# Feature Specification: Thay ảnh nhanh và link từng khách mời

**Created**: 2026-12-06
**Status**: Implemented and verified locally; not deployed to production
**Input**: Hoàn thiện FE, BE, DB cho thay ảnh nhanh trong editor và danh sách link riêng
cho từng khách mời nhập tay hoặc qua tệp. Người dùng chọn CSV dùng với Excel.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Thay ảnh nhanh (Priority: P1)

Người làm thiệp xem các vị trí ảnh, chọn một hoặc nhiều tệp, kiểm tra tệp nào vào vị trí
nào rồi áp dụng một lần; vẫn giữ crop, vị trí, kích thước và chuyển động hiện có.

**Why this priority**: Giảm thao tác lặp lại mà không phá thiết kế thiệp.
**Independent Test**: Thay nhiều ảnh, undo/redo, lưu vào tài khoản, reload và xuất bản;
ảnh mới hiển thị trên thiệp, các thuộc tính còn lại không đổi.
**Acceptance Scenarios**:
1. **Given** các vị trí đã chỉnh crop/motion, **When** áp dụng ảnh mới, **Then** chỉ nguồn
   ảnh thay đổi, toàn bộ patch được undo trong một thao tác.
2. **Given** tệp lỗi hoặc upload thất bại, **When** chạy một lượt thay ảnh,
   **Then** không áp dụng dở dang, ảnh cũ giữ nguyên và có lỗi/thử lại rõ ràng.
3. **Given** đang upload, **When** đổi thiệp/tài khoản hoặc hủy,
   **Then** kết quả cũ không ghi vào thiệp mới và không tự xuất bản.

### User Story 2 - Nhập khách mời bằng tay hoặc CSV (Priority: P1)

Sau khi làm thiệp, người dùng mở Khách mời, thêm từng người hoặc chọn CSV của Excel,
xem lỗi/trùng trước khi xác nhận tạo danh sách và link riêng lưu trên máy chủ.

**Why this priority**: Cần tạo nhiều link nhanh nhưng kiểm soát đúng tên/xưng hô.
**Independent Test**: Nhập CSV tiếng Việt có dấu, dấu phẩy/nháy/xuống dòng; xem trước,
tạo danh sách, tải lại trình duyệt và kiểm tra đúng khách/link, không tạo trùng khi retry.
**Acceptance Scenarios**:
1. **Given** tệp hợp lệ tối đa 500 khách, **When** xác nhận nhập,
   **Then** từng khách có mã link ngẫu nhiên riêng, không nhân bản nội dung thiệp.
2. **Given** dòng lỗi hoặc vượt giới hạn, **When** xem trước/nhập,
   **Then** chỉ rõ dòng và lý do, không ghi một phần danh sách chưa hợp lệ.
3. **Given** cùng tên/xưng hô/nhóm đã tồn tại, **When** nhập,
   **Then** đánh dấu trùng và bỏ qua rõ ràng; nhập tay vẫn hỗ trợ người thật trùng tên.

### User Story 3 - Gửi đúng link và quản lý sau khi tạo (Priority: P1)

Người dùng sao chép link hoặc xuất CSV danh sách link để tự gửi cho từng khách;
khách mở đúng thiệp đã xuất bản và thấy lời mời đúng tên. Có thể sửa khách, đánh dấu đã
gửi, thu hồi/cấp lại link nếu cần mà vẫn giữ lịch sử RSVP của khách.

**Independent Test**: Xuất bản rồi đổi slug bản nháp, copy link vẫn dùng slug đã xuất bản;
thu hồi/cấp lại link, link cũ không resolve hay gửi RSVP được; account khác không đọc/sửa.
**Acceptance Scenarios**:
1. **Given** thiệp còn nháp, **When** tạo khách, **Then** lưu được danh sách nhưng chưa
   cung cấp link gửi như thể đã hoạt động; hướng dẫn xuất bản trước.
2. **Given** đã xuất bản, **When** copy/export, **Then** link dùng slug bản xuất bản và
   token, không nhúng tên khách vào URL; clipboard chỉ báo thành công sau khi ghi được.
3. **Given** link thu hồi, **When** mở hoặc gửi RSVP, **Then** bị từ chối; cấp lại đổi token.

### Edge Cases

UTF-8 BOM, CSV Excel dấu chấm phẩy, quoted newline/quote, file rỗng/sai header/quá lớn,
CSV formula injection khi export, request đồng thời/retry, tên trùng thật, lỗi mạng và
phiên hết hạn, thiệp chưa lưu/đã unpublish, chuyển scope trong request, quota/file giả MIME.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hiển thị ảnh theo vị trí; hỗ trợ thay một/nhiều ảnh với mapping xem trước.
- **FR-002**: Giữ crop/layer/animation; không áp dụng dở dang, có undo và kiểm tra stale scope.
- **FR-003**: Dùng upload/ownership/media references và lưu draft/published snapshots hiện có;
  không tạo bảng ảnh hay cơ chế lưu trữ trùng.
- **FR-004**: Nhập tay tên/xưng hô/nhóm, sửa khách, đánh dấu gửi và quản lý link trên server.
- **FR-005**: CSV UTF-8/Excel có template, giới hạn 2MB/500 dòng, validate từng dòng và xem
  trước trước khi lưu; server xác minh lại quyền, độ dài, normalization và trùng lặp.
- **FR-006**: Bulk import atomic, retry/concurrency không nhân bản dòng cùng nội dung đã nhập.
- **FR-007**: Copy/export link đúng slug published; bảo vệ CSV output khỏi formula injection;
  không tự gửi email/SMS/marketing hoặc đánh dấu đã gửi khi chỉ copy.
- **FR-008**: Token ngẫu nhiên, thu hồi/cấp lại, kiểm tra ở public greeting và RSVP;
  foreign account/foreign invitation không truy cập danh sách hay mutation.
- **FR-009**: Lưu DB bền vững, migration mới bảo toàn khách/RSVP/token cũ; có unit/API/DB
  và browser tests thực tế cho thay ảnh + import + public personalization.
- **FR-010**: Giữ nhận diện editor hiện tại, keyboard/focus/44px controls, mobile/desktop,
  loading/empty/error/success/offline states; không ảnh hưởng template gốc/public routes.

### Key Entities

Existing invitation and revision snapshots, owned editor media and design overrides;
existing guest identity/token/sent/open counters; added revocation/open timestamps.

## Success Criteria *(mandatory)*

- **SC-001**: Batch thay ảnh chỉ đổi nguồn ảnh; kiểm thử giữ nguyên crop/motion/geometry,
  undo một lần khôi phục toàn bộ, reload từ server giữ ảnh mới.
- **SC-002**: Import tối đa 500 dòng đúng tên/xưng hô/nhóm; lỗi trả trước khi ghi và retry
  không tạo thêm dòng giống nội dung; dữ liệu tồn tại sau reload.
- **SC-003**: Link riêng cho khách hiện đúng tên; link thu hồi và access chéo tài khoản bị chặn.
- **SC-004**: Build, kiểm thử backend/DB, browser desktop/mobile và integrity check pass;
  không thay đổi dữ liệu gốc template hoặc kết quả thiệp đã xuất bản ngoài thao tác người dùng.

## Assumptions and Clarifications

- CSV dùng với Excel theo lựa chọn người dùng; không triển khai XLSX trong phạm vi này.
- Mẫu có hook tên khách tiếp tục cập nhật bìa gốc. Mẫu không có ô tên khách hiển thị lời
  chào ở thanh tiện ích chung (khi bật); không sửa cấu trúc bìa hoặc animation để ép thêm ô.
- “Gửi link” là cung cấp link riêng/copy/export cho người dùng tự gửi; không có quyền gửi
  tin nhắn bên ngoài được ủy quyền, không xây automation email/SMS.
- Giữ luồng xác thực khách hàng và editor thực tế, không chờ Control Center Owner còn pending.
- Dữ liệu template và các thay đổi chưa commit của tác vụ trước được bảo toàn.
