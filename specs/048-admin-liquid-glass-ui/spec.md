# Feature Specification: Cổng Quản Trị Admin Phong Cách Liquid Glass (Frontend Only)

**Feature Branch**: `048-admin-liquid-glass-ui`  
**Created**: 2026-12-02  
**Status**: Approved for Implementation  
**Input**: User description: "sử dụng impeccable và speckit giúp tôi làm các màn hình của admin theo phong cách liquid glass theo sidemap 8 mục chính (19 trang con), tạo folder fe admin mới, chưa cần làm backend"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tổng quan vận hành & Xử lý việc tồn đọng (Priority: P1)

Chủ sở hữu nền tảng mở `/admin` đầu ngày làm việc để nắm nhanh toàn bộ việc cần xử lý ngay (đơn hàng VietQR chờ đối soát, thiệp khách gặp lỗi xuất bản, yêu cầu hoàn tiền), xem nhịp doanh thu trong tháng và xử lý trực tiếp hoặc điều hướng đến màn hình chi tiết chỉ với một cú nhấp chuột.

**Why this priority**: Đây là màn hình đích mặc định của toàn bộ hệ thống quản trị; mọi tác vụ vận hành hằng ngày bắt đầu từ hàng đợi ưu tiên và chỉ số doanh thu tại đây.

**Independent Test**: Mở `/admin`, kiểm tra danh sách việc cần xử lý hiển thị đúng các đơn `PENDING` và thiệp `PUBLISH_ERROR`, bấm xác nhận thanh toán trực tiếp hoặc mở chi tiết thiệp/đơn và thấy số lượng việc cần xử lý cùng doanh thu tháng cập nhật ngay lập tức.

**Acceptance Scenarios**:

1. **Given** hệ thống có đơn hàng chờ thanh toán và thiệp lỗi xuất bản, **When** chủ sở hữu truy cập `/admin`, **Then** hàng đợi việc cần xử lý hiển thị rõ loại việc, đối tượng liên quan, số tiền/lỗi cụ thể và nút thao tác nhanh.
2. **Given** đang ở `/admin`, **When** chủ sở hữu bấm xác nhận đã thu tiền cho một đơn hàng chờ thanh toán trong hàng đợi, **Then** đơn chuyển sang trạng thái đã thanh toán, doanh thu tháng tăng tương ứng và mục việc đó biến mất khỏi danh sách chờ.
3. **Given** biểu đồ doanh thu ngày trong tháng hiển thị trên màn hình, **When** người dùng chuyển đổi chế độ sáng (Frosted Daylight Pearl) và tối (Obsidian Dark Glass), **Then** toàn bộ chữ, số liệu tiền tệ VND và đồ thị giữ độ tương phản rõ ràng, dễ đọc.

---

### User Story 2 - Quản lý Mẫu thiệp & Studio cấu hình hiệu ứng (Priority: P1)

Quản trị viên quản lý kho mẫu thiệp tại `/admin/templates`, tạo mới tại `/admin/templates/new` hoặc chỉnh sửa mẫu hiện có tại `/admin/templates/:id`, bao gồm bìa thiệp, bộ ảnh demo, bật/tắt và sắp xếp bố cục các khối nội dung, chọn hiệu ứng mở bìa, chọn hiệu ứng cuộn trang, xem trước trực tiếp trên khung điện thoại tương tác và xuất bản hoặc ẩn mẫu.

**Why this priority**: Kho mẫu thiệp và chất lượng hiệu ứng mở bìa/cuộn là sản phẩm cốt lõi quyết định tỷ lệ chuyển đổi khách hàng trên nền tảng thiệp cưới online.

**Independent Test**: Vào `/admin/templates`, lọc mẫu theo trạng thái/gói, mở `/admin/templates/new` tạo mẫu mới với hiệu ứng mở bìa và hiệu ứng cuộn tùy chỉnh, phát lại preview trên khung điện thoại, lưu và thấy mẫu mới xuất hiện trong danh sách với khả năng bật/ẩn xuất bản.

**Acceptance Scenarios**:

1. **Given** danh sách mẫu thiệp tại `/admin/templates`, **When** người dùng tìm kiếm theo tên/mã hoặc lọc theo trạng thái (`Đã xuất bản`, `Đang ẩn`, `Bản nháp`), gói (`Miễn phí`, `Cơ bản`, `Cao cấp`), kiểu mở bìa, **Then** danh sách cập nhật tức thì theo điều kiện lọc.
2. **Given** đang ở `/admin/templates/new` hoặc `/admin/templates/:id`, **When** quản trị viên thay đổi ảnh bìa, bật/tắt hoặc đổi thứ tự các khối bố cục, chọn hiệu ứng mở bìa và hiệu ứng cuộn, **Then** khung xem trước trực tiếp cập nhật ngay lập tức và cho phép bấm "Phát lại mở bìa" hoặc "Cuộn thử tự động".
3. **Given** một mẫu đang ở trạng thái bản nháp hoặc đang ẩn, **When** quản trị viên bấm "Xuất bản mẫu" hoặc "Ẩn mẫu", **Then** trạng thái hiển thị của mẫu được cập nhật và lưu bền vững qua lần tải lại trang.

---

### User Story 3 - Quản lý Đơn hàng, Đối soát VietQR & Hoàn tiền (Priority: P1)

Chủ sở hữu theo dõi toàn bộ đơn mua gói/thiệp tại `/admin/orders` và mở chi tiết `/admin/orders/:id` để kiểm tra thông tin chuyển khoản VietQR, xác nhận thanh toán thủ công nếu webhook chậm, tra cứu thiệp hoặc gói khách đã mua, và thực hiện hoàn tiền (toàn phần hoặc một phần) kèm lý do rõ ràng.

**Why this priority**: Đơn hàng liên quan trực tiếp đến dòng tiền, quyền xuất bản thiệp của khách hàng và độ chính xác của sổ sách tài chính.

**Independent Test**: Vào `/admin/orders`, lọc đơn chờ thanh toán, mở `/admin/orders/:id`, xác nhận thu tiền và kiểm tra trạng thái đơn chuyển sang `Đã thanh toán`; sau đó thực hiện hoàn tiền cho một đơn đã thu và xác minh số liệu hoàn tiền được ghi nhận sang màn hình Tài chính.

**Acceptance Scenarios**:

1. **Given** một đơn hàng ở trạng thái chờ thanh toán tại `/admin/orders/:id`, **When** chủ sở hữu đối chiếu nội dung chuyển khoản và bấm "Xác nhận đã thanh toán", **Then** đơn chuyển sang trạng thái `Đã thanh toán`, thiệp liên quan được mở khóa/cập nhật gói và giao dịch thu được ghi nhận vào tài chính.
2. **Given** một đơn hàng đã thanh toán tại `/admin/orders/:id`, **When** chủ sở hữu nhập số tiền hoàn hợp lệ cùng lý do hoàn tiền và xác nhận hoàn tiền, **Then** đơn chuyển sang trạng thái `Đã hoàn tiền`, lưu nhật ký hoàn tiền và tự động cập nhật khoản hoàn vào báo cáo tài chính.
3. **Given** đang xem chi tiết đơn hàng, **When** người dùng bấm vào liên kết khách hàng hoặc thiệp/gói đi kèm, **Then** điều hướng chính xác đến hồ sơ khách hoặc chi tiết thiệp tương ứng.

---

### User Story 4 - Tra cứu & Hỗ trợ Thiệp của khách (Priority: P2)

Quản trị viên tra cứu toàn bộ thiệp khách hàng đã tạo tại `/admin/invitations` và mở `/admin/invitations/:id` để xem tên cặp đôi, đường dẫn công khai, trạng thái xuất bản, chẩn đoán lỗi xuất bản (nếu có), xem trước thiệp thực tế và liên kết nhanh tới đơn hàng đã thanh toán.

**Why this priority**: Giúp chủ sở hữu hỗ trợ khách xử lý sự cố đường dẫn, lỗi xuất bản hoặc kiểm tra trạng thái hoạt động của thiệp trước ngày cưới.

**Independent Test**: Mở `/admin/invitations`, lọc các thiệp có trạng thái `Lỗi xuất bản`, mở `/admin/invitations/:id`, chỉnh sửa slug hoặc khắc phục lỗi và bấm "Xuất bản lại" để thấy trạng thái chuyển sang `Đã xuất bản`.

**Acceptance Scenarios**:

1. **Given** danh sách thiệp khách tại `/admin/invitations`, **When** quản trị viên tìm theo tên cô dâu/chú rể, slug hoặc lọc theo trạng thái xuất bản, **Then** hiển thị danh sách khớp kèm nút sao chép nhanh đường dẫn công khai.
2. **Given** một thiệp đang gặp lỗi xuất bản tại `/admin/invitations/:id`, **When** quản trị viên xem mô tả lỗi cụ thể, sửa slug hoặc bấm "Khắc phục & Xuất bản lại", **Then** lỗi được xóa và thiệp chuyển sang trạng thái `Đã xuất bản`.

---

### User Story 5 - Quản lý Hồ sơ Khách hàng (Priority: P2)

Quản trị viên xem danh sách khách hàng tại `/admin/customers` và mở `/admin/customers/:id` để xem thông tin liên hệ, hạng gói hiện tại, tổng chi tiêu, ghi chú chăm sóc khách hàng, toàn bộ thiệp khách đã tạo và lịch sử các đơn hàng đã mua.

**Why this priority**: Cung cấp góc nhìn tập trung theo từng khách hàng để chăm sóc, tư vấn nâng cấp gói hoặc tra cứu lịch sử giao dịch khi khách nhắn tin hỗ trợ.

**Independent Test**: Tìm một khách hàng tại `/admin/customers`, mở `/admin/customers/:id`, thêm ghi chú hỗ trợ nội bộ, lưu và kiểm tra toàn bộ thiệp cùng đơn hàng của khách hiển thị đầy đủ, nhấp được sang trang chi tiết tương ứng.

**Acceptance Scenarios**:

1. **Given** danh sách khách hàng tại `/admin/customers`, **When** lọc theo hạng gói hoặc tìm theo tên/SĐT/email, **Then** kết quả hiển thị chính xác tổng số thiệp và tổng chi tiêu từng khách.
2. **Given** trang hồ sơ `/admin/customers/:id`, **When** quản trị viên cập nhật ghi chú hỗ trợ và bấm lưu, **Then** ghi chú được lưu lại qua các lần tải lại trang và toàn bộ thiệp/đơn hàng thuộc khách đó được liệt kê đầy đủ.

---

### User Story 6 - Cấu hình Gói & Giá (Priority: P2)

Chủ sở hữu quản lý các gói dịch vụ (`Miễn phí`, `Cơ bản`, `Cao cấp`) tại `/admin/plans` và chỉnh sửa chi tiết từng gói tại `/admin/plans/:id`, bao gồm mức giá bán, giá niêm yết gốc, thời hạn lưu trữ, giới hạn số ảnh, số thiệp tối đa, lượt xem và danh sách quyền lợi bật/tắt.

**Why this priority**: Cho phép điều chỉnh linh hoạt chính sách giá mùa cưới và quyền lợi từng gói mà không cần can thiệp mã nguồn.

**Independent Test**: Mở `/admin/plans`, xem bảng so sánh gói, vào `/admin/plans/:id` sửa giá gói hoặc bật/tắt quyền lợi và thêm một dòng mô tả quyền lợi mới, lưu lại và thấy `/admin/plans` cập nhật ngay.

**Acceptance Scenarios**:

1. **Given** danh sách gói tại `/admin/plans`, **When** người dùng xem trang, **Then** nhìn thấy đầy đủ các gói từ miễn phí đến trả phí, số khách đang sử dụng và bảng ma trận quyền lợi so sánh trực quan.
2. **Given** trang cấu hình `/admin/plans/:id`, **When** chủ sở hữu thay đổi giá, giới hạn tài nguyên hoặc bật/tắt quyền lợi đặc quyền và lưu, **Then** thông số gói mới được cập nhật đồng bộ ở trang danh sách gói.

---

### User Story 7 - Quản lý Tài chính, Chi phí vận hành & Vốn chủ sở hữu (Priority: P2)

Chủ sở hữu theo dõi toàn bộ bức tranh tài chính dự án qua 3 màn hình liên thông: `/admin/finance` (tổng hợp tiền bán hàng đã thu, khoản hoàn tiền, phí thanh toán, chi phí vận hành, vốn đưa vào và số dư quỹ thực tế), `/admin/finance/expenses` (ghi nhận và phân loại chi phí vận hành) và `/admin/finance/funding` (theo dõi các đợt góp vốn và hoàn vốn của chủ sở hữu).

**Why this priority**: Giúp chủ dự án tách bạch doanh thu bán hàng với tiền vốn tự bỏ ra, kiểm soát chi phí hạ tầng/marketing và nắm chính xác lãi ròng thực thu.

**Independent Test**: Mở `/admin/finance`, kiểm tra các chỉ số tổng hợp; chuyển sang `/admin/finance/expenses` thêm một khoản chi mới; chuyển sang `/admin/finance/funding` thêm một đợt góp vốn mới; quay lại `/admin/finance` và xác nhận tổng chi phí, tổng vốn đưa vào và số dư quỹ thực tế đều thay đổi chính xác.

**Acceptance Scenarios**:

1. **Given** người dùng ở `/admin/finance`, **When** xem bảng tổng hợp dòng tiền, **Then** hệ thống hiển thị tách bạch 5 trụ cột: Tiền bán hàng đã thu, Khoản hoàn tiền, Phí cổng thanh toán, Chi phí vận hành, Vốn chủ sở hữu đưa vào, cùng số dư quỹ và lợi nhuận ròng vận hành.
2. **Given** người dùng ở `/admin/finance/expenses`, **When** thêm khoản chi phí mới (tên khoản chi, danh mục, số tiền, ngày chi, trạng thái thanh toán), **Then** khoản chi xuất hiện trong bảng và cộng vào tổng chi phí vận hành tại `/admin/finance`.
3. **Given** người dùng ở `/admin/finance/funding`, **When** ghi nhận một đợt bơm vốn hoặc hoàn vốn chủ sở hữu, **Then** lịch sử góp vốn và tỷ lệ hoàn vốn tự động tính lại chính xác.

---

### User Story 8 - Cài đặt Thương hiệu, Kênh thanh toán & Bảo mật chủ sở hữu (Priority: P3)

Chủ sở hữu cấu hình thông tin nền tảng tại `/admin/settings/general` (tên thương hiệu, tên miền xuất bản, Zalo/email hỗ trợ, watermark), kênh thanh toán tại `/admin/settings/payments` (ngân hàng nhận VietQR, số tài khoản, webhook tự động đối soát, tỷ lệ phí thanh toán, chính sách hoàn tiền) và bảo mật tài khoản tại `/admin/settings/security` (thông tin chủ sở hữu, đổi mật khẩu, bật/tắt 2FA, quản lý phiên đăng nhập và nhật ký thao tác nhạy cảm).

**Why this priority**: Tập trung toàn bộ cấu hình hệ thống nhạy cảm vào khu vực cài đặt riêng có kiểm soát và nhật ký theo dõi rõ ràng.

**Independent Test**: Điều hướng qua 3 tab `/admin/settings/general`, `/admin/settings/payments`, `/admin/settings/security`, thay đổi cấu hình ở mỗi tab, bấm lưu và kiểm tra thay đổi giữ nguyên sau khi tải lại trang.

**Acceptance Scenarios**:

1. **Given** người dùng mở `/admin/settings/general`, **When** cập nhật tên thương hiệu, hotline hoặc bật/tắt watermark mặc định và lưu, **Then** cấu hình mới được lưu bền vững.
2. **Given** người dùng mở `/admin/settings/payments`, **When** cập nhật tài khoản ngân hàng VietQR hoặc tỷ lệ phí giao dịch và lưu, **Then** thông tin tài khoản nhận tiền được lưu và phản ánh cho các thao tác đối soát đơn hàng.
3. **Given** người dùng mở `/admin/settings/security`, **When** bật/tắt xác thực 2 bước (2FA), đổi mật khẩu hoặc thu hồi một phiên đăng nhập thiết bị khác, **Then** trạng thái bảo mật cập nhật ngay và ghi thêm một dòng vào nhật ký bảo mật.

---

### Edge Cases

- Khi người dùng truy cập đường dẫn gốc `/` hoặc `/admin/` hoặc `/admin/settings`, hệ thống tự điều hướng gọn về `/admin` hoặc `/admin/settings/general` mà không hiển thị trang trắng.
- Khi truy cập `:id` không tồn tại (ví dụ `/admin/orders/khong-ton-tai`), màn hình hiển thị trạng thái không tìm thấy rõ ràng kèm nút quay về danh sách tương ứng.
- Khi bộ lọc tìm kiếm không có bản ghi nào khớp, bảng dữ liệu hiển thị trạng thái trống có nút "Xóa bộ lọc" một lần bấm.
- Khi hoàn tiền với số tiền `<= 0` hoặc lớn hơn giá trị đơn hàng, hoặc thêm chi phí/vốn với số tiền không hợp lệ, biểu mẫu hiển thị thông báo lỗi cụ thể tại trường nhập và không ghi dữ liệu sai.
- Khi thao tác trên màn hình hẹp (mobile/tablet), thanh điều hướng bên trái chuyển thành ngăn kéo kính mượt mà, bảng dữ liệu cuộn ngang an toàn không làm vỡ khung trang.
- Nút "Khôi phục dữ liệu mẫu" trên thanh công cụ cho phép đưa toàn bộ dữ liệu trình diễn trong trình duyệt về trạng thái sạch ban đầu bất cứ lúc nào.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống FE Admin MUST được tổ chức thành một ứng dụng độc lập tại thư mục `THIEP_CUOI_ONL/frontend-admin`, không phụ thuộc backend đang chạy để vận hành toàn bộ 19 màn hình theo sitemap.
- **FR-002**: Hệ thống MUST cung cấp đầy đủ 19 đường dẫn chính thức: `/admin`, `/admin/templates`, `/admin/templates/new`, `/admin/templates/:id`, `/admin/invitations`, `/admin/invitations/:id`, `/admin/orders`, `/admin/orders/:id`, `/admin/customers`, `/admin/customers/:id`, `/admin/plans`, `/admin/plans/:id`, `/admin/finance`, `/admin/finance/expenses`, `/admin/finance/funding`, `/admin/settings/general`, `/admin/settings/payments`, `/admin/settings/security`.
- **FR-003**: Giao diện MUST tuân thủ thẩm mỹ **Liquid Glass** (bề mặt kính mờ khúc xạ, viền phản quang tinh tế, chiều sâu phân lớp rõ ràng giữa nền môi trường, thanh điều hướng và mặt phẳng nội dung) với chế độ mặc định **Frosted Daylight Pearl** và nút chuyển sang **Obsidian Dark Glass**.
- **FR-004**: Mọi thao tác tạo, chỉnh sửa, xuất bản/ẩn mẫu, khắc phục lỗi thiệp, xác nhận thanh toán, hoàn tiền, thêm chi phí, thêm nguồn vốn và cập nhật cài đặt MUST cập nhật trạng thái tức thì và lưu bền vững vào bộ nhớ trình duyệt (`localStorage`), kèm cơ chế khôi phục dữ liệu mẫu.
- **FR-005**: Trình chỉnh sửa mẫu thiệp (`/admin/templates/new`, `/admin/templates/:id`) MUST hỗ trợ quản lý bìa, ảnh demo, bật/tắt và sắp xếp bố cục, chọn hiệu ứng mở bìa và hiệu ứng cuộn kèm khung xem trước trực tiếp tương tác được.
- **FR-006**: Nghiệp vụ đơn hàng và tài chính MUST liên thông nhất quán: xác nhận thanh toán đơn hàng tự động ghi nhận doanh thu và phí cổng thanh toán vào sổ cái tài chính; hoàn tiền đơn hàng tự động ghi nhận khoản hoàn vào sổ cái tài chính.
- **FR-007**: Toàn bộ nội dung xem trước mẫu thiệp và thiệp khách trong FE Admin MUST tự chủ tài nguyên hiển thị, không xuất hiện ảnh gãy hoặc đường dẫn hỏng khi chạy độc lập.

### Key Entities

- **AdminTemplate**: Mẫu thiệp trong kho quản trị (mã mẫu, tên, đường dẫn, nguồn, hạng gói, trạng thái xuất bản/ẩn/nháp, cấu hình bìa, danh sách ảnh demo, danh sách khối bố cục theo thứ tự, cấu hình hiệu ứng mở bìa, cấu hình hiệu ứng cuộn).
- **CustomerInvitation**: Thiệp cưới do khách tạo (mã thiệp, liên kết khách hàng, mẫu sử dụng, tên cặp đôi, ngày cưới, đường dẫn công khai, trạng thái xuất bản, mô tả lỗi xuất bản nếu có, mã đơn hàng liên quan, lượt xem, số phản hồi RSVP).
- **AdminOrder**: Đơn hàng thanh toán (mã đơn, khách hàng, thiệp/gói đi kèm, số tiền VND, phí thanh toán ước tính, kênh thanh toán, nội dung chuyển khoản VietQR, trạng thái thanh toán/hoàn tiền, thông tin hoàn tiền).
- **AdminCustomer**: Hồ sơ khách hàng (tên, SĐT, email, ngày cưới dự kiến, hạng gói hiện tại, tổng chi tiêu, ghi chú chăm sóc).
- **AdminPlan**: Cấu hình gói dịch vụ (mã gói, tên, giá bán, giá gốc, thời hạn lưu trữ, giới hạn ảnh/thiệp/lượt xem, danh sách quyền lợi).
- **FinanceLedgerEntry / OperatingExpense / CapitalFunding**: Dữ liệu dòng tiền gồm bút toán thu/hoàn/phí tự động, các khoản chi phí vận hành theo danh mục và các đợt góp/hoàn vốn của chủ sở hữu.
- **AdminSettings**: Thiết lập thương hiệu, cấu hình tài khoản ngân hàng & đối soát thanh toán, và cấu hình bảo mật tài khoản chủ sở hữu cùng nhật ký thao tác.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Toàn bộ 19 đường dẫn trong sitemap mở được trực tiếp, điều hướng qua lại mượt mà và không phát sinh lỗi runtime hay màn hình trắng.
- **SC-002**: Chủ sở hữu có thể hoàn thành 4 luồng nghiệp vụ cốt lõi (xác nhận đơn chờ thanh toán, tạo/xuất bản mẫu có hiệu ứng mở bìa & cuộn, xử lý hoàn tiền, thêm khoản chi/nguồn vốn) trong vòng dưới 3 bước thao tác mỗi luồng với dữ liệu đồng bộ xuyên suốt các trang và giữ nguyên sau khi tải lại trang.
- **SC-003**: Toàn bộ ảnh bìa, khung xem trước thiệp và biểu đồ tài chính hiển thị đầy đủ trên cả kích thước màn hình desktop (`1280x800`) và mobile (`390x844`) không tràn khung ngang, đạt chuẩn tương phản đọc văn bản cho tác vụ quản trị dài giờ.
- **SC-004**: Ứng dụng biên dịch TypeScript và đóng gói production (`npm run build`) thành công với 0 lỗi, đồng thời kiểm tra toàn vẹn workspace (`verify-workspace.py`) đạt trạng thái sạch.

## Assumptions

- Giao diện quản trị phục vụ một chủ sở hữu / quản trị viên vận hành trực tiếp nên không yêu cầu luồng đăng ký tài khoản đa vai trò phức tạp ở giai đoạn FE-only; tài khoản chủ sở hữu được mô phỏng ở trạng thái đã đăng nhập kèm màn hình quản lý bảo mật.
- Dữ liệu hiển thị mặc định được dựng sẵn sát với nghiệp vụ thực tế của nền tảng Chung Đôi × CineLove bằng tiếng Việt và đơn vị tiền tệ VND để đánh giá đầy đủ các tình huống đối soát, lỗi xuất bản, hiệu ứng và tài chính.
