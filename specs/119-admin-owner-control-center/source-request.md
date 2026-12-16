# MASTER PROMPT — LOVEA ADMIN & OWNER CONTROL CENTER

## I. Vai trò và mục tiêu

Bạn là Senior Full-stack Architect, Senior React Developer, Senior Spring Boot Developer, Database Architect, Security Engineer, DevOps Engineer, Product Designer và QA Engineer.

Hãy phân tích, kiểm tra, nâng cấp và hoàn thiện toàn bộ hệ thống Admin & Owner của nền tảng SaaS thiệp cưới online Lovea.

Repository: `conghlovt/website-thiep-cuoi`

Dự án hiện được phát triển, đầu tư và vận hành bởi một chủ sở hữu duy nhất. Vì vậy:

- Gộp Admin và Owner vào một hệ thống quản trị thống nhất có tên Lovea Control Center.
- Không xây dựng hai dashboard trùng lặp chức năng.
- Owner có toàn quyền vận hành và quản lý kinh doanh.
- Kiến trúc phân quyền có khả năng mở rộng khi có thêm nhân viên, đối tác hoặc cộng tác viên.
- Ưu tiên tự động hóa, giảm công việc thủ công và chi phí vận hành.
- Hoàn thiện cả Frontend, Backend, Database, API, Security, Testing và Deployment.

Mục tiêu cuối cùng là xây dựng hệ thống quản trị có thể sử dụng thực tế trên production, không phải bản demo hoặc prototype.

## II. Kiểm tra mã nguồn trước khi thực hiện

Đọc và phân tích toàn bộ cấu trúc dự án hiện có, đặc biệt:

- `AGENTS.md`
- `PRODUCT.md`
- `DESIGN.md`
- `THIEP_CUOI_ONL/AGENTS.md`
- `THIEP_CUOI_ONL/fe/admin/`
- `THIEP_CUOI_ONL/fe/web/`
- `THIEP_CUOI_ONL/be/`
- `THIEP_CUOI_ONL/fe/admin/src/App.tsx`
- `THIEP_CUOI_ONL/fe/admin/src/store/AdminStoreContext.tsx`
- `THIEP_CUOI_ONL/fe/admin/src/data/seedData.ts`
- `THIEP_CUOI_ONL/fe/admin/src/types/admin.ts`
- `THIEP_CUOI_ONL/be/src/main/resources/db/migration/`
- `specs/048-admin-liquid-glass-ui/`
- `specs/110-fe-be-restructure/`
- `specs/111-codebase-cleanup/`

Đọc các tài liệu design system và design vault `textura-agency/ai-design-vault` đã được tích hợp nếu có. Sử dụng chúng làm tài liệu tham khảo, không tái cấu trúc ứng dụng theo vault.

Lập bảng Audit Matrix gồm:

| Module | Route | Component | Backend API | Database | Security | Test | Status | Missing | Priority |

Phân loại:

- COMPLETE: Đã hoạt động đầy đủ và có bằng chứng kiểm thử.
- PARTIAL: Đã triển khai nhưng chưa đầy đủ.
- MOCK: Chỉ hoạt động với dữ liệu giả lập.
- MISSING: Chưa triển khai.
- BROKEN: Có chức năng nhưng hoạt động sai.
- UNVERIFIED: Chưa đủ bằng chứng xác nhận.

Không đánh giá chức năng hoàn thành chỉ dựa vào việc đã có giao diện.

Các vấn đề đã phát hiện cần kiểm tra lại theo phiên bản mã nguồn mới nhất:

1. AdminStoreContext sử dụng seedData và localStorage.
2. Admin chưa kết nối đầy đủ với Spring Boot.
3. JWT Authentication Filter đang gán cố định ROLE_USER.
4. Admin router chưa thể hiện lớp bảo vệ xác thực và phân quyền.
5. OrderController có API confirm-mock.
6. API đơn hàng được cấu hình permitAll.
7. Pricing Plan đang hardcode trong OrderService.
8. Template Controller chưa có API quản trị CRUD.
9. Tài chính, chi phí và vốn đầu tư đang hoạt động bằng logic giả lập.
10. MediaService chưa hỗ trợ xử lý video demo đầy đủ.

## III. Nguyên tắc kiến trúc bắt buộc

Giữ cấu trúc frontend và backend đã được tách hiện tại:

- `fe/web`: Website public và khu vực khách hàng.
- `fe/admin`: Lovea Control Center.
- `be`: Spring Boot Backend.
- PostgreSQL: Nguồn dữ liệu nghiệp vụ chính thức.
- Flyway: Quản lý migration database.

Không tạo thêm backend độc lập nếu không cần thiết.

Không chuyển đổi framework hiện tại chỉ vì sở thích cá nhân.

Không viết lại toàn bộ giao diện Admin nếu component hiện tại có thể tái sử dụng.

Không phá vỡ các route public, trình chỉnh sửa thiệp, hiệu ứng mở thiệp, animation, dữ liệu mẫu thiệp và đường dẫn thiệp khách hàng.

Không xóa hoặc thay đổi tài nguyên gốc của các mẫu đang hoạt động.

Tận dụng React Router, TypeScript, component, layout và hệ thống Liquid Glass hiện có.

Tổ chức backend theo domain nghiệp vụ hiện tại; có thể bổ sung domain mới nhưng không tạo service trùng chức năng.

Ưu tiên modular monolith, không triển khai microservices hoặc Kubernetes khi chưa có nhu cầu thực tế.

## IV. Authentication & Authorization

Xây dựng cơ chế xác thực Admin/Owner thực tế.

Các role đề xuất:

- OWNER: Chủ sở hữu toàn bộ nền tảng.
- ADMIN: Nhân viên quản trị trong tương lai.
- SUPPORT: Nhân viên hỗ trợ trong tương lai.
- PARTNER: Studio hoặc đại lý.
- USER: Khách hàng thông thường.
- GUEST: Người chưa đăng nhập.

Trong giai đoạn hiện tại, chỉ cần kích hoạt OWNER và các quyền khách hàng đang sử dụng.

Owner phải có quyền thực hiện toàn bộ nghiệp vụ Admin mà không cần chuyển đổi dashboard.

Yêu cầu:

- Owner bootstrap an toàn từ cấu hình hoặc quy trình quản trị đặc quyền.
- Không hardcode tài khoản, mật khẩu hay token vào source code.
- Không cho phép tự đăng ký role OWNER hoặc ADMIN.
- JWT authority phải dựa trên role hợp lệ từ backend.
- Protected Route và kiểm tra quyền tại frontend.
- Spring Security và method-level authorization tại backend.
- Quản lý access token và refresh token an toàn.
- Thu hồi phiên đăng nhập.
- Đăng xuất khỏi tất cả thiết bị.
- Kiểm tra tài khoản bị khóa và quyền bị thu hồi.
- 2FA bằng TOTP cho Owner.
- Recovery code được lưu dưới dạng hash.
- Rate limiting đăng nhập.
- Xác thực lại trước thao tác đặc biệt nguy hiểm.
- Nhật ký đăng nhập, thay đổi quyền và hành động nhạy cảm.
- CORS riêng cho production và development.
- CSRF protection phù hợp với cơ chế lưu và gửi thông tin xác thực.

Rà soát toàn bộ endpoint đang permitAll. Chỉ mở public các endpoint thực sự phục vụ khách chưa đăng nhập.

Kiểm tra object-level authorization để ngăn người dùng đọc hoặc chỉnh sửa đơn hàng, thiệp và dữ liệu của tài khoản khác.

Vô hiệu hóa hoàn toàn API confirm-mock trên production; môi trường development phải được cô lập rõ ràng.

## V. Dashboard tổng quan

Route đề xuất: `/admin`

Xây dựng dashboard bằng dữ liệu thật từ backend.

Nhóm chỉ số kinh doanh:

- Doanh thu hôm nay.
- Doanh thu tháng.
- Doanh thu theo gói.
- Tổng số đơn hàng.
- Đơn hàng đã thanh toán.
- Đơn hàng chờ thanh toán.
- Số tiền đã hoàn.
- Chi phí vận hành.
- Lợi nhuận quản trị ước tính.
- Dòng tiền.
- Tổng vốn Owner đầu tư.

Nhóm chỉ số sản phẩm:

- Tổng số mẫu thiệp.
- Mẫu thiệp đang hoạt động.
- Mẫu thiệp chưa xuất bản.
- Mẫu thiệp có lỗi.
- Tổng số thiệp khách hàng tạo.
- Số thiệp đã xuất bản.
- Thiệp hết hạn.
- Số khách hàng mới.
- Lượt mở thiệp.
- Lượt xác nhận RSVP.
- Tỷ lệ nâng cấp gói dịch vụ.
- Dung lượng lưu trữ đang sử dụng.

Biểu đồ:

- Doanh thu theo thời gian.
- Chi phí theo danh mục.
- So sánh doanh thu và chi phí.
- Tỷ lệ chuyển đổi khách hàng.
- Top mẫu thiệp được sử dụng.
- Phân bổ người dùng theo gói.
- Xu hướng tăng trưởng khách hàng.

Bộ lọc hôm nay, 7 ngày, 30 ngày, tháng, quý, năm và khoảng thời gian tùy chỉnh.

Tạo Action Center hiển thị các việc Owner cần xử lý:

- Giao dịch chưa khớp.
- Đơn hàng cần kiểm tra.
- Yêu cầu hoàn tiền.
- Thiệp xuất bản thất bại.
- Video demo bị lỗi.
- Ticket chưa trả lời.
- Dung lượng gần đầy.
- Lỗi backend và tích hợp.
- Sao lưu thất bại.

Mỗi cảnh báo phải dẫn đến đúng trang có thể xử lý vấn đề.

## VI. Quản lý mẫu thiệp

Route: `/admin/templates`

Xây dựng đầy đủ các chức năng:

- Tạo mẫu mới.
- Chỉnh sửa mẫu.
- Nhân bản mẫu.
- Nhập mẫu hàng loạt.
- Xuất cấu hình mẫu.
- Ẩn và hiện mẫu.
- Lưu nháp.
- Xuất bản.
- Ngừng cung cấp mẫu.
- Khôi phục mẫu đã lưu trữ.
- Tìm kiếm theo mã, tên và slug.
- Phân trang và lọc phía server.
- Quản lý thứ tự hiển thị.
- Mẫu nổi bật.
- Mẫu mới.
- Bộ sưu tập.
- Danh mục sự kiện.
- Phong cách.
- Màu sắc.
- Gói dịch vụ được phép sử dụng.

Trang chi tiết mẫu phải có các tab:

1. Thông tin cơ bản.
2. Nội dung demo.
3. Ảnh bìa.
4. Video demo.
5. Bố cục và layer.
6. Animation.
7. Hiệu ứng mở thiệp.
8. Cấu hình trình chỉnh sửa.
9. Tài nguyên.
10. SEO.
11. Phiên bản.
12. Thống kê.
13. Kiểm tra chất lượng.

Hỗ trợ mở preview Desktop, Tablet và Mobile.

Quản lý phiên bản mẫu bằng cơ chế versioning:

- Template draft version.
- Published version.
- Version history.
- Compare changes.
- Rollback.
- Publish validation.

Mẫu mới chỉ ảnh hưởng đến thiệp mới hoặc các thiệp được nâng cấp theo quy trình có kiểm soát. Không tự động ghi đè thiệp đã tạo của khách hàng.

Phải giữ nguyên hiệu ứng đặc trưng của từng mẫu.

Không thay thế toàn bộ animation riêng của từng mẫu bằng một animation mặc định.

Không làm mất font chữ, vị trí layer, chuyển động liên tục, hình ảnh, nội dung lịch, hiệu ứng mở bìa hoặc nội dung demo.

Template catalog, preview, editor và thiệp đã xuất bản phải sử dụng dữ liệu và version tương thích.

Quản lý quy trình:

DRAFT → VALIDATION → READY → PUBLISHED → HIDDEN → ARCHIVED.

Bổ sung công cụ kiểm tra hàng loạt:

- Ảnh bị thiếu.
- Video bị lỗi.
- Font không tải được.
- Layer bị tràn.
- Text bị chồng.
- Animation không hoạt động.
- Thiệp không tương thích mobile.
- Mẫu không có preview.
- Cấu hình schema không hợp lệ.
- Tài nguyên bị lỗi đường dẫn.

Không thay đổi hàng loạt mẫu nếu chưa có báo cáo ảnh hưởng và phương án rollback.

## VII. Quản lý thiệp khách hàng

Route: `/admin/invitations`

Chức năng:

- Danh sách toàn bộ thiệp.
- Lọc theo trạng thái, khách hàng, mẫu, gói và ngày cưới.
- Xem chi tiết thiệp.
- Xem preview trực tiếp.
- Kiểm tra slug.
- Kiểm tra dữ liệu editor.
- Kiểm tra tài nguyên media.
- Kiểm tra lịch sử chỉnh sửa.
- Kiểm tra lịch sử xuất bản.
- Xử lý thiệp xuất bản lỗi.
- Xuất bản lại sau khi kiểm tra.
- Tạm khóa thiệp vi phạm.
- Khôi phục thiệp.
- Gia hạn thời gian sử dụng.
- Kiểm tra dung lượng.
- Quản lý vòng đời thiệp.
- Xem lịch sử nâng cấp gói.

Quản lý trạng thái:

- DRAFT
- PUBLISHED
- PUBLISH_ERROR
- EXPIRED
- SUSPENDED
- ARCHIVED

Trang chi tiết thiệp có các tab:

- Tổng quan.
- Thông tin cặp đôi.
- Preview.
- Nội dung và lịch cưới.
- Ảnh, video và âm nhạc.
- Khách mời.
- RSVP.
- Lời chúc.
- Gói dịch vụ.
- Đơn hàng.
- Lịch sử hoạt động.
- Lỗi kỹ thuật.

Bổ sung khả năng hỗ trợ khách hàng trong các thao tác:

- Thay ảnh nhanh.
- Thay nhiều ảnh theo nhóm.
- Giữ crop, tỷ lệ và vị trí layer khi thay ảnh.
- Tạo link riêng cho từng khách mời.
- Tạo link hàng loạt.
- Tạo QR.
- Thu hồi hoặc tạo lại link.
- Đồng bộ tên khách mời.
- Kiểm tra lượt mở link.
- Đồng bộ ngày cưới và lịch sự kiện giữa các section liên quan.

Owner không được âm thầm chỉnh sửa nội dung cá nhân của khách hàng. Thao tác hỗ trợ phải có lý do, giới hạn quyền, lịch sử và khả năng khôi phục.

Dữ liệu ảnh cưới, số điện thoại, thông tin RSVP và QR mừng cưới phải được bảo vệ phù hợp.

## VIII. Quản lý khách hàng

Route: `/admin/customers`

Chức năng:

- Danh sách khách hàng.
- Tìm kiếm theo tên, email, số điện thoại.
- Lọc theo gói và trạng thái tài khoản.
- Chi tiết hồ sơ.
- Số lượng thiệp đã tạo.
- Lịch sử đơn hàng.
- Lịch sử nâng cấp.
- Tổng chi tiêu.
- Ghi chú chăm sóc khách hàng.
- Lịch sử yêu cầu hỗ trợ.
- Khóa hoặc mở khóa tài khoản.
- Thu hồi phiên đăng nhập.
- Xuất dữ liệu có kiểm soát.
- Xử lý yêu cầu xóa dữ liệu tài khoản.

Quản lý tài khoản đăng nhập Google, Facebook và phương thức đăng nhập hiện có.

Không hiển thị mật khẩu, password hash, access token hoặc OAuth secret trong Admin.

Bổ sung khả năng theo dõi khách hàng chưa hoàn thành thiệp, chưa thanh toán hoặc có lỗi kỹ thuật.

Không gửi email hoặc tin nhắn marketing nếu chưa có sự đồng ý phù hợp.

## IX. Quản lý đơn hàng và thanh toán

Route: `/admin/orders`

Loại bỏ các thao tác xác nhận thanh toán giả lập khỏi production.

Xây dựng luồng thanh toán thực tế sử dụng tích hợp SePay/VietQR phù hợp với cấu hình và tài liệu chính thức của nhà cung cấp.

Luồng nghiệp vụ:

1. Khách hàng lựa chọn gói.
2. Backend xác định giá và quyền lợi từ dữ liệu chính thức.
3. Tạo đơn hàng với mã giao dịch duy nhất.
4. Tạo nội dung chuyển khoản và QR.
5. Khách hàng chuyển khoản.
6. Backend nhận webhook.
7. Kiểm tra xác thực webhook theo phương thức SePay hỗ trợ.
8. Kiểm tra số tiền, mã giao dịch và tài khoản nhận.
9. Đối chiếu với đơn hàng.
10. Ghi nhận giao dịch.
11. Cập nhật trạng thái thanh toán trong database transaction.
12. Cấp quyền lợi gói dịch vụ đúng một lần.
13. Ghi nhận doanh thu.
14. Cập nhật trạng thái phía khách hàng.
15. Lưu audit log.

Bổ sung:

- Danh sách đơn hàng.
- Chi tiết đơn hàng.
- Lịch sử giao dịch.
- Đối soát tự động.
- Đối soát thủ công.
- Giao dịch không tìm thấy đơn hàng.
- Chuyển thiếu tiền.
- Chuyển thừa tiền.
- Giao dịch trùng.
- Webhook thất bại.
- Retry webhook có kiểm soát.
- Đơn hàng hết hạn.
- Hủy đơn hàng.
- Yêu cầu hoàn tiền.
- Hoàn tiền một phần.
- Hoàn tiền toàn bộ.
- Xuất báo cáo giao dịch.

Quản lý trạng thái phù hợp:

PENDING, PROCESSING, PAID, FAILED, EXPIRED, CANCELLED, PARTIALLY_REFUNDED, REFUNDED.

Tách trạng thái đơn hàng, trạng thái thanh toán và trạng thái hoàn tiền nếu nghiệp vụ yêu cầu.

Yêu cầu bắt buộc:

- Idempotency.
- Chống xử lý webhook trùng lặp.
- Unique transaction reference.
- Kiểm tra ownership của đơn hàng và thiệp.
- Không tin giá tiền gửi từ frontend.
- Không tự xác nhận PAID khi chưa có bằng chứng thanh toán.
- Không tạo doanh thu trùng.
- Không hoàn tiền vượt quá số tiền đã thanh toán.
- Không tự động xuất bản thiệp ngoài ý muốn của khách hàng.
- Không đánh dấu REFUNDED nếu chưa thực hiện hoặc xác nhận hoàn tiền thật.

Nếu nhà cung cấp không hỗ trợ hoàn tiền tự động, xây dựng quy trình hoàn tiền thủ công có chứng từ và xác nhận của Owner.

Webhook sử dụng HTTPS public endpoint trên môi trường staging hoặc production. Localhost sử dụng mock hoặc tunnel có kiểm soát, không dùng chung dữ liệu production.

## X. Quản lý gói dịch vụ và entitlement

Route: `/admin/plans`

Chuyển cấu hình gói FREE, BASIC, PREMIUM từ hardcode sang database.

Không thay đổi chính sách giá hiện tại một cách tùy ý.

Owner có thể quản lý:

- Tên gói.
- Mô tả.
- Giá gốc.
- Giá bán.
- Thời gian hiệu lực.
- Thời gian lưu trữ.
- Số lượng thiệp.
- Số lượng ảnh.
- Dung lượng.
- Số lượng khách mời.
- Quyền sử dụng mẫu cao cấp.
- Quyền sử dụng hiệu ứng.
- Quyền sử dụng nhạc.
- QR mừng cưới.
- Xuất danh sách RSVP.
- Watermark của nền tảng.
- Custom domain.
- Quyền lợi bổ sung.
- Thứ tự hiển thị.
- Gói nổi bật.
- Trạng thái kinh doanh.

Tạo Entitlement Service kiểm tra quyền sử dụng tại backend.

Đồng bộ cấu hình với:

- Trang bảng giá public.
- Chi tiết mẫu thiệp.
- Trình chỉnh sửa.
- Checkout.
- Dashboard khách hàng.
- Thiệp đã xuất bản.

Đơn hàng phải lưu snapshot của giá và quyền lợi tại thời điểm mua.

Không thay đổi hồi tố quyền lợi khách hàng đã thanh toán nếu không có chính sách và quy trình migration rõ ràng.

Bổ sung quản lý hết hạn, gia hạn và nâng cấp gói.

Tính năng thuê bao đối tác triển khai sau khi nghiệp vụ thanh toán một lần đã ổn định.

## XI. Tài chính và quản trị vốn của Owner

Route: `/admin/finance`

Xây dựng trung tâm quản lý tài chính nội bộ.

### 1. Doanh thu

- Doanh thu từng ngày, tháng, quý, năm.
- Doanh thu theo gói.
- Doanh thu theo mẫu thiệp.
- Doanh thu theo nguồn khách hàng.
- Doanh thu từ đối tác.
- Tổng tiền hoàn.
- Phí thanh toán.

### 2. Chi phí vận hành

- Hosting.
- VPS.
- Database.
- Object Storage.
- CDN.
- Domain.
- Email.
- SMS.
- API.
- AI.
- Phần mềm.
- Marketing.
- Bản quyền tài nguyên.
- Chi phí khác.

Hỗ trợ chi phí một lần và chi phí định kỳ, ngày đến hạn, trạng thái thanh toán, chứng từ và ghi chú.

### 3. Vốn đầu tư Owner

- Góp vốn ban đầu.
- Bổ sung vốn.
- Hoàn vốn.
- Owner thanh toán chi phí bằng tiền cá nhân.
- Phân biệt tiền cá nhân và tiền của dự án.
- Tổng vốn đã đầu tư.
- Vốn còn lại.
- Lịch sử biến động vốn.

Không tính vốn góp là doanh thu.

### 4. Báo cáo

- Doanh thu thuần.
- Chi phí vận hành.
- Lợi nhuận quản trị.
- Dòng tiền vào.
- Dòng tiền ra.
- Số dư theo tài khoản.
- Chi phí trung bình tháng.
- Điểm hòa vốn.
- Thời gian dự kiến duy trì hoạt động nếu dòng tiền không đổi.
- Tỷ lệ hoàn vốn đầu tư, có nêu rõ công thức.

Sử dụng BigDecimal và NUMERIC cho tiền tệ. Không dùng số thực dấu phẩy động để tính tiền.

Không hardcode KPI hoặc tự sinh doanh thu giả.

Sổ tài chính cần lịch sử điều chỉnh, chống ghi nhận trùng và không cho xóa tùy ý các giao dịch đã ghi sổ.

Các báo cáo này phục vụ quản trị nội bộ, không tự nhận là báo cáo kế toán hoặc thuế đạt chuẩn pháp lý.

## XII. Media Asset Management

Route: `/admin/media`

Xây dựng thư viện tài nguyên tập trung.

Các nhóm:

- Ảnh bìa.
- Ảnh demo.
- Ảnh khách hàng.
- Video demo.
- Audio.
- Font chữ.
- Texture.
- SVG.
- Animation assets.

Chức năng:

- Upload nhiều file.
- Drag and drop.
- Tìm kiếm.
- Lọc theo định dạng và dung lượng.
- Preview.
- Quản lý metadata.
- Quản lý quyền truy cập.
- Tìm tài nguyên trùng bằng checksum.
- Kiểm tra nơi tài nguyên đang được sử dụng.
- Thay thế có kiểm soát.
- Quản lý version.
- Cảnh báo tài nguyên lỗi.
- Theo dõi dung lượng theo người dùng.
- Tìm tài nguyên không còn được tham chiếu.
- Xóa mềm và khôi phục.

Không xóa file đang được tham chiếu bởi mẫu hoặc thiệp khách hàng.

Kiểm tra MIME thực tế, file signature, kích thước, nội dung và tên file. Không chỉ tin MIME từ client.

Thiết kế Storage Abstraction để có thể sử dụng local storage trong development và S3-compatible Object Storage/CDN trong production.

Tài nguyên riêng tư phải sử dụng cơ chế cấp quyền phù hợp.

### Tối ưu ảnh

- Tạo thumbnail.
- Tạo responsive image variants.
- WebP hoặc AVIF khi phù hợp.
- Giữ ảnh gốc nếu cần chỉnh sửa.
- Lazy loading.
- Cache.
- Không upload lại file không thay đổi.

### Tối ưu video demo

- Poster image.
- Tạo phiên bản video đã nén.
- Hỗ trợ MP4/H.264 tương thích rộng.
- HTTP Range Request.
- CDN caching.
- Lazy loading.
- Chỉ tải video khi cần.
- Preload metadata hoặc none tùy ngữ cảnh.
- Dừng video khi đóng modal.
- Hủy request không còn cần thiết.
- Tránh remount player khi thay đổi dữ liệu không liên quan.
- Không tải hàng loạt video trên trang danh sách mẫu.
- Retry khi tải thất bại.
- Trạng thái video PROCESSING, READY và FAILED.
- Theo dõi thời gian tải, buffering và lỗi phát.

Sử dụng xử lý nền cho các tác vụ chuyển mã nặng, ưu tiên giải pháp đơn giản phù hợp dự án một người vận hành.

## XIII. CMS quản lý nội dung website

Route: `/admin/website`

Owner có thể quản lý nội dung mà không cần chỉnh sửa source code cho mỗi thay đổi nhỏ.

Các trang:

- Trang chủ.
- Về Lovea.
- Mẫu thiệp.
- Bảng giá.
- Hỗ trợ.
- FAQ.
- Điều khoản.
- Chính sách quyền riêng tư.
- Chính sách hoàn tiền.

Các thành phần:

- Hero.
- Banner.
- CTA.
- Bộ sưu tập nổi bật.
- Nội dung giới thiệu.
- Câu hỏi thường gặp.
- Thông tin liên hệ.
- Footer.
- Social links.
- Thông báo hệ thống.

Bổ sung draft, preview, publish, version history và rollback.

Không cho CMS thực thi JavaScript hoặc HTML chưa được kiểm soát.

Không làm hỏng bố cục và animation hiện có của trang chủ Lovea, bao gồm dual-row infinite marquee.

Không tự thay đổi thiết kế public website ngoài phạm vi cần thiết.

## XIV. SEO & GEO Management

Route: `/admin/website/seo`

Quản lý:

- SEO title.
- Meta description.
- Canonical URL.
- Open Graph.
- Social sharing image.
- Robots directives.
- Sitemap XML.
- Structured data.
- Breadcrumb.
- URL redirects.
- Trang lỗi 404.
- Internal links.
- Metadata theo danh mục mẫu thiệp.
- Metadata theo ngôn ngữ.

Bổ sung kiểm tra SEO:

- Title bị thiếu hoặc trùng.
- Description bị thiếu.
- Broken links.
- Ảnh thiếu alt text.
- Canonical sai.
- Trang không thể index.
- Redirect loop.
- Sitemap lỗi.

Hỗ trợ GEO thông qua nội dung dễ hiểu, thông tin thương hiệu nhất quán, dữ liệu có cấu trúc, FAQ phù hợp, chính sách rõ ràng và nội dung có thể truy cập bởi công cụ tìm kiếm.

Không đảm bảo thứ hạng SEO hoặc khả năng được AI trích dẫn nếu chưa có bằng chứng.

Thiệp riêng tư của khách hàng mặc định không được đưa vào sitemap hoặc index nếu khách hàng chưa chủ động cho phép.

## XV. Customer Support Center

Route: `/admin/support`

Xây dựng hệ thống ticket hỗ trợ.

Chức năng:

- Tạo ticket.
- Nhận yêu cầu từ khách hàng.
- Phân loại lỗi.
- Mức độ ưu tiên.
- Tìm kiếm.
- Trao đổi.
- Đính kèm ảnh/video lỗi.
- Gắn với khách hàng, thiệp hoặc đơn hàng.
- Ghi chú nội bộ.
- Lịch sử xử lý.
- Mẫu câu trả lời nhanh.
- Đóng và mở lại ticket.
- Theo dõi thời gian phản hồi.

Trạng thái:

OPEN, IN_PROGRESS, WAITING_CUSTOMER, RESOLVED, CLOSED.

Danh mục:

- Lỗi chỉnh sửa.
- Lỗi ảnh/video.
- Lỗi animation.
- Lỗi đăng nhập.
- Lỗi xuất bản.
- Lỗi thanh toán.
- Hoàn tiền.
- Gia hạn.
- Yêu cầu tính năng.

Hạn chế gửi thông tin nhạy cảm của khách hàng trong nội dung thông báo hoặc hệ thống log.

## XVI. Marketing và voucher

Route: `/admin/marketing`

Quản lý mã giảm giá:

- Mã voucher.
- Giảm theo phần trăm.
- Giảm theo số tiền.
- Giá trị đơn tối thiểu.
- Mức giảm tối đa.
- Gói được áp dụng.
- Ngày bắt đầu và kết thúc.
- Tổng số lượt sử dụng.
- Giới hạn theo khách hàng.
- Trạng thái.

Kiểm tra voucher tại backend, chống sử dụng vượt giới hạn khi có request đồng thời.

Bổ sung quản lý chiến dịch, UTM, referral, tỷ lệ chuyển đổi và báo cáo hiệu quả.

Không xây dựng hệ thống marketing automation quá phức tạp trong giai đoạn đầu.

## XVII. Studio, đại lý và Wedding Planner

Route: `/admin/partners`

Thiết kế khả năng mở rộng cho đối tác.

Quản lý:

- Hồ sơ đối tác.
- Studio.
- Wedding Planner.
- Đại lý.
- Trạng thái hợp tác.
- Gói đối tác.
- Số lượng thiệp.
- Hạn mức.
- Chiết khấu.
- Hoa hồng.
- Đơn hàng.
- Đối soát.
- Doanh thu.
- Gia hạn.
- Branding riêng nếu có trong gói.

Dữ liệu phải được cô lập theo phạm vi đối tác.

Đối tác không được truy cập khách hàng hoặc dữ liệu kinh doanh của đối tác khác.

Không tự kích hoạt tính năng white-label, hoa hồng hoặc thuê bao khi chính sách kinh doanh chưa được xác định.

## XVIII. Analytics Center

Route: `/admin/analytics`

Theo dõi funnel:

Truy cập website → Xem mẫu → Xem preview → Tạo thiệp → Chỉnh sửa → Checkout → Thanh toán → Xuất bản → Chia sẻ.

Các event đề xuất:

- template_view
- preview_open
- preview_video_start
- preview_video_error
- invitation_create
- editor_open
- editor_save_success
- editor_save_error
- image_replace
- invitation_publish
- invitation_publish_error
- checkout_start
- payment_success
- payment_failed
- invitation_share
- guest_link_created
- rsvp_submit

Báo cáo:

- Mẫu thiệp được xem nhiều.
- Mẫu thiệp được sử dụng nhiều.
- Mẫu thiệp tạo doanh thu tốt.
- Tỷ lệ bỏ dở editor.
- Tỷ lệ checkout thành công.
- Tỷ lệ nâng cấp gói.
- Hiệu quả video demo.
- Thời gian tải.
- Nguồn truy cập.
- Phân bổ thiết bị.

Không ghi nội dung thiệp, thông tin cá nhân hoặc token bí mật vào analytics event.

Không sử dụng lượt xem giả hoặc tự tạo số liệu marketing.

## XIX. System Operations

Route: `/admin/system`

Xây dựng trung tâm theo dõi hệ thống.

### System Health

- API health.
- Database health.
- Storage health.
- CDN availability.
- Payment integration.
- Webhook status.
- OAuth integration.
- Email service.
- Background jobs.
- Response time.
- Error rate.
- Dung lượng.
- CPU/RAM nếu có nguồn dữ liệu thực tế.

### Error Monitoring

- API error.
- Frontend error.
- Editor error.
- Publish error.
- Media error.
- Payment error.
- Correlation ID.
- Thời gian phát sinh.
- Mức độ nghiêm trọng.
- Trạng thái xử lý.

Không hiển thị secret, token, nội dung riêng tư hoặc raw stack trace nhạy cảm cho người không có quyền.

### Background Jobs

- Job đang chờ.
- Job đang chạy.
- Job thành công.
- Job thất bại.
- Retry.
- Dead-letter hoặc cơ chế tương đương.
- Chống chạy trùng.

### Feature Flags

Cho phép bật/tắt tính năng theo môi trường hoặc đối tượng được phép.

Ví dụ:

- Quick Image Replace.
- Bulk Guest Links.
- Video Demo V2.
- New Editor.
- Partner Program.

Feature Flags phải được backend kiểm soát đối với quyền lợi và chức năng nhạy cảm.

### Deployment Center

Hiển thị thông tin phiên bản nếu có dữ liệu CI/CD thực tế:

- Phiên bản.
- Commit SHA.
- Môi trường.
- Thời gian triển khai.
- Trạng thái build.
- Trạng thái kiểm thử.
- Release notes.

Không thêm nút thực thi shell command tùy ý từ Admin.

Các thao tác triển khai production và rollback phải đi qua quy trình CI/CD được bảo vệ.

## XX. Backup & Recovery

Route: `/admin/system/backups`

Xây dựng chiến lược sao lưu:

- PostgreSQL.
- Template metadata.
- Invitation editor data.
- Media metadata.
- Tài nguyên media.
- Cấu hình nghiệp vụ cần thiết.

Hỗ trợ:

- Lịch sao lưu.
- Danh sách bản sao lưu.
- Trạng thái.
- Dung lượng.
- Thời gian tạo.
- Checksum.
- Chính sách lưu giữ.
- Cảnh báo sao lưu thất bại.
- Kiểm thử khôi phục.
- Ghi nhận RPO/RTO mục tiêu và thực tế.

Secret phải được quản lý và sao lưu theo cơ chế bảo mật riêng.

Khôi phục dữ liệu phải được thực hiện thử nghiệm trên môi trường cô lập trước khi phục hồi production.

Không cho phép khôi phục đè toàn bộ production bằng một thao tác đơn giản không có xác thực lại và xác nhận rõ ràng.

## XXI. Settings & Security Center

Route: `/admin/settings`

Các nhóm cấu hình:

- Thông tin Lovea.
- Tên miền.
- Email hỗ trợ.
- Hotline.
- Zalo.
- Locale.
- Timezone.
- Currency.
- Watermark của nền tảng.
- Maintenance mode.
- Chính sách lưu trữ.
- SePay.
- VietQR.
- Google OAuth.
- Facebook OAuth.
- Media Storage.
- CDN.
- Email.
- Notification.
- Giới hạn upload.
- Rate limiting phù hợp.
- Tài khoản Owner.
- 2FA.
- Recovery code.
- Phiên đăng nhập.
- Audit log.

Tách cấu hình public, cấu hình nội bộ và secret.

Không lưu secret vào localStorage, source code hoặc trả secret đầy đủ trong API.

Chỉ hiển thị giá trị đã che và trạng thái kết nối đối với cấu hình nhạy cảm.

Maintenance mode không được chặn Owner truy cập để xử lý sự cố.

Bổ sung khả năng lựa chọn phạm vi bảo trì để hạn chế ảnh hưởng đến các thiệp cưới đã xuất bản.

## XXII. Audit Log

Route: `/admin/settings/audit-logs`

Mọi thay đổi nhạy cảm cần lưu audit log tại backend:

- Actor ID.
- Role.
- Action.
- Resource type.
- Resource ID.
- Thời gian.
- Correlation ID.
- Lý do thao tác.
- Trạng thái trước và sau đã loại bỏ dữ liệu nhạy cảm.
- Kết quả thực hiện.

Các hành động cần ghi nhận:

- Đăng nhập.
- Đăng xuất.
- Thay đổi quyền.
- Khóa tài khoản.
- Thay đổi giá.
- Xác nhận thanh toán.
- Hoàn tiền.
- Thay đổi template.
- Xuất bản.
- Rollback.
- Xóa dữ liệu.
- Thay đổi cấu hình.
- Thay đổi vốn và chi phí.
- Xuất dữ liệu khách hàng.

Audit log không được chỉnh sửa hoặc xóa tùy ý bằng giao diện thông thường.

## XXIII. Database Architecture

Kiểm tra toàn bộ bảng và Flyway migration hiện tại trước khi thêm database schema mới.

Các nhóm bảng đề xuất, chỉ bổ sung những bảng thực sự còn thiếu:

| Domain | Tables |
|---|---|
| Authentication | users, roles, permissions, user_roles, auth_sessions |
| Security | mfa_credentials, recovery_codes, audit_logs |
| Templates | wedding_templates, template_versions, template_categories, template_assets |
| Invitations | wedding_invitations, invitation_versions, invitation_publish_logs |
| Guests | guests, guest_responses |
| Media | media_assets, media_variants, media_references, media_jobs |
| Pricing | pricing_plans, plan_versions, plan_entitlements |
| Payments | pricing_orders, payment_transactions, payment_webhook_events, refunds |
| Finance | finance_ledger, operating_expenses, capital_fundings |
| Customers | customer_notes |
| Support | support_tickets, support_messages |
| CMS | cms_pages, cms_page_versions, seo_metadata, redirects |
| Marketing | coupons, coupon_redemptions, campaigns |
| Partners | partners, partner_memberships, partner_subscriptions |
| Analytics | analytics_events, analytics_daily_aggregates |
| System | system_settings, feature_flags, background_jobs, backup_records |

Không tạo bảng trùng với nghiệp vụ đã tồn tại.

Quy chuẩn:

- UUID primary key theo convention hiện tại.
- PostgreSQL snake_case.
- Timestamp UTC.
- Foreign key.
- Unique constraint.
- Check constraint.
- Index theo truy vấn thực tế.
- Database transaction.
- Optimistic locking hoặc concurrency control khi phù hợp.
- Soft delete đối với nghiệp vụ cần khôi phục.
- Pagination.
- Migration có khả năng kiểm chứng.
- Chính sách lưu giữ dữ liệu.

Không sửa nội dung migration đã được áp dụng trên production.

Tạo migration mới để bổ sung và backfill dữ liệu.

## XXIV. Backend API

Tạo nhóm API quản trị thống nhất:

`/api/v1/admin/**`

API đề xuất:

| Module | API prefix |
|---|---|
| Dashboard | /api/v1/admin/dashboard |
| Templates | /api/v1/admin/templates |
| Invitations | /api/v1/admin/invitations |
| Customers | /api/v1/admin/customers |
| Orders | /api/v1/admin/orders |
| Payments | /api/v1/admin/payments |
| Refunds | /api/v1/admin/refunds |
| Plans | /api/v1/admin/plans |
| Finance | /api/v1/admin/finance |
| Media | /api/v1/admin/media |
| Support | /api/v1/admin/support |
| CMS | /api/v1/admin/cms |
| SEO | /api/v1/admin/seo |
| Marketing | /api/v1/admin/marketing |
| Partners | /api/v1/admin/partners |
| Analytics | /api/v1/admin/analytics |
| Settings | /api/v1/admin/settings |
| System | /api/v1/admin/system |
| Audit | /api/v1/admin/audit-logs |

Đây là contract đề xuất. Kiểm tra API hiện có trước khi tạo mới để tránh trùng lặp.

Mỗi API cần:

- Authentication.
- Authorization.
- Input validation.
- DTO.
- Error handling.
- Transaction khi cần.
- Pagination.
- Search.
- Filter.
- Sort.
- Logging.
- OpenAPI documentation.
- Integration test.

Sử dụng ApiResponse và PagedResponse hiện tại nếu phù hợp.

Không trả trực tiếp JPA entity chứa dữ liệu nhạy cảm.

## XXV. Frontend Architecture

Giữ nguyên ứng dụng Admin React/TypeScript/Vite hiện tại.

Mở rộng theo kiến trúc:

```text
fe/admin/src/
  app/
  components/
    layout/
    ui/
    tables/
    charts/
    forms/
    feedback/
  features/
    auth/
    dashboard/
    templates/
    invitations/
    customers/
    orders/
    payments/
    plans/
    finance/
    media/
    cms/
    support/
    marketing/
    partners/
    analytics/
    system/
    settings/
  services/
  hooks/
  stores/
  types/
  utils/
  styles/
```

Đây là cấu trúc mục tiêu tham khảo. Không di chuyển hàng loạt file đang hoạt động nếu không cần.

Chuyển AdminStoreContext sang cơ chế dữ liệu API thật theo từng domain.

Ưu tiên sử dụng công cụ đã có trong dependencies. Có thể cân nhắc TanStack Query cho server state, React Hook Form và Zod cho form validation nếu phù hợp.

localStorage chỉ dùng cho dữ liệu không nhạy cảm như theme hoặc tùy chọn hiển thị.

Không sử dụng localStorage làm nguồn dữ liệu cho:

- Đơn hàng.
- Thanh toán.
- Sổ tài chính.
- Quyền người dùng.
- Trạng thái bảo mật.
- Mẫu thiệp production.
- Thông tin khách hàng.

Mock data chỉ được sử dụng trong test hoặc môi trường development được tách biệt.

## XXVI. UI/UX Design System

Giữ tinh thần Liquid Glass của Admin hiện tại, kết hợp SaaS Dashboard chuyên nghiệp và nhận diện Lovea.

Phong cách:

- Modern SaaS.
- Premium.
- Minimal.
- Editorial nhẹ.
- Liquid Glass có kiểm soát.
- Dark mode và Light mode.

Không lạm dụng blur, gradient, shadow, 3D và hiệu ứng chuyển động tại các màn hình quản trị dữ liệu.

Ưu tiên khả năng đọc, tốc độ thao tác và mật độ thông tin hợp lý.

Layout:

- Sidebar thu gọn/mở rộng.
- Header.
- Global Search.
- Breadcrumb.
- Page Title.
- Action Toolbar.
- Filter Bar.
- Content Area.
- Notification Center.
- Owner Profile.
- Contextual Detail Drawer.

Tạo component dùng chung:

- DataTable.
- FilterBar.
- SearchInput.
- StatusBadge.
- MetricCard.
- ChartCard.
- Pagination.
- DetailDrawer.
- ConfirmationDialog.
- FormField.
- DateRangePicker.
- EmptyState.
- ErrorState.
- LoadingSkeleton.
- Toast.
- BulkActionBar.

Mỗi màn hình phải xử lý:

- Loading.
- Empty.
- Error.
- Success.
- Forbidden.
- Offline/network failure.
- Validation error.
- Không tìm thấy dữ liệu.

Toast thành công chỉ xuất hiện sau khi backend xác nhận thao tác thành công.

Hỗ trợ điều hướng bàn phím, focus state, contrast, reduced motion và responsive Desktop/Tablet/Mobile.

## XXVII. Performance

Yêu cầu:

- Route-level code splitting.
- Lazy loading module nặng.
- Server-side pagination.
- Query caching.
- Request deduplication.
- Debounce tìm kiếm.
- Hủy request không còn sử dụng.
- Virtualized table khi dữ liệu đủ lớn.
- Tối ưu truy vấn database.
- Tránh N+1 query.
- Tạo index dựa trên truy vấn thực tế.
- Tối ưu ảnh/video.
- Không tải toàn bộ template assets khi mở dashboard.
- Không tải toàn bộ database về frontend.
- Không sử dụng animation gây ảnh hưởng thao tác nhập liệu.

Không thêm Redis, message broker hoặc hệ thống phân tán nếu chưa chứng minh được nhu cầu.

Đo performance baseline trước và sau thay đổi.

## XXVIII. Tự động hóa cho Owner

Vì dự án chỉ có một người vận hành, ưu tiên các quy trình tự động:

- Đối soát thanh toán.
- Cấp quyền lợi gói.
- Phát hiện thiệp xuất bản lỗi.
- Phát hiện lỗi video demo.
- Cảnh báo thiệp sắp hết hạn.
- Nhắc chi phí định kỳ.
- Cảnh báo dung lượng.
- Cảnh báo API lỗi.
- Sao lưu định kỳ.
- Kiểm tra job thất bại.
- Phát hiện giao dịch bất thường.
- Tổng hợp báo cáo kinh doanh.
- Cảnh báo tên miền và dịch vụ sắp hết hạn nếu có nguồn dữ liệu.

Tạo Notification Center tập trung.

Thông báo phân loại INFO, WARNING và CRITICAL.

Gộp cảnh báo trùng lặp, có trạng thái đã đọc và đã xử lý.

Các tác vụ tự động có thể gây mất dữ liệu, hoàn tiền hoặc thay đổi quan trọng phải yêu cầu cơ chế phê duyệt thích hợp.

## XXIX. Testing & QA

Xây dựng đầy đủ:

- Unit Test.
- Integration Test.
- API Contract Test.
- Database Migration Test.
- Security Test.
- E2E Test.
- Regression Test.
- Performance Test.
- Responsive Test.
- Accessibility Test.

Sử dụng JUnit, Spring Boot Test, MockMvc, Testcontainers và Playwright nếu phù hợp với môi trường hiện tại.

Các kịch bản bắt buộc:

1. Khách chưa đăng nhập không thể truy cập API Admin.
2. USER không thể truy cập quyền OWNER.
3. Người dùng không thể đọc đơn hàng của người khác.
4. Người dùng không thể tự xác nhận thanh toán.
5. Webhook trùng không tạo doanh thu hoặc entitlement trùng.
6. Giao dịch sai số tiền được đưa vào đối soát.
7. Hoàn tiền không vượt tổng số tiền đã thanh toán.
8. Giá mới không thay đổi đơn hàng cũ.
9. Mẫu thiệp bị ẩn không xuất hiện với khách mới.
10. Thiệp cũ vẫn hoạt động khi xuất bản template version mới.
11. Rollback mẫu thành công.
12. Thay ảnh không làm mất animation hoặc crop.
13. Video demo tải đúng ở modal và editor.
14. Xuất bản thiệp thất bại có thông báo rõ ràng.
15. Owner thu hồi phiên đăng nhập thành công.
16. Tài nguyên đang được sử dụng không thể bị xóa tùy ý.
17. Doanh thu, chi phí, vốn và hoàn tiền được tính đúng.
18. Dashboard phản ánh dữ liệu backend.
19. Dữ liệu không mất khi refresh hoặc đổi trình duyệt.
20. Backup có thể khôi phục trong môi trường kiểm thử.

Test dữ liệu lớn theo quy mô dự kiến và ghi rõ cấu hình kiểm thử. Không coi kết quả chạy local là bằng chứng chịu tải production.

## XXX. Deployment & Release

Tách biệt:

- Development.
- Testing.
- Staging.
- Production.

Mỗi môi trường phải có database, cấu hình, OAuth credentials và payment configuration phù hợp.

Không sử dụng dữ liệu thật của khách hàng trong test nếu chưa được xử lý an toàn.

CI/CD cần thực hiện:

1. Install dependencies.
2. Lint.
3. Type check.
4. Unit test.
5. Backend integration test.
6. Build frontend và backend.
7. Migration validation.
8. E2E test trên staging.
9. Security scan.
10. Backup và kiểm tra điều kiện release.
11. Deploy theo cơ chế phê duyệt.
12. Smoke test.
13. Theo dõi lỗi sau deploy.
14. Rollback khi không đạt tiêu chí.

Không tự động merge hoặc deploy production nếu chưa được Owner cho phép.

## XXXI. Quy trình triển khai bằng Spec Kit

Tuân thủ AGENTS.md và GitHub Spec Kit hiện có.

Thực hiện theo thứ tự:

1. Constitution.
2. Specify.
3. Clarify.
4. Plan.
5. Checklist.
6. Tasks.
7. Analyze.
8. Implement.
9. Converge.

Không viết code hàng loạt trước khi hoàn thành audit, thiết kế database, API contract và phân tích regression.

### Phase 0 — Audit

Phân tích toàn bộ mã nguồn, lập danh sách chức năng đã có và còn thiếu, xác định dependency và rủi ro.

### Phase 1 — Security Foundation

Hoàn thiện authentication, authorization, OWNER role, JWT, protected route, session và audit log.

Vô hiệu hóa confirm-mock production và khắc phục API public không phù hợp.

### Phase 2 — Core Backend Integration

Kết nối dashboard, templates, invitations, customers và orders với backend thật.

Loại bỏ seedData khỏi production runtime.

### Phase 3 — Payment & Entitlement

Hoàn thiện SePay, đối soát, webhook, hoàn tiền, pricing plan và quyền lợi từng gói.

### Phase 4 — Template & Media Operations

Hoàn thiện quản lý mẫu, versioning, preview, ảnh, video demo, storage, editor compatibility và kiểm tra hàng loạt.

### Phase 5 — Owner Finance

Hoàn thiện doanh thu, sổ tài chính, chi phí, vốn đầu tư, dòng tiền và báo cáo.

### Phase 6 — Business Operations

Hoàn thiện CMS, SEO/GEO, support, analytics và notification.

### Phase 7 — Business Expansion

Bổ sung voucher, marketing, studio, đại lý, wedding planner và các tính năng đối tác đã được xác định rõ nghiệp vụ.

### Phase 8 — Production Hardening

Hoàn thiện monitoring, backup, recovery, performance, CI/CD và security hardening.

Mỗi phase phải có acceptance criteria, test, migration plan, rollback plan và báo cáo thay đổi.

Không triển khai tất cả module đồng thời.

## XXXII. Tài liệu đầu ra bắt buộc

Tạo hoặc cập nhật các tài liệu trong thư mục docs/specs phù hợp với convention dự án:

```text
admin-owner-audit.md
admin-owner-sitemap.md
admin-owner-architecture.md
admin-owner-gap-analysis.md
admin-owner-database-erd.md
admin-owner-api-contract.md
admin-owner-permission-matrix.md
admin-owner-payment-flow.md
admin-owner-finance-flow.md
admin-owner-test-cases.md
admin-owner-deployment-plan.md
admin-owner-implementation-roadmap.md
admin-owner-final-report.md
```

Tạo báo cáo cuối cùng với:

| Module | Frontend | Backend | Database | API | Security | Test | Status |

Phân biệt rõ đã triển khai, đã kiểm thử, chưa kiểm thử, chưa hoàn thành và bị chặn bởi thiếu cấu hình bên ngoài.

## XXXIII. Definition of Done

Một chức năng chỉ được đánh dấu hoàn thành khi:

- Có UI hoạt động.
- Có backend thật.
- Có dữ liệu lưu vào database.
- Có API rõ ràng.
- Có kiểm tra quyền.
- Có xử lý lỗi.
- Có kiểm tra dữ liệu đầu vào.
- Có test phù hợp.
- Có tài liệu.
- Không gây regression cho website public.
- Không mất dữ liệu khi refresh.
- Không phụ thuộc seedData trên production.
- Không sử dụng dữ liệu giả thay cho giao dịch thật.

Không báo cáo hoàn thành khi chỉ mới tạo giao diện, nút bấm, route, dữ liệu mẫu hoặc API chưa được kết nối.

## XXXIV. Yêu cầu thực thi cuối cùng

Hãy bắt đầu bằng việc kiểm tra trạng thái Git, đọc AGENTS.md, audit toàn bộ hệ thống Admin và Owner hiện tại.

Sau đó lập kế hoạch, chia task và triển khai tuần tự theo mức ưu tiên.

Giữ nguyên các chức năng đang hoạt động tốt.

Không tạo component, API, database table hoặc service trùng lặp.

Nếu một chức năng đã được triển khai đầy đủ thì giữ nguyên hoặc chỉ tối ưu khi có bằng chứng cần thiết.

Không tự ý thay đổi chính sách kinh doanh, giá bán, quyền lợi đã cam kết, dữ liệu thanh toán hoặc dữ liệu khách hàng.

Nếu thiếu credential, tài liệu nhà cung cấp hoặc quyền truy cập môi trường, ghi rõ blocker và không giả lập kết quả production.

Mục tiêu cuối cùng: Lovea Control Center phải trở thành hệ thống quản trị SaaS thống nhất, an toàn, dễ mở rộng và đủ khả năng để một Owner vận hành toàn bộ nền tảng thiệp cưới online một cách hiệu quả.