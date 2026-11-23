# Feature Specification: Khôi Phục Template Và Sửa Lỗi Hồi Quy Sau Khi Chỉnh CSS

**Feature Directory**: `specs/001-restore-templates-fix-regression`

**Created**: 2026-11-11

**Status**: Active

**Input**: User description: "KHẨN CẤP: KHÔI PHỤC TEMPLATE VÀ SỬA LỖI HỒI QUY SAU KHI CHỈNH CSS. Một số nội dung text biến mất, animation cũ không còn hoạt động, xuất hiện scroll lồng nhau, layout bị lệch ngoài ý muốn."

## Clarifications

### Session 2026-11-11

- Q: Bạn muốn xử lý ẩn thanh cuộn (scrollbar) theo phương án nào để giao diện hoàn toàn không thấy thanh cuộn nhưng người xem vẫn vuốt cảm ứng và lăn chuột mượt mà? → A: Option A (Ẩn hoàn toàn thanh cuộn bằng CSS `scrollbar-width: none` và `::-webkit-scrollbar { display: none }` trên cả desktop và mobile, giữ trọn vẹn thao tác vuốt cuộn và con lăn chuột).
- Q: Bạn muốn hệ thống xử lý khoảng trắng thừa ở cuối thiệp (cuối trang) theo cơ chế nào để kết thúc thiệp vừa vặn và thẩm mỹ nhất? → A: Option A (Tự động đo vị trí phần tử nội dung cuối cùng trong thiệp và điều chỉnh chiều cao canvas vừa khít nội dung thực tế, cộng 50px đệm chân trang).
- Q: Bạn muốn định nghĩa mốc kích hoạt "cuộn đến 1/3 mới hiện ra" theo quy chuẩn nào để người xem quan sát trọn vẹn hiệu ứng nhất? → A: Option A (Kích hoạt khi phần tử tiến vào phạm vi 1/3 chiều cao màn hình từ dưới lên với `rootMargin: '0px 0px -30% 0px'` và `threshold: 0.15`).
- Q: Bạn muốn hệ thống áp dụng bộ hiệu ứng xuất hiện đa dạng (từ 2 bên, phóng to, trượt lên) theo quy tắc phối hợp nào cho các thành phần trong thiệp? → A: Nền tảng Option B (Kế thừa nguyên bản 100% transition-key từ file mẫu), kết hợp Option A có điều kiện (khi phần tử chưa có transition-key cụ thể, tự động phân phối theo vị trí: bên trái trượt từ trái, bên phải trượt từ phải, ảnh cưới zoom nở nhẹ từ 92% lên 100%, tiêu đề trượt êm từ dưới lên).

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Khôi Phục Hiển Thị Nội Dung & Animation Mở Thiệp / Cuộn Trang (Priority: P1)

Khách mời và người dùng truy cập trang demo/preview mẫu thiệp cưới (`/mau-thiep` hoặc trực tiếp thiệp cưới) có thể nhìn thấy 100% nội dung chữ và hình ảnh, chạm mở phong bì mượt mà, cuộn trang kích hoạt hiệu ứng xuất hiện tự nhiên mà không bị biến mất nội dung.

**Why this priority**: Đây là giá trị cốt lõi sống còn của website thiệp cưới online; mất chữ và mất animation khiến thiệp không thể sử dụng được.

**Independent Test**: Mở bất kỳ mẫu thiệp nào trên trình duyệt, chạm mở thiệp và cuộn từ đầu đến cuối: toàn bộ text xuất hiện đầy đủ, không có chữ bị ẩn `display: none` hay `opacity: 0`, animation chạy mượt mà.

**Acceptance Scenarios**:
1. **Given** Người dùng mở một mẫu thiệp bất kỳ trên mobile (375px/390px) hoặc desktop, **When** trang tải xong và người dùng tương tác mở thiệp, **Then** toàn bộ hình ảnh và văn bản xuất hiện rõ ràng, animation mở thiệp thực thi trơn tru.
2. **Given** Người dùng cuộn trang xuống, **When** các phần tử tiến vào viewport, **Then** hiệu ứng scroll reveal kích hoạt tự nhiên, các phần tử đạt `opacity: 1` và `visibility: visible`.

---

### User Story 2 - Loại Bỏ Triệt Để Hiện Tượng Scroll Lồng Nhau & Tràn Viewport (Priority: P1)

Người dùng cuộn thiệp một cách liền mạch với duy nhất 1 thanh cuộn mượt mà (single scroll container), không bị kẹt cuộn, không xuất hiện thanh cuộn kép giữa stage và iframe/card container.

**Why this priority**: Cuộn lồng nhau làm hỏng trải nghiệm người dùng trên thiết bị di động và ngăn chặn sự kiện scroll kích hoạt animation.

**Independent Test**: Thao tác cuộn trên mobile viewport (375px, 390px, 414px) và kiểm tra danh sách thanh cuộn; chỉ có 1 thanh cuộn duy nhất hoạt động trơn tru.

**Acceptance Scenarios**:
1. **Given** Thiệp hiển thị trong `feedLayout` hoặc trang xem độc lập, **When** người dùng vuốt màn hình, **Then** khung thiệp cuộn trơn tru, không có hiện tượng cuộn giật hoặc cuộn 2 lớp.

---

### User Story 3 - Xử Lý Lỗi Text Chồng Lấn Bằng Giải Pháp An Toàn (Non-Destructive) (Priority: P2)

Tên cô dâu, chú rể và ký tự `&` cùng thông tin hai bên gia đình được hiển thị ngay ngắn, tự thích ứng với tên dài mà không làm thay đổi tọa độ, kiểu dáng hoặc thiết kế nguyên bản của các template khác.

**Why this priority**: Đảm bảo tính thẩm mỹ của thiệp cưới mà không gây lỗi hồi quy cho 277 mẫu thiệp khác nhau.

**Independent Test**: Thử nghiệm với các bộ dữ liệu tên ngắn, tên dài tiếng Việt có dấu; bố cục không chồng chéo và giữ nguyên font chữ, phong cách ban đầu.

**Acceptance Scenarios**:
1. **Given** Template có tên cô dâu & chú rể hiển thị, **When** họ tên dài hoặc ngắn, **Then** ký hiệu `&` và hai tên không đè lên nhau, khoảng cách dòng hài hòa.
2. **Given** Các template có thiết kế typography đặc thù, **When** render, **Then** không bị ép dùng kiểu font-size hay line-height cứng nhắc làm vỡ thiết kế gốc.

---

## Edge Cases

- **Template không có inline style top/left**: Không được gán nhầm là trùng tọa độ (`0_0_`) và không được ẩn `display: none`.
- **Tên cô dâu chú rể xếp theo các layout khác nhau** (hàng ngang, xếp tầng, căn giữa, lệch chéo): Thuật toán phải nhận diện bố cục gốc trước khi căn chỉnh, không ép tọa độ tuyệt đối cố định (như 18px / 277px).
- **Màn hình siêu nhỏ (320px - 360px)**: Scale container đồng bộ, không co kéo từng phần tử độc lập làm méo chữ.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống TUYỆT ĐỐI KHÔNG tự ý gán `display: none` cho các text box trừ khi xác minh chính xác 100% đó là node DOM nhân bản lỗi do duplicate ID cùng nội dung và cùng tọa độ tuyệt đối đã render.
- **FR-002**: Không được chèn các thuộc tính CSS global phá hủy bố cục gốc (như ép `height: 100vh !important`, `line-height: 1.35 !important` trên toàn bộ phần tử con).
- **FR-003**: Animation mở thiệp và cuộn trang (scroll reveal) phải được bảo toàn nguyên trạng, các phần tử mang class reveal phải tự động chuyển sang trạng thái `.is-revealed` khi cuộn hoặc fallback an toàn sau khi tải trang.
- **FR-004**: Trục cuộn phải thống nhất thành 1 container duy nhất; ẩn hoàn toàn thanh cuộn (scrollbar) hiển thị trên mọi viewport bằng CSS `scrollbar-width: none` và `::-webkit-scrollbar { display: none }` mà không làm ảnh hưởng tới khả năng cuộn cảm ứng hay con lăn chuột.
- **FR-005**: Khôi phục nguyên vẹn các file template gốc từ file ZIP nếu phát hiện file HTML tĩnh bị can thiệp sai lệch.
- **FR-006**: Hệ thống tự động tính toán tọa độ đáy của phần tử nội dung cuối cùng trong mỗi thiệp và chuẩn hóa chiều cao khung chứa (`#root-page-container` và các wrapper), loại bỏ triệt để khoảng trắng thừa phía dưới cùng của thiệp (+ 50px đệm chân trang).
- **FR-007**: Hệ thống hiệu ứng Scroll Reveal chỉ kích hoạt chuyển động xuất hiện khi phần tử cuộn vào sâu ít nhất 1/3 chiều cao màn hình (viewport offset ~30-33%), giúp người xem quan sát trọn vẹn toàn bộ animation.
- **FR-008**: Hệ thống animation ưu tiên kế thừa 100% định nghĩa chuyển động nguyên bản từ `data-transition-key` của từng template (slide-left, slide-right, slide-up, zoom-in, fade-in); đối với các khối chưa có transition-key định sẵn, tự động áp dụng hiệu ứng thông minh theo vị trí (bên trái bay từ trái `translateX(-40px)`, bên phải bay từ phải `translateX(40px)`, ảnh cưới zoom-in từ 92% lên 100%, tiêu đề trượt từ dưới lên `translateY(30px)`).

---

## Success Criteria *(mandatory)*

- **SC-001**: 100% nội dung văn bản và hình ảnh hiển thị đầy đủ trên tất cả các template được kiểm tra.
- **SC-002**: Animation mở phong bì và hiệu ứng cuộn trang hoạt động ổn định trên cả mobile và desktop.
- **SC-003**: 0 lỗi JavaScript trong browser console khi tải và cuộn thiệp.
- **SC-004**: Không có hiện tượng thanh cuộn kép/lồng nhau ngoài ý muốn.
- **SC-005**: Kiểm thử trực tiếp trên trình duyệt ở các viewport: 375px, 390px, 414px, 768px và Desktop xác nhận đạt yêu cầu.
