# Feature Specification: Trang giới thiệu Lovea

**Feature Branch**: `feat/completed-covers-watermark-lovea-20261203` (nhánh hiện tại; chưa tạo/chuyển nhánh)
**Created**: 2026-12-03
**Status**: Đã triển khai cục bộ; xem verification.md và tasks.md về giới hạn
**Input**: Trang giới thiệu FE khi bấm logo Lovea, có các phần như ảnh người dùng cung cấp; phân tích bằng Spec Kit và Impeccable, đề xuất ảnh/video cụ thể, tạo DESIGN.md. Người dùng đã chọn “Phân tích, đặc tả và DESIGN.md trước”.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Về trang giới thiệu từ logo (Priority: P1)

Người đang xem kho mẫu, bảng giá hoặc thiệp của mình bấm logo Lovea để trở về trang chủ, hiểu sản phẩm và tìm được bước tạo thiệp tiếp theo.

**Why this priority**: Đây là điểm vào được yêu cầu, cần thống nhất thương hiệu và đường dẫn.
**Independent Test**: Từ các trang có thanh điều hướng, bấm hoặc nhấn Enter vào logo; kiểm tra trang đích và vùng đầu trang.
**Acceptance Scenarios**:

1. **Given** một trang có thanh điều hướng thương hiệu, **When** kích hoạt logo Lovea, **Then** đến trang chủ `/`, đóng menu di động và thấy phần đầu trang giới thiệu.
2. **Given** đang ở cuối trang chủ, **When** kích hoạt logo lần nữa, **Then** trở về đầu trang; chế độ giảm chuyển động dùng cuộn tức thời.
3. **Given** trang giới thiệu mở trực tiếp hoặc được tải lại, **When** tải hoàn tất, **Then** logo, tiêu đề, nội dung công khai và thông tin chia sẻ đều dùng Lovea.

### User Story 2 - Hiểu sản phẩm và khám phá thiệp thật (Priority: P1)

Cặp đôi thấy lợi ích, mẫu thiệp và cách tự thiết kế; có thể mở mẫu đang hoạt động thay vì xem một ảnh quảng cáo không tương tác.

**Why this priority**: Chuyển cảm hứng trong ảnh tham chiếu thành bước trải nghiệm thật.
**Independent Test**: Từ hero mở mẫu CL122, trở lại và chọn một mẫu khác trong bộ sưu tập.
**Acceptance Scenarios**:

1. **Given** vùng hero, **When** chọn “Tạo thiệp miễn phí”, **Then** đi đến kho mẫu hiện có, giữ nguyên quy tắc chọn mẫu và tạo bản nháp.
2. **Given** vùng hero, **When** chọn “Xem thiệp mẫu”, **Then** mở đúng thiệp CL122 đã gắn với hình minh họa; thiệp mở theo thao tác người xem.
3. **Given** bộ sưu tập, **When** chọn mẫu, **Then** ảnh, mã, tên và preview đều thuộc cùng một mẫu có trong kho; không thay tên/ngày trong nội dung thiệp để khớp ảnh quảng cáo.
4. **Given** màn hình hẹp, **When** kéo danh sách hoặc dùng các nút điều hướng, **Then** xem được mọi mẫu mà không tràn ngang toàn trang.

### User Story 3 - Xem minh chứng bằng ảnh và video (Priority: P2)

Khách hiểu hiệu ứng mở và trình chỉnh sửa thông qua tài nguyên thể hiện đúng chức năng, có thể chủ động xem hoặc bỏ qua.

**Why this priority**: Tránh video/ảnh trang trí hứa sai sản phẩm và giảm tải ban đầu.
**Independent Test**: Kích hoạt video có nguồn, đóng bằng Escape, rồi mô phỏng tài nguyên lỗi.
**Acceptance Scenarios**:

1. **Given** video đã hoàn thiện và được cho phép sử dụng, **When** kích hoạt nút phát, **Then** mới tải/phát video; có điều khiển, đóng được và trả focus về nút phát.
2. **Given** video chưa được sản xuất hoặc nguồn lỗi, **When** trang hiển thị, **Then** dùng ảnh tĩnh cùng liên kết “Xem thiệp mẫu” hoặc “Thử trình chỉnh sửa”; không có nút phát giả.
3. **Given** chế độ giảm chuyển động, **When** duyệt trang, **Then** không có tự chạy băng chuyền, phóng to/di chuyển ảnh hoặc video nền tự phát.
4. **Given** mockup thiết bị, **When** đối chiếu với preview, **Then** phần màn hình là ảnh chụp sản phẩm thật, không phải giao diện hoặc chữ do AI vẽ.

### User Story 4 - Tìm giá và câu trả lời đáng tin (Priority: P2)

Khách so sánh gói, đọc hướng dẫn và giải đáp mà không gặp thông tin kinh doanh bịa hoặc đường dẫn chết.

**Why this priority**: Đảm bảo bố cục tham chiếu không kéo theo những cam kết chưa có căn cứ.
**Independent Test**: Đối chiếu số mẫu, ba giá gói, các bài viết và trạng thái bằng chứng đánh giá.
**Acceptance Scenarios**:

1. **Given** số mẫu thay đổi, **When** trang được cập nhật dữ liệu, **Then** số mẫu cưới công khai khớp kho; hiện tại là 157, không chép “200+” từ ảnh.
2. **Given** bảng giá hiện tại, **When** so sánh, **Then** hiển thị Free 0đ, Basic 199.000đ, Premium 299.000đ từ cùng nguồn với trang bảng giá.
3. **Given** chưa có số liệu/đánh giá được xác minh, **When** trang hiển thị, **Then** không xuất bản “50.000+ thiệp đã tạo”, “4,9/5”, lời chứng thực có tên giả hoặc cam kết phản hồi dưới 1 phút.
4. **Given** một bài cẩm nang được giới thiệu, **When** bấm, **Then** đi đến bài có thật hoặc mục cẩm nang phù hợp; không dựng trang bài viết rỗng.

### Edge Cases

- Ảnh/font/video chậm hoặc lỗi: giữ chỗ và nội dung đọc được; ảnh nền trang trí có thể bỏ, CTA không biến mất.
- Không có mẫu nổi bật: bỏ vùng bộ sưu tập rỗng, giữ liên kết kho mẫu; không lấy mẫu đã xóa.
- Người đã có bản nháp: chọn mẫu vẫn dùng luồng hiện có, không xóa hay ghi đè thiệp khách.
- Bấm logo trên cùng route: hành vi về đầu trang vẫn xảy ra; nút Back không bị thêm hàng loạt lịch sử chỉ do cuộn.
- Ảnh bìa dọc trong thẻ ngang: đặt toàn bộ bìa trong nền kem vừa khung, không cắt tên/ngày/gương mặt để lấp đầy thẻ.
- 320px, 390px, 768px, 1024px, 1440px; zoom 200%; menu, FAQ và trình phát dùng được bằng bàn phím.
- Video thoại cần phụ đề và bản nội dung tương đương; không phát nhiều video cùng lúc.
- Chưa có tài khoản/đăng nhập thực: dùng nhãn “Thiệp của tôi” cho đích hiện tại; không mô tả việc mở danh sách thiệp là đăng nhập thành công.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Logo Lovea MUST dẫn về `/`, đưa người xem về đầu trang và đóng menu di động khi kích hoạt.
- **FR-002**: Thương hiệu công khai trên header, hero, footer và thông tin trang giới thiệu MUST là Lovea; không đổi mã nguồn kho mẫu, mã CL hoặc dữ liệu thiệp bên trong.
- **FR-003**: Trang MUST có 13 vùng chức năng theo bảng bố cục ở `research.md`; đánh giá/cẩm nang/FAQ chia ba cột ở desktop và xếp dọc ở mobile.
- **FR-004**: Hero MUST có tiêu đề đọc được, CTA tạo thiệp đến kho mẫu và thao tác mở mẫu thật khớp hình minh họa.
- **FR-005**: Bộ sưu tập MUST dùng ít nhất bốn mẫu còn hoạt động khi có đủ dữ liệu, cùng mã/tên/ảnh/preview từ nguồn kho mẫu.
- **FR-006**: Ảnh thiết bị/editor MUST là ảnh sản phẩm thật; ảnh có watermark, chữ cũ lộ, méo/cắt mặt hoặc chưa rõ trạng thái nguồn MUST không được chọn cho tài nguyên quảng bá mới.
- **FR-007**: Video MUST chỉ phát khi khách kích hoạt; có poster, điều khiển, trạng thái lỗi, đóng bằng Escape và trả focus; nguồn chưa có MUST dùng phương án ảnh + preview thật.
- **FR-008**: Tính năng, quy trình bốn bước và trình chỉnh sửa MUST được mô tả theo chức năng đã xác nhận trong sản phẩm; không quảng cáo khả năng chỉ thấy trong ảnh tham chiếu.
- **FR-009**: Số mẫu MUST được tính từ kho mẫu cưới đang công khai; thống kê khách hàng/đánh giá MUST có nguồn và trạng thái xác minh trước khi hiển thị số.
- **FR-010**: Ba thẻ bảng giá MUST đồng bộ nguồn giá hiện tại và dẫn đến trang bảng giá; không tạo gói đối tác chưa có cấu hình.
- **FR-011**: Vùng phản hồi khách hàng MUST chỉ dùng bằng chứng được phép công khai; khi chưa có, giữ vị trí bố cục bằng “Trải nghiệm thiệp mẫu”, không gán đó là nhận xét khách hàng.
- **FR-012**: Cẩm nang và FAQ MUST dùng nội dung/đường dẫn thật; FAQ có trạng thái đóng/mở và điều khiển bàn phím.
- **FR-013**: Mọi vùng MUST thích ứng từ 320px đến desktop, không tràn ngang toàn trang; thao tác tương tác tối thiểu 44×44px.
- **FR-014**: Chữ giao diện MUST đạt tương phản 4,5:1, chữ lớn 3:1; focus rõ, thứ tự đọc hợp lý và giảm chuyển động được tôn trọng.
- **FR-015**: Nội dung/CTA MUST hiện trước tài nguyên nặng; ảnh/video giữ chỗ, tài nguyên ngoài màn hình tải trễ, không tải byte video trước thao tác phát.
- **FR-016**: Triển khai về sau MUST giữ nguyên luồng kho mẫu, preview, tạo bản nháp, editor, thiệp đã xuất bản và frontend-admin.
- **FR-017**: Hệ thống thiết kế MUST được ghi riêng trong `THIEP_CUOI_ONL/frontend/DESIGN.md`, phân biệt hiện trạng và định hướng đề xuất, không ghi đè DESIGN.md quản trị ở gốc.

### Key Entities *(include if feature involves data)*

- **FeaturedTemplate**: mẫu cưới đang hoạt động; mã, tên, ảnh, slug, đích preview và thao tác chọn mẫu.
- **MarketingMedia**: tài nguyên quảng bá; loại, vị trí, trạng thái hiện có/cần sản xuất, nguồn, poster, crop và đích tương tác.
- **TrustEvidence**: dữ kiện có nguồn, đơn vị tính, thời điểm xác minh và quyền công khai; vắng dữ liệu thì không hiển thị số.
- **PricingSummary**: tham chiếu các gói giá hiện tại; không có giá riêng độc lập trên trang giới thiệu.
- **GuideSummary / FAQ**: nội dung hướng dẫn có đích và câu hỏi có trạng thái đóng/mở.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% logo và CTA trong các tình huống nghiệm thu đi đúng đích; không có nút phát hoặc liên kết giả.
- **SC-002**: Đủ 13 vùng chức năng; người xem nhận ra tên Lovea, loại sản phẩm và bước tạo thiệp trong màn hình đầu tại 390×844 và 1440×1000.
- **SC-003**: 100% mẫu nổi bật và giá gói khớp nguồn; không có thống kê/nhận xét chưa xác minh được xuất bản như sự thật.
- **SC-004**: Không tràn ngang ở năm kích thước nghiệm thu; chữ vẫn đọc được ở zoom 200%, không có lỗi dấu tiếng Việt trong tiêu đề mẫu.
- **SC-005**: Mở/đóng menu, FAQ, preview và video hoàn thành được bằng bàn phím; không kẹt focus.
- **SC-006**: Tải ban đầu không có video tự phát hoặc byte video tải trước thao tác, không dịch chuyển bố cục vì thiếu kích thước ảnh; mục tiêu LCP ≤2,5s và CLS ≤0,1 trong bài đo mobile đã ghi điều kiện.
- **SC-007**: Không có thay đổi dữ liệu thiệp/cấu hình gói hoặc lỗi hồi quy ở các luồng ngoài trang giới thiệu sau triển khai.

## Assumptions

- Phạm vi đợt này là phân tích, đặc tả, lựa chọn tài nguyên và DESIGN.md; chưa sửa giao diện hoặc triển khai hosting.
- Ảnh tham chiếu khóa bố cục, cảm giác nền kem, đỏ rượu vang, chữ serif và thiết bị minh họa; không khóa các con số, giá hoặc tên khách mẫu trong ảnh.
- Đây là trang chủ giới thiệu sản phẩm `/`, không phải tạo thêm trang kể lịch sử công ty. Mục “Về chúng tôi” dùng anchor trong trang nếu chưa có route riêng.
- Lovea là tên công khai được người dùng yêu cầu; tên nội bộ, URL di sản và dữ liệu CineLove tiếp tục phục vụ kho mẫu.
- Các nguồn ảnh có trong repo chưa tự động là hồ sơ quyền dùng cho quảng bá mới; `media-plan.md` tách trạng thái kỹ thuật và quyền sử dụng.
- Logo vector Lovea chuẩn, video mang thương hiệu Lovea, ảnh editor mới và bằng chứng kinh doanh là tài nguyên đầu vào cho lần triển khai; có fallback xác định nên không cần tự bịa để viết đặc tả.
