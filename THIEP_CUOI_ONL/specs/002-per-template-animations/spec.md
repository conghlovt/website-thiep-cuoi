# Feature Specification: Xây Dựng Hệ Thống Animation Riêng Cho Từng Mẫu Thiệp Cưới

**Feature Branch**: `002-per-template-animations`

**Created**: 2026-11-11

**Status**: Active

**Input**: User description: "XÂY DỰNG HỆ THỐNG ANIMATION RIÊNG CHO TỪNG MẪU THIỆP CƯỚI. Không áp dụng cùng một animation cho tất cả các mẫu. Khôi phục và giữ nguyên hiệu ứng thực tế từ HTML, CSS, JS của từng mẫu (C38, C61, C81, C100...). Tách biệt dữ liệu nội dung và cấu hình animation để khi thay ảnh, sửa chữ, đổi ngày cưới animation không bị mất. Đồng bộ 3 chế độ: Demo, Preview, Published."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Khôi Phục Đúng Bản Sắc Animation Riêng Của Từng Mẫu Thiệp (Priority: P1) 🎯 MVP

Khách mời và người xem khi mở bất kỳ mẫu thiệp nào (ví dụ C38, C61, C81, C100, v.v.) sẽ quan sát được đúng chuỗi chuyển động nguyên bản mà nhà thiết kế CineLove đã tạo cho mẫu đó:
- **Mẫu C38**: Chuỗi hiệu ứng phối hợp `slide-up` (thời lượng 1.3s), `slide-left` (1.3s), `slide-right` (1.3s) so le nhịp nhàng theo từng section gia đình, sự kiện tiệc cưới.
- **Mẫu C61**: Chuỗi hiệu ứng kết hợp `fade-in` (1.6s), `scale-in` (1.6s), `scale-out` (1.6s) và `slide-left` (1.6s).
- **Mẫu C81**: Chuỗi hiệu ứng `scale-in` và `fade-in` trang trọng.
- **Mẫu C100**: Chuỗi hiệu ứng `fade-in` nhẹ nhàng tinh tế.

**Why this priority**: Tránh tình trạng gán đồng loạt một hiệu ứng duy nhất cho mọi mẫu; đảm bảo mỗi mẫu giữ trọn vẹn bản sắc thiết kế độc bản.

**Independent Test**: Mở lần lượt từng mẫu thiệp C38, C61, C81, C100: các phần tử xuất hiện đúng hướng, đúng thời gian duration, đúng độ trễ delay và hàm gia tốc easing theo file mẫu gốc.

**Acceptance Scenarios**:
1. **Given** Người xem truy cập mẫu C38 (`/preview/thiep-cuoi-38` hoặc `/template/thiep-cuoi-38/preview`), **When** cuộn trang, **Then** các khối trượt từ trái và phải xuất hiện với thời lượng 1.3s, delay 0.2s, easing `ease-out`.
2. **Given** Người xem truy cập mẫu C61 (`/preview/thiep-cuoi-61`), **When** cuộn trang, **Then** ảnh cưới nở nhẹ với `scale-in` 1.6s và các dòng chữ mờ dần hiện rõ với `fade-in` 1.6s.

---

### User Story 2 - Bảo Toàn Animation Khi Người Dùng Chỉnh Sửa Trong Editor (Priority: P1)

Khi cô dâu chú rể dùng trình chỉnh sửa thiệp cưới (Editor) để thay đổi ảnh cưới, thay đổi họ tên, địa chỉ, đổi ngày cưới, ngày ăn hỏi:
- Hệ thống chỉ cập nhật nội dung văn bản và URL hình ảnh.
- Thuộc tính chuyển động gắn liền với Node ID (`data-node-id` / `data-element-id`) không bị xóa bỏ, không bị reset, và không bị sai lệch thời gian kích hoạt.

**Why this priority**: Người dùng thường xuyên đổi ảnh và chữ; nếu việc chỉnh sửa làm mất animation thì giá trị thẩm mỹ của thiệp cưới bị phá hủy.

**Independent Test**: Trong editor, thay ảnh đại diện của chú rể bằng ảnh mới và sửa họ tên: mở xem lại, ảnh mới và tên mới vẫn chuyển động trơn tru đúng cấu hình ban đầu.

**Acceptance Scenarios**:
1. **Given** Người dùng đang chỉnh sửa thiệp trong editor, **When** họ tải ảnh cưới mới lên thay thế cho ảnh mẫu, **Then** ảnh mới kế thừa nguyên vẹn hiệu ứng `scale-in` hoặc `slide-up` của khung ảnh đó.
2. **Given** Người dùng thay đổi ngày cưới trong widget đếm ngược hoặc lịch, **When** lưu và xem trước, **Then** cụm lịch tiệc cưới vẫn chạy hiệu ứng xuất hiện đúng mẫu gốc.

---

### User Story 3 - Đồng Bộ Tuyệt Đối Giữa 3 Chế Độ (Demo, Preview, Published) (Priority: P1)

Hệ thống đảm bảo 100% tính nhất quán về chuyển động giữa:
1. Bản Demo mẫu gốc trong danh mục (`/mau-thiep`, `/preview/:slug`).
2. Bản Preview xem trước trong Editor (`/editor-template/:id` chế độ xem trước).
3. Bản Thiệp cưới đã xuất bản gửi cho khách mời (`/thiep/:slug`).

**Why this priority**: Khách hàng chọn mẫu vì nhìn thấy bản demo đẹp mắt; nếu bản xuất bản thực tế không giống bản demo thì họ sẽ thất vọng và khiếu nại.

**Independent Test**: Mở cùng một mẫu ở cả 3 đường dẫn: thời gian xuất hiện, hướng bay và hiệu ứng thị giác khớp nhau 100%.

**Acceptance Scenarios**:
1. **Given** Một mẫu thiệp có hiệu ứng slide-left ở phần thông tin nhà trai, **When** xem ở chế độ Demo, chế độ Preview của Editor và đường link chia sẻ chính thức, **Then** cả 3 chế độ đều hiển thị cùng một chuyển động slide-left với cùng duration và easing.

---

### User Story 4 - Hỗ Trợ Đầy Đủ Hiệu Ứng Nâng Cao & Chuyển Động Liên Tục (Priority: P2)

Hệ thống nhận diện và kích hoạt đúng các hiệu ứng nâng cao không phụ thuộc hoàn toàn vào scroll reveal:
- Hiệu ứng đĩa nhạc xoay tròn liên tục (`mrotate`).
- Hiệu ứng trái tim bay, nhịp tim (`heartFloat`, `heartScale`).
- Hiệu ứng bồng bềnh, nghiêng nhẹ (`float`, `sideSway`).
- Tự động cuộn danh sách lời chúc (`blessingRise`).

**Why this priority**: Tạo cảm xúc lãng mạn, sinh động cho ngày cưới ngoài các hiệu ứng cuộn trang thông thường.

**Independent Test**: Bật bài hát cưới trong thiệp: đĩa nhạc xoay tròn nhịp nhàng; các icon trái tim trang trí bay lơ lửng tự nhiên mà không gây giật lag.

---

## Edge Cases

- **Phần tử không có data-transition-key**: Áp dụng fallback thông minh an toàn theo vị trí (trái bay trái, phải bay phải, ảnh zoom nở) hoặc hiển thị tĩnh với `opacity: 1` mà không làm vỡ giao diện.
- **Thiết bị bật chế độ giảm chuyển động (`prefers-reduced-motion: reduce`)**: Tự động chuyển duration về 0s hoặc chuyển sang `fade-in` nhẹ nhàng để bảo vệ thị giác và sức khỏe người dùng.
- **Cuộn trang cực nhanh (fast scroll) hoặc cuộn ngược lên trên**: Sử dụng cơ chế cờ `once: true/false` hợp lý để các phần tử đã trồi lên giữ nguyên trạng thái hiển thị rõ ràng, không bị chớp giật (flicker).
- **Mạng chậm, ảnh tải muộn**: Observer tiếp tục giám sát kích hoạt hoặc fallback hẹn giờ 3.5s đảm bảo không bao giờ để chữ hoặc ảnh bị kẹt ở `opacity: 0`.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống TUYỆT ĐỐI KHÔNG áp dụng một bộ animation tĩnh cố định cho tất cả các mẫu thiệp. Mỗi template ID phải sở hữu một cấu hình animation riêng được trích xuất từ dữ liệu thực tế của mẫu đó.
- **FR-002**: Hệ thống cung cấp `TemplateAnimationRegistry` lưu trữ và truy xuất cấu hình animation của từng mẫu thiệp theo cấu trúc chuẩn:
  `{ targetId, type, duration, delay, easing, once }`.
- **FR-003**: Hệ thống tự động phân tích và parse cấu trúc chuỗi CineLove gốc `{nodeId}-{type}-{duration}-{delay}-{easing}-{once}` thành cấu hình animation có thể thực thi.
- **FR-004**: Bộ điều khiển chuyển động (`SharedAnimationEngine`) quản lý vòng đời animation, IntersectionObserver chung, Web Animation API hoặc CSS transition, tự động dọn dẹp (cleanup) khi unmount.
- **FR-005**: Mọi chuyển động phải liên kết với phần tử thông qua `data-node-id` hoặc `data-element-id` ổn định, độc lập hoàn toàn với chuỗi nội dung văn bản hay đường dẫn ảnh.
- **FR-006**: Khi dữ liệu văn bản hoặc ảnh cưới được thay đổi trong Editor, kiến trúc DOM Bridge và Template Dom Sync phải giữ nguyên thuộc tính animation và Node ID của phần tử.
- **FR-007**: Hệ thống render tại Demo (`TemplateFeedPreviewPage`), Preview (`InvitationDemoModal`, `CineLoveEditorPage`) và Published (`InvitationViewPage`) phải dùng chung một Engine và chung bộ cấu hình registry.
- **FR-008**: Hỗ trợ đầy đủ các hiệu ứng liên tục (đĩa than xoay tròn `mrotate`, trái tim bay `heartFloat`, bồng bềnh `float`) bằng CSS keyframes độc lập.
- **FR-009**: Hỗ trợ chuẩn Accessibility `prefers-reduced-motion` và dự phòng không lỗi khi JavaScript bị gián đoạn.

### Key Entities

- **`TemplateAnimationConfig`**: Cấu hình animation toàn diện cho một mẫu thiệp cưới (`templateId`, `version`, `elements: AnimationElementConfig[]`, `continuousKeyframes: string[]`).
- **`AnimationElementConfig`**: Cấu hình chi tiết cho một phần tử (`id`, `targetNodeId`, `type`, `duration`, `delay`, `easing`, `once`, `initialTransform`, `initialOpacity`).
- **`SharedAnimationEngine`**: Lớp xử lý trung tâm chịu trách nhiệm lắng nghe cuộn, kích hoạt chuyển động, quản lý bộ nhớ và đồng bộ giữa 3 chế độ xem.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% mẫu thiệp CineLove (toàn bộ 188 mẫu) sở hữu cấu hình animation riêng được trích xuất từ mã nguồn gốc, 0 mẫu bị gán cứng animation chung.
- **SC-002**: Các mẫu mục tiêu (C38, C61, C81, C100) tái hiện chính xác 100% các loại chuyển động gốc (`slide-up`, `slide-left`, `slide-right`, `fade-in`, `scale-in`, `scale-out`) với đúng thời lượng và độ trễ.
- **SC-003**: Khi người dùng chỉnh sửa văn bản và đổi ảnh cưới trong Editor, 100% các phần tử vẫn giữ nguyên vẹn animation sau khi lưu hoặc chuyển sang xem trước.
- **SC-004**: 0 lỗi JavaScript console và 0 hiện tượng chồng chéo hoặc chớp giật (flicker) khi cuộn trang nhanh trên thiết bị di động (375px, 390px, 414px) và máy tính để bàn.
- **SC-005**: Độ trễ khởi tạo animation của mỗi trang nhỏ hơn 50ms, không gây giảm khung hình (duy trì 60fps khi cuộn).

---

## Assumptions

- Toàn bộ 188 mẫu CineLove trong thư mục `THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/` đã chứa sẵn các thuộc tính `data-transition-key` và `data-node-id` nguyên bản.
- Trình chỉnh sửa Editor hoạt động trên nền tảng React/Vite hiện tại và giao tiếp với iframe template thông qua DOM bridge hoặc postMessage.
- Thiết bị của người xem hỗ trợ CSS transforms và IntersectionObserver (với fallback cho trình duyệt cũ).
