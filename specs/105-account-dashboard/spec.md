# Feature Specification: Avatar và khu vực tài khoản Lovea

**Feature Branch**: nhánh hiện tại, không tạo nhánh mới.
**Created**: 2026-12-04
**Status**: Ready for implementation
**Input**: Avatar sau đăng nhập/đăng ký, mở khu vực quản lý theo ảnh tham chiếu; loại Video dạm ngõ, Màn hình LED, Quà tặng, Credit AI.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Nhận diện và mở tài khoản (Priority: P1)

Người dùng nhận ra tài khoản qua ảnh Google hoặc chữ cái tên, mở menu và đến trang quản lý.
**Why this priority**: điểm vào mọi tác vụ cá nhân.
**Independent Test**: tài khoản có/không ảnh; mở bằng chuột/chạm/bàn phím, vào tổng quan, đăng xuất.
**Acceptance Scenarios**:
1. **Given** đăng nhập Google có ảnh, **When** quay lại Lovea, **Then** avatar thật thay nút Đăng nhập.
2. **Given** tài khoản email hoặc ảnh lỗi, **When** mở header, **Then** có avatar chữ cái và tên truy cập rõ ràng.
3. **Given** menu mở, **When** chọn mục hoặc Escape, **Then** đóng hợp lý; đăng xuất không để lộ dữ liệu phiên trước.

### User Story 2 — Quản lý thiệp trong một không gian (Priority: P1)

Tổng quan, thiệp, hồ sơ cưới, website, lời chúc, phản hồi tham dự và gói dịch vụ được đặt trong sidebar như ảnh.
**Why this priority**: gom công việc liên quan cùng ngữ cảnh.
**Independent Test**: tìm thiệp, tiếp tục chỉnh sửa, xem/copy link đã xuất bản, đọc lời chúc và phản hồi thuộc tài khoản.
**Acceptance Scenarios**:
1. Thiệp tài khoản và bản nháp trên thiết bị có nhãn nguồn rõ, không nhân đôi bản đã đồng bộ.
2. Khi chưa có dữ liệu hoặc máy chủ lỗi, có trạng thái trống/lỗi và hành động tiếp theo; không giả số0 khi chưa tải được.
3. Chỉ đọc phản hồi riêng của tài khoản; lời chúc công khai không kèm dữ liệu tham dự riêng tư.
4. Thiệp chỉ trên máy chủ được khôi phục thiết kế hợp lệ khi chỉnh sửa hoặc giải thích khi chưa hỗ trợ, không mở nhầm mẫu.

### User Story 3 — Dùng trên điện thoại và tìm nhanh (Priority: P2)

Sidebar chuyển thành drawer; tìm kiếm, mẫu yêu thích và hướng dẫn hoạt động thật.
**Why this priority**: thao tác thuận tiện trên mọi màn hình.
**Independent Test**: tại320/390/820/1440px, duyệt mục, tìm tên và lưu/bỏ mẫu yêu thích rồi tải lại.
**Acceptance Scenarios**:
1. Không tràn ngang toàn trang; drawer có tên/focus/Escape; bảng cuộn trong vùng riêng.
2. Yêu thích lưu riêng cho tài khoản trên thiết bị, không được nhận là đã đồng bộ.
3. Không có Video dạm ngõ, Màn hình LED, Quà tặng, Credit AI hoặc ví/xu/thông báo không có nguồn dữ liệu.

### Edge Cases

Ảnh thiếu/hỏng/URL không hợp lệ, hết phiên, lỗi một nguồn, đổi tài khoản, nháp mới hơn máy chủ, định dạng thiết kế chưa hỗ trợ, tên/ngày dài, giảm chuyển động.

## Requirements *(mandatory)*

- **FR-001**: Avatar thật hoặc chữ cái tên; không dùng logo Google làm ảnh của mọi người.
- **FR-002**: Menu có tên/email/gói, điều hướng, đăng xuất, focus rõ ràng.
- **FR-003**: Dashboard kế thừa Lovea, bố cục sidebar/topbar/tổng quan theo ảnh, giữ phần loại trừ khỏi UI.
- **FR-004**: Dữ liệu thực, phân biệt tài khoản và thiết bị; tìm kiếm và thao tác thiệp hoạt động.
- **FR-005**: Không đổi nội dung/chuyển động thiệp hay xóa dữ liệu có sẵn.
- **FR-006**: Hạn mức từ gói hiện hành, không giả số ảnh dùng/tiền/credit/lịch sử hỗ trợ.
- **FR-007**: Loading/error/empty/retry; không lộ dữ liệu người cũ khi đổi phiên.
- **FR-008**: Google/email hoạt động; Facebook tiếp tục bị loại.
- **FR-009**: Bàn phím/chạm/giảm chuyển động và viewport320–1440px.

### Key Entities

Tài khoản/ảnh đại diện; thiệp tài khoản; nháp thiết bị; phản hồi tham dự riêng; lời chúc công khai; gói/hạn mức; yêu thích trên thiết bị theo tài khoản.

## Success Criteria *(mandatory)*

- **SC-001**: Đến tổng quan từ avatar trong tối đa2 thao tác.
- **SC-002**: Mọi mục có dữ liệu thật hoặc empty/error rõ, không có nút vô tác dụng.
- **SC-003**: Không có phần bị loại ở sidebar, tổng quan, menu tài khoản.
- **SC-004**: Layout/tác vụ đạt320/390/820/1440px, không runtime exception luồng mới.
- **SC-005**: Người dùng không đọc được phản hồi riêng của người khác; lời chúc công khai không chứa trường riêng tư.

## Assumptions

Avatar mở menu đến dashboard; đăng nhập/đăng ký thành công đến tổng quan. Nháp và yêu thích cục bộ ghi rõ phạm vi thiết bị. Không tạo ví/credit/vé hỗ trợ/thông báo giả. Giữ trang `/pages` hiện có và dữ liệu của nó.
