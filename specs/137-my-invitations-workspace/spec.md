# Feature Specification: Quản lý thiệp của tôi

**Feature Branch**: `137-my-invitations-workspace`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "Làm giao diện và thiết kế lại các chức năng giống như trong ảnh cho phần thiệp của tôi."

## User Scenarios & Testing

### User Story 1 - Tìm và mở một thiệp (Priority: P1)

Là chủ tài khoản, tôi muốn xem danh sách thiệp với trạng thái, lượt xem, tìm kiếm, lọc và sắp xếp để nhanh chóng tìm đúng thiệp cần quản lý.

**Why this priority**: Đây là điểm vào cho các công việc quản lý thiệp và được thể hiện trong ảnh tham chiếu.

**Independent Test**: Mở mục Thiệp của tôi, lọc theo trạng thái, tìm theo tên, đổi thứ tự và mở trang chi tiết của một thiệp.

**Acceptance Scenarios**:

1. **Given** tài khoản có thiệp đã xuất bản, bản nháp và thiệp hết hạn, **When** mở danh sách, **Then** thấy số lượng theo trạng thái, tìm kiếm, sắp xếp và các thẻ thiệp tương ứng.
2. **Given** đang ở danh sách, **When** chọn trạng thái hoặc nhập cụm từ tìm kiếm, **Then** chỉ các thiệp phù hợp còn hiển thị và số lượng được cập nhật.
3. **Given** một thẻ thiệp, **When** mở thao tác xem, chỉnh sửa hoặc quản lý, **Then** mỗi hành động đi tới đúng URL và giữ đúng thiệp.

### User Story 2 - Chia sẻ và quản lý thông tin thiệp (Priority: P1)

Là chủ thiệp, tôi muốn trang chi tiết có ảnh xem trước, trạng thái, lượt xem, lời chúc và các thao tác xem, chia sẻ, chỉnh sửa để gửi thiệp thuận tiện.

**Why this priority**: Chia sẻ là nội dung chính của trang chi tiết trong ảnh và là thao tác cốt lõi sau khi tạo thiệp.

**Independent Test**: Mở trang chi tiết một thiệp đã xuất bản, sao chép đường dẫn, mở thiệp, vào màn hình chỉnh sửa, xem QR và thông tin preview/share.

**Acceptance Scenarios**:

1. **Given** một thiệp đã xuất bản, **When** mở tab Chia sẻ, **Then** thấy preview, URL, thao tác sao chép, gửi kèm lời nhắn, đổi đường dẫn riêng, quản lý mẫu tin nhắn và mã QR.
2. **Given** thiệp là bản nháp hoặc hết hạn, **When** mở chi tiết, **Then** trạng thái và quyền chia sẻ phản ánh đúng tình trạng; không tạo URL công khai giả.
3. **Given** thao tác sao chép thất bại hoặc thiệp chưa có URL công khai, **When** người dùng chia sẻ, **Then** có phản hồi rõ ràng và đường khôi phục phù hợp.

### User Story 3 - Theo dõi khách và tương tác (Priority: P2)

Là chủ thiệp, tôi muốn chuyển giữa Khách mời, Phản hồi và Cài đặt trong phạm vi thiệp đang chọn để theo dõi tương tác và điều chỉnh quyền truy cập.

**Why this priority**: Ảnh cho thấy các tab theo từng thiệp, giúp người dùng không phải rời trang quản lý thiệp.

**Independent Test**: Chuyển qua từng tab, xác minh ngữ cảnh thiệp được giữ nguyên, thống kê lấy từ dữ liệu thật và trạng thái rỗng/lỗi được thông báo.

**Acceptance Scenarios**:

1. **Given** trang chi tiết thiệp, **When** chọn Khách mời, **Then** có lối vào quản lý khách và trạng thái cá nhân hóa link theo thiệp hiện tại.
2. **Given** trang chi tiết thiệp, **When** chọn Phản hồi, **Then** thấy số lượt xem, lượt thích, lời chúc, quà và thống kê RSVP của chính thiệp đó.
3. **Given** trang chi tiết thiệp, **When** chọn Cài đặt, **Then** thấy trạng thái công khai, thời hạn/lượt xem, gói hiện tại và thao tác nhân bản/xóa có xác nhận phù hợp.

### Edge Cases

- Tài khoản chưa có thiệp hoặc bộ lọc không có kết quả.
- Danh sách đang tải, API gặp lỗi hoặc phản hồi chưa đủ dữ liệu.
- Thiệp cục bộ chỉ tồn tại trên thiết bị, chưa có ID máy chủ hoặc URL công khai.
- Tiêu đề dài, ngày cưới thiếu, ảnh thumbnail lỗi, URL tùy chỉnh trùng hoặc không hợp lệ.
- Người dùng tải lại trang ở tab Khách mời/Phản hồi/Cài đặt; tab và thiệp vẫn phải được giữ.
- Xóa hoặc đổi trạng thái thiệp cần tránh thao tác nhầm và tôn trọng quyền chủ sở hữu hiện có.

## Requirements

### Functional Requirements

- **FR-001**: Hệ thống MUST trình bày danh sách thiệp với trạng thái, số lượt xem, tìm kiếm, lọc trạng thái và sắp xếp.
- **FR-002**: Người dùng MUST mở được trang chi tiết theo định danh thiệp và tải lại trang vẫn giữ đúng thiệp.
- **FR-003**: Trang chi tiết MUST có các tab Chia sẻ, Khách mời, Phản hồi và Cài đặt, đồng thời giữ ngữ cảnh thiệp khi chuyển tab.
- **FR-004**: Tab Chia sẻ MUST hiển thị preview và chỉ cung cấp URL công khai khi thiệp đủ điều kiện xuất bản.
- **FR-005**: Tab Chia sẻ MUST cung cấp thao tác sao chép link, xem thiệp, chỉnh sửa, QR, gửi kèm lời nhắn và liên kết quản lý khách/mẫu tin nhắn nếu hệ thống hiện có hỗ trợ.
- **FR-006**: Tab Khách mời MUST đưa người dùng đến công cụ khách mời với thiệp đang chọn được giữ làm bộ lọc/ngữ cảnh.
- **FR-007**: Tab Phản hồi MUST dùng dữ liệu thật đã tải cho đúng thiệp và thể hiện trạng thái tải, rỗng, lỗi.
- **FR-008**: Tab Cài đặt MUST hiển thị và chỉ thay đổi các cài đặt được API/luồng hiện hữu cho phép; thao tác xóa phải có xác nhận.
- **FR-009**: Tất cả dữ liệu và thao tác MUST tiếp tục tuân theo phiên đăng nhập và quyền sở hữu đang có; trình duyệt không được trở thành nguồn sự thật cho trạng thái kinh doanh.
- **FR-010**: Giao diện MUST thích ứng desktop/mobile, hỗ trợ bàn phím, focus rõ và tương phản WCAG AA.
- **FR-011**: Bản nháp trên thiết bị MUST được ghi rõ phạm vi cục bộ và không hiển thị các thao tác công khai không khả dụng.
- **FR-012**: Thẻ thiệp MUST có thao tác xóa với xác nhận; thiệp tài khoản dùng API xóa có kiểm tra quyền sở hữu, bản nháp trên thiết bị chỉ xóa dữ liệu cục bộ của chính bản đó.

### Key Entities

- **Thiệp của tài khoản**: Thiệp máy chủ hoặc bản nháp trên thiết bị, gồm định danh, tiêu đề, cặp đôi, trạng thái, preview, URL, thời hạn và lượt xem.
- **Tương tác thiệp**: Lượt xem, lượt thích, lời chúc, quà và phản hồi tham dự thuộc về một thiệp.
- **Cài đặt chia sẻ**: Trạng thái công khai, đường dẫn chia sẻ và cấu hình dùng trong các thao tác chia sẻ.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Người dùng tìm và mở được thiệp cần quản lý trong tối đa ba thao tác từ dashboard.
- **SC-002**: Mỗi tab của chi tiết hiển thị đúng thiệp đã chọn sau khi đổi tab hoặc tải lại trang.
- **SC-003**: 100% thao tác chia sẻ bị ẩn hoặc được giải thích rõ khi thiệp chưa có URL công khai.
- **SC-004**: Danh sách và trang chi tiết dùng được ở viewport desktop 1440px và mobile 390px mà không tràn ngang.
- **SC-005**: Các số liệu hiển thị lấy từ nguồn hiện có; không phát sinh số liệu mẫu trong môi trường người dùng.

## Assumptions

- Màu sắc và hệ thống điều hướng của Lovea tiếp tục theo nhận diện đang có; bố cục và thứ tự thao tác lấy từ ảnh CineLove.
- Danh sách thiệp, chỉnh sửa, URL chia sẻ, QR, khách mời, tương tác, quyền công khai và gói sử dụng tận dụng API/luồng hiện hữu. Phần chưa có API chỉ có thể điều hướng hoặc trình bày trạng thái chưa hỗ trợ, không giả lập ghi dữ liệu.
- Tài khoản đã đăng nhập mới truy cập được danh sách và chi tiết thiệp.
