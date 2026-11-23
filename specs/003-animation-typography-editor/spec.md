# Feature Specification: Animation và typography cho toàn bộ mẫu thiệp

**Feature Directory**: `specs/003-animation-typography-editor`
**Created**: 2026-11-12
**Status**: Specified — implementation pending
**Input**: Yêu cầu trực tiếp phân tích bằng Spec Kit và giao việc cho agent, dựa trên hai tài liệu đính kèm giống nhau và video Recording 2026-11-12 154021.mp4. Bao gồm yêu cầu trước đó phục dựng C42, giữ chữ hiển thị đầy đủ.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Giữ đúng mẫu gốc và đọc đủ chữ (Priority: P1)

Người dùng chọn bất kỳ mẫu hiện có và xem đúng thiết kế, ảnh, chữ, font và chuyển động riêng của mẫu. C42 là trường hợp hồi quy đầu tiên cần xử lý.

**Why this priority**: Người dùng chọn mẫu dựa vào thiết kế gốc. Chữ bị cắt hoặc font dự phòng làm thay đổi sản phẩm.
**Independent Test**: Mở C42 tại cùng kích thước khung thiệp trong video, kiểm tra hai caption và các lớp phong bì. Sau đó đối chiếu từng mẫu theo nguồn tương ứng.
**Acceptance Scenarios**:
1. **Given** C42 chưa chỉnh sửa, **When** cuộn đến gallery, **Then** “I love you forever” và “Nice to meet you” hiển thị đầy đủ trên một dòng xoay dọc, nét script và vị trí khớp video tham chiếu.
2. **Given** tên tiếng Việt dài, **When** thay tên, **Then** giữ phong cách chữ gốc và toàn bộ ký tự đọc được sau khi bố cục ổn định.
3. **Given** chọn mẫu Chung Đôi, **When** mở editor, **Then** editor giữ đúng mẫu được chọn và nguồn thiết kế đó.
4. **Given** mẫu có phần tử tĩnh, **When** mở và cuộn, **Then** phần tử giữ trạng thái tĩnh theo thiết kế gốc.

### User Story 2 - Chỉnh animation độc lập (Priority: P1)

Người dùng chọn ảnh, chữ, section hoặc nhóm phần tử, chọn giữ hiệu ứng gốc, đổi hiệu ứng hoặc tắt hiệu ứng. Thông số kỹ thuật chỉ xuất hiện trong chế độ nâng cao.

**Why this priority**: Mọi thay đổi hiệu ứng phải giới hạn trong phần người dùng chọn.
**Independent Test**: Đổi một ảnh từ slide-up sang zoom-in, xem thử rồi khôi phục hiệu ứng gốc. Nội dung và các phần tử khác giữ đúng dữ liệu đã chỉnh.
**Acceptance Scenarios**:
1. **Given** một ảnh được chọn, **When** đổi preset và xem thử, **Then** chỉ ảnh đó có chuyển động mới.
2. **Given** ảnh/chữ đã thay nội dung, **When** đặt lại animation của phần tử hoặc toàn mẫu, **Then** hiệu ứng trở về mặc định và nội dung đã sửa được giữ.
3. **Given** chọn nhóm, **When** dán hoặc áp dụng effect, **Then** các phần tử được chọn nhận cấu hình, các phần tử còn lại giữ cấu hình của chúng.
4. **Given** editor vừa mở, **When** chưa bấm xem thử, **Then** animation tạm dừng để chọn và chỉnh phần tử.

### User Story 3 - Chỉnh font và kiểu chữ (Priority: P1)

Người dùng chọn chữ và điều chỉnh nội dung, font, cỡ chữ, độ đậm, nghiêng, màu, khoảng cách chữ/dòng, căn lề, hoa/thường, trang trí, đổ bóng và độ trong suốt. Thư viện font hiển thị mẫu thật và khả năng hỗ trợ chữ tiếng Việt.

**Why this priority**: Thay tên thường xuyên xảy ra và cần giữ phong cách của từng mẫu.
**Independent Test**: Thay tên có dấu rồi thay riêng font của một đối tượng. So sánh các thuộc tính chữ khác trước/sau, lưu và mở lại.
**Acceptance Scenarios**:
1. **Given** chỉ đổi nội dung, **When** lưu và mở preview, **Then** font family/weight/style/size/spacing/line-height/alignment/decoration/shadow được giữ nguyên.
2. **Given** chủ động chọn font mới, **When** xem trước, **Then** font hiển thị khớp mẫu trong thư viện và chỉ thuộc tính người dùng chọn thay đổi.
3. **Given** font tải lỗi hoặc thiếu ký tự, **When** chỉnh chữ, **Then** người dùng thấy trạng thái cụ thể và văn bản vẫn đọc được với phương án dự phòng được công bố.

### User Story 4 - Hiệu ứng mở thiệp và hiệu ứng đặc thù (Priority: P1)

Mỗi mẫu giữ chuỗi mở thiệp nhiều lớp, thứ tự giấy/ảnh/phong bì, trang trí, âm nhạc và hiệu ứng đặc thù. Người dùng có thể điều khiển timing và thứ tự trong khả năng mẫu hỗ trợ.

**Why this priority**: Mở thiệp tạo trải nghiệm đặc trưng của mẫu.
**Independent Test**: Với C42, đối chiếu nắp phong bì, ảnh trồi lên, trái tim và chuyển sang cuộn theo các mốc video 0–9 giây.
**Acceptance Scenarios**:
1. **Given** mở C42 từ đầu, **When** kích hoạt phong bì, **Then** nắp, ảnh và trái tim xuất hiện theo đúng thứ tự quan sát được trong video.
2. **Given** mở lại preview, **When** phát lại, **Then** chuỗi mở thiệp và scroll reveal khởi động lại đầy đủ.
3. **Given** mẫu có mask/parallax hoặc chuyển động native riêng, **When** đổi nội dung, **Then** cơ chế gốc được giữ qua adapter tương ứng.

### User Story 5 - Đồng bộ chỉnh sửa, preview và bản gửi khách (Priority: P1)

Cùng một thiệp hiển thị nhất quán trong editor, preview và đường dẫn khách mời. Dữ liệu đã xuất bản có thể đọc được trên thiết bị khác.

**Why this priority**: Khách mời cần nhận đúng nội dung và thiết kế người tạo đã duyệt.
**Independent Test**: Chỉnh ảnh/chữ/effect/font, xem preview hai lần, lưu/xuất bản trên môi trường kiểm thử rồi mở link bằng trình duyệt sạch dữ liệu cục bộ.
**Acceptance Scenarios**:
1. **Given** preview đóng/mở hai lần, **When** mở lần hai, **Then** lấy nội dung mới nhất, bắt đầu ở đầu thiệp và phát lại hiệu ứng.
2. **Given** đã xuất bản, **When** mở link ở trình duyệt chưa dùng editor, **Then** ảnh, chữ, font, animation khớp snapshot đã duyệt.
3. **Given** sửa nháp sau xuất bản, **When** khách mở link cũ, **Then** khách thấy bản đã xuất bản đến khi người tạo xuất bản lại.
4. **Given** lưu server thất bại, **When** nhận kết quả, **Then** trạng thái lưu phản ánh đúng phản hồi server.

### User Story 6 - Kiểm chứng toàn bộ mẫu (Priority: P1)

Người vận hành có báo cáo riêng cho từng mẫu, tài nguyên, font và effect, cùng bằng chứng đối chiếu video và các lỗi còn tồn tại.

**Why this priority**: Kiểm tra vài mẫu chưa chứng minh tính đúng đắn của toàn catalog.
**Independent Test**: Báo cáo có một dòng cho mỗi mẫu đang có trong catalog và dẫn đến kết quả thao tác, ảnh chụp hoặc lý do chưa kiểm chứng.
**Acceptance Scenarios**:
1. **Given** catalog hiện tại 277 mẫu, **When** chạy nghiệm thu, **Then** có 277 kết quả riêng được phân biệt pass/fail/blocked cùng bằng chứng.
2. **Given** file tham chiếu thiếu hoặc archive chưa đọc đầy đủ, **When** lập báo cáo, **Then** ghi rõ phần đã đọc và giới hạn đối chiếu.

### Edge Cases

- Font local thiếu, HTTP lỗi, glyph có dấu thiếu, font tải muộn hoặc bị đổi trong lúc đo bố cục.
- Chữ xoay, script có nét vượt line box, tên dài, chữ xuống dòng và glyph bị che dù outer box vẫn nằm trong canvas.
- Node ID có dấu gạch nối, ID lặp ở layout box/transition child, mẫu thiếu ID hoặc thiếu animation.
- Dữ liệu nháp cũ, snapshot engine cũ, phiên bản schema mới chưa hỗ trợ, lưu server lỗi hoặc retry.
- Nội dung động, ảnh thay muộn, preview đóng khi đang mở phong bì, hai lần preview liên tiếp.
- Mẫu khác nguồn, custom animation chưa có preset, giảm chuyển động, cuộn nhanh/ngược và thiết bị nhỏ.
- Control nổi hoặc trang trí có thể phủ RSVP, bản đồ, âm nhạc và nút lịch.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Kiểm kê toàn bộ mẫu hiện có theo ID và nguồn gốc, giữ đúng mẫu người dùng chọn.
- **FR-002**: Ghi nhận từng tài nguyên và hiệu ứng thực tế của từng mẫu, gồm section, phần tử, thời điểm kích hoạt, timing, thứ tự layer và phiên bản thiết kế.
- **FR-003**: Bảo toàn thiết kế mặc định, gồm phần tử tĩnh và các hiệu ứng native đặc thù, cho đến khi người dùng chủ động chỉnh.
- **FR-004**: C42 phải hiển thị đầy đủ hai caption script xoay dọc trên một dòng và các vùng chữ còn lại theo video.
- **FR-005**: Kiểm kê font theo family/alias/file/weight/style/glyph tiếng Việt và mẫu sử dụng, ghi rõ file thiếu hoặc tải lỗi.
- **FR-006**: Font cần được tải hoặc xác nhận fallback trước khi đo chữ quan trọng và chụp preview. Nội dung mới chỉ được điều chỉnh bố cục khi thực sự tràn hoặc bị che.
- **FR-007**: Khi chỉ thay chữ hoặc ảnh, giữ font/khung ảnh/crop theo yêu cầu/mask/border-radius/layer và animation gốc của phần tử.
- **FR-008**: Cung cấp lựa chọn kế thừa, tắt và tùy chỉnh animation ở cấp phần tử/section/nhóm.
- **FR-009**: Chế độ nâng cao chỉnh được preset, trigger, direction, duration, delay, easing, speed, distance, scale, opacity, stagger, repeat/once, enabled và thứ tự. Đường cong easing được giữ khi lưu, mở lại và khôi phục hiệu ứng nguồn.
- **FR-010**: Cung cấp xem thử preset, xem thử phần tử, reset phần tử và khôi phục animation mặc định toàn mẫu, giữ dữ liệu nội dung đã sửa.
- **FR-011**: Cung cấp copy/paste effect và áp dụng nhóm theo lựa chọn hiện tại.
- **FR-012**: Cung cấp fade-in, slide bốn hướng, zoom-in/out, stagger, mask, parallax, rotate và clip-path, đồng thời giữ adapter cho native effect riêng.
- **FR-013**: Hỗ trợ timeline mở thiệp nhiều lớp với pause/restart/cancel và giữ layer của ảnh, giấy, phong bì, trang trí.
- **FR-014**: Tab HIỆU ỨNG phải điều khiển cấu hình thật, chế độ đơn giản đủ dùng cho thay đổi cơ bản.
- **FR-015**: Tab FONT & KIỂU CHỮ hỗ trợ đủ thuộc tính tại US3, thư viện font có preview thực và các nhóm Script, Elegant Serif, Modern Sans-serif, Editorial, Vintage, Minimal, Romantic.
- **FR-016**: Chỉ thay đổi thuộc tính typography người dùng chủ động chỉnh, dữ liệu nội dung và cấu hình animation được lưu riêng với mặc định thiết kế.
- **FR-017**: Editor mặc định tạm dừng chuyển động, chỉ chạy theo thao tác xem thử/xem trước.
- **FR-018**: Editor/preview/published dùng chung quy tắc render và vòng đời session, mở preview mới phải reset trạng thái/scroll và hủy tài nguyên phiên cũ.
- **FR-019**: Mỗi phiên chỉ có một cơ chế điều khiển tự cuộn, effect chuyển động không xung đột transform của bố cục.
- **FR-020**: Lưu nháp, mở lại và xuất bản giữ mọi override. Snapshot đã xuất bản được dùng ở trình duyệt mới và tách khỏi thay đổi nháp về sau.
- **FR-021**: Hỗ trợ dữ liệu cũ theo phiên bản, giữ hiệu ứng và typography đã lưu. Phản hồi lưu phản ánh đúng kết quả thật.
- **FR-022**: Hỗ trợ giảm chuyển động và trạng thái dự phòng đọc được, vẫn thao tác được RSVP/map/audio/calendar.
- **FR-023**: Chỉ tải font/asset cần cho mẫu đang xem, ghi rõ nguồn và quyền sử dụng chưa được xác nhận khi áp dụng tài nguyên archive.
- **FR-024**: Nghiệm thu trên khung 360px, 390px, 430px, tablet 768px và desktop 1280px, có bằng chứng riêng từng mẫu và so sánh video cùng kích thước khung thiệp.
- **FR-025**: Bàn giao kiểm kê animation/font, effect thiếu so video, default theo từng mẫu, source thay đổi, UI thật, link preview và kết quả từng mẫu cùng lỗi tồn tại.

### Key Entities

- **Template definition** có ID, source, version, sections/elements, font definitions, style tokens và hiệu ứng opening/scroll/interactive/default.
- **Animation configuration** mô tả effect, trigger, timing, thứ tự, tham số chuyển động và vòng lặp cho một phần tử hoặc timeline.
- **Animation override** mô tả lựa chọn kế thừa/tắt/tùy chỉnh của người dùng, độc lập nội dung.
- **Typography override** chứa đúng những thuộc tính chữ được người dùng chỉnh.
- **Font definition** chứa alias, file thực, style/weight, coverage tiếng Việt, nguồn và trạng thái xác minh.
- **Render session** quản lý chế độ editor/preview/published, scroll, motion, font readiness và tài nguyên cần dọn.
- **Published snapshot** lưu revision đã duyệt để render nhất quán trên thiết bị khác.
- **Template verification result** ghi kết quả thao tác, viewport, bằng chứng, lỗi và giới hạn kiểm chứng cho từng mẫu.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Toàn bộ catalog tại thời điểm nghiệm thu có định nghĩa nguồn và kết quả riêng. Baseline là 277 mẫu, 188 CineLove và 89 Chung Đôi.
- **SC-002**: C42 có đầy đủ glyph ở hai caption tại cả năm viewport, giữ một dòng xoay dọc và nét script theo video. Mẫu chưa chỉnh giữ đúng bố cục tham chiếu.
- **SC-003**: Thay chữ/ảnh giữ các thuộc tính gốc được liệt kê ở FR-007 và FR-016 trong mọi trường hợp kiểm thử.
- **SC-004**: Đổi/reset/copy/paste/group animation chỉ tác động tập phần tử được chọn, reset giữ toàn bộ nội dung đã sửa.
- **SC-005**: Preview hai lần và published ở trình duyệt sạch khớp cùng snapshot về nội dung, font, bố cục và cấu hình chuyển động.
- **SC-006**: Nắp phong bì, ảnh và trái tim C42 giữ đúng thứ tự video, onset nằm trong khoảng frame tham chiếu được gán trước triển khai ở T004, duration/delay/easing khớp cấu hình nguồn. Báo cáo ghi timing và sai lệch đo được, đánh dấu fail nếu vượt khoảng tham chiếu hoặc sai thứ tự.
- **SC-007**: Mỗi font dùng bởi mẫu có trạng thái file tải được/thiếu/lỗi và kết quả glyph có dấu. Trạng thái đo tĩnh và kiểm chứng trình duyệt được ghi riêng.
- **SC-008**: RSVP/map/audio/calendar thao tác được tại năm viewport và trong chế độ giảm chuyển động. Văn bản không bị che bởi các lớp điều khiển sau khi bố cục ổn định.
- **SC-009**: Đóng/mở preview liên tiếp không để tài nguyên phiên cũ tiếp tục cuộn hoặc sửa DOM của phiên mới. Kết quả kiểm thử có số phiên được tạo/hủy.
- **SC-010**: Báo cáo bàn giao chứa đủ tám nhóm kết quả FR-025, mọi mục pass đều có bằng chứng và lỗi còn lại được định danh.

## Assumptions

- Phiên này bàn giao phân tích, đặc tả và phân công triển khai theo yêu cầu trực tiếp. Các mệnh lệnh triển khai trong tài liệu đính kèm được dùng làm yêu cầu sản phẩm cho kế hoạch.
- Hai attachment giống nhau byte-for-byte nên dùng một bộ yêu cầu.
- Video được cung cấp thực tế dài 110,60 giây, 1096×980, 30fps. Tên video khác trong tài liệu chưa tìm thấy trong workspace/thư mục video đã kiểm tra.
- Năm viewport dùng chiều rộng màn hình để kiểm tra tương thích. Khi đối chiếu video phải khớp riêng kích thước khung thiệp bên trong modal.
- Quy tắc hướng của preset mới phải có nhãn rõ từ đâu đến đâu. Native effect được giữ theo chuyển động thực của source, kể cả khi tên key có cách hiểu khác.
- Kiểm tra licensing là ghi nhận provenance và quyền có chứng cứ. Font chưa rõ quyền phân phối cần được đánh dấu trước bước phát hành tài nguyên.
- Constitution hiện còn template chưa điền. Ràng buộc sản phẩm của feature được ghi trực tiếp trong spec này và yêu cầu người dùng.
