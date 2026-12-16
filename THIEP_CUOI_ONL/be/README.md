# Backend

Spring Boot 4.0.10, Java 27 (JDK 27.0.1.1), Maven; mã nguồn theo domain dưới `src/main/java/vn/thiepcuoi`.

Các module `auth`, `user`, `invitation`, `template`, `guest`, `rsvp`, `media`, `order` nhóm controller, DTO, service, entity và repository theo nghiệp vụ. `common` chứa cấu hình, bảo mật và xử lý lỗi. Spring tự phát hiện các thành phần nên thiếu import trực tiếp không đồng nghĩa file thừa.

```powershell
.\mvnw.cmd spring-boot:run
```

Chạy từ thư mục `be`. Maven tự đọc file riêng `be/.env` qua cấu hình plugin, nạp JWT/MFA, cookie local và OAuth đã chuẩn bị; giữ terminal mở, dùng Ctrl+C để dừng. File `.env` được Git bỏ qua và không được đóng gói trong JAR.

Máy mới/checkout mới chuẩn bị cấu hình một lần bằng `.\start.cmd -PrepareOnly`, rồi chạy Maven như trên. Công cụ dùng lại `.jwt-local-secret` và `.admin-mfa-local-key`; chỉ tạo khóa khi chưa có, không ghi đè `.env` hiện hữu. Có thể tiếp tục dùng `.\start.cmd` hoặc `.\start.cmd -Offline`. Từ thư mục `THIEP_CUOI_ONL`, lệnh tương đương là `npm run dev:be`. Chạy kiểm thử bằng `.\mvnw.cmd test`.

Launcher nạp `JWT_SECRET` đã cấu hình hoặc tạo và dùng lại khóa ngẫu nhiên riêng trong `.jwt-local-secret` (đã được Git ignore). Script không in khóa và tự nạp cấu hình Google OAuth local nếu có. Giữ file khóa riêng tư; không cần chép khóa vào source code hoặc README.

Trên Windows, `.\mvnw.cmd` và `.\mvn.cmd` dùng Maven 3.9.9 đã cài tại `D:\developer\tools`. Maven chạy bằng JDK 21 từ `%USERPROFILE%\.jdks\openjdk-21.0.1`. Toolchain trong `.mvn/toolchains.xml` chọn JDK 27 từ `C:\Program Files\Java\jdk-27.0.1.1` để biên dịch, chạy kiểm thử và khởi động Spring Boot. Có thể đổi hai đường dẫn bằng `LOVEA_MAVEN_JAVA_HOME` và `LOVEA_JDK27_HOME`. Khi thiếu JDK 21, launcher dùng JDK 27 cho Maven và cảnh báo từ thư viện Maven cũ có thể xuất hiện lại. Lệnh `mvn` toàn cục dùng cấu hình Java của máy.

Cả `mvn`, `.\mvn.cmd` và `.\mvnw.cmd` khi gọi `spring-boot:run` đều dùng cấu hình `.env` của checkout này. Tham số JVM cấu hình riêng không bị mất khi truyền thêm `-Dspring-boot.run.arguments`. Spring Boot 4 sử dụng Jackson 3 và starter Flyway riêng.

Nếu thiếu `JWT_SECRET`, chạy `.\start.cmd -PrepareOnly` để chuẩn bị `.env` rồi chạy lại Maven. Nếu `.env` đã có do bạn cấu hình, công cụ giữ nguyên file; điền các giá trị còn thiếu theo `.env.example`. File dùng cú pháp Java properties `KEY=value`, không bọc giá trị bằng dấu nháy. Biến môi trường được cấp rõ ưu tiên hơn giá trị trong file. Không thêm khóa mặc định vào `application.yml`. Chạy JAR/staging/production vẫn phải cấp cấu hình bảo mật riêng; ứng dụng không tự đọc `.env` của Maven.

`src/main/resources/application.yml` cấu hình ứng dụng; `db/migration` chứa migration Flyway. Biến môi trường: `DB_URL`, `DB_USER`, `DB_PASSWORD`, `SERVER_PORT`, `CORS_ALLOWED_ORIGINS`, `JWT_SECRET`, `UPLOAD_DIR`. Bật PostgreSQL từ app root: `docker compose up -d postgres`.

`uploads/` chứa media, `target/` là đầu ra Maven. Catalog chuẩn là `../fe/web/src/services/fullTemplateCatalog.json`; bản backend ở `src/main/resources/data/fullTemplateCatalog.json` phải giống nguyên byte. Từ app root, chạy `npm run catalog:sync` để đồng bộ từ bản FE đã review, `npm run catalog:check` để kiểm tra mà không ghi file, và `npm run test:catalog` để chạy kiểm thử. Lệnh sync không tái sinh metadata hoặc sửa database đã seed; initializer chỉ dùng JSON khi chưa có template.

Cổng local mặc định: API `8093`, PostgreSQL `127.0.0.1:15433` (database `wedding_invitation`). Frontend dùng `5183`, admin dùng `5184`; CORS trong `application.yml` và cấu hình MVC dùng chung danh sách origin. Các biến môi trường đã đặt sẽ ghi đè giá trị mặc định này.

## Đăng nhập Owner Admin

Chạy `start-local.ps1` để áp dụng các migration Flyway hiện có và nạp khóa MFA riêng từ file được Git ignore
`.admin-mfa-local-key`. Giữ file này cùng bản sao lưu DB: thay khóa sẽ làm mất khả năng
giải mã khóa Authenticator đã đăng ký. Launcher local đặt cookie phù hợp HTTP; ứng dụng
mặc định dùng cookie Secure. Môi trường HTTPS cần cấp `ADMIN_MFA_KEY` (Base64 của đúng
32 byte ngẫu nhiên), `ADMIN_ALLOWED_ORIGINS` chính xác và `ADMIN_COOKIE_SECURE=true`.

Tạo Owner bằng công cụ đặc quyền trên máy chủ; công cụ hỏi mật khẩu kín, không có API
đăng ký Owner hoặc tài khoản mặc định trong source:

```powershell
.\setup-owner.ps1 -Email 'owner@example.test' -FullName 'Lovea Owner' -Offline
```

Mật khẩu tối thiểu 12 ký tự, tối đa 72 byte UTF-8. Công cụ mặc định chỉ kết nối PostgreSQL
loopback cổng 15433; `DB_URL`, `DB_USER`, `DB_PASSWORD` xác định đích. DB khác cần xem lại
đích rồi truyền `-AllowRemote`. Công cụ dùng transaction và khóa đồng thời, chỉ thiết lập
Owner ban đầu. Email trùng khách hàng cần `-PromoteExisting` rõ ràng; giữ UUID, OAuth,
gói và dữ liệu cũ. Đổi mật khẩu cần `-ResetPassword`, đồng thời thu hồi phiên Admin;
không tự mở khóa tài khoản hay thay MFA.

Mở `http://localhost:5184/admin/login`, nhập email/mật khẩu, thêm khóa thiết lập vào
Authenticator rồi nhập mã sáu số. Lưu mã khôi phục hiển thị một lần. Các lần sau dùng
Authenticator hoặc một mã khôi phục chưa sử dụng. Phiên chờ MFA tối đa 5 phút, phiên
hoàn chỉnh 8 giờ; `/admin/security` thu hồi từng phiên hoặc đăng xuất mọi thiết bị.

Admin dùng cookie HttpOnly/SameSite Strict, CSRF, Origin riêng và kiểm tra OWNER/ACTIVE
trong DB trên mỗi yêu cầu; JWT của khách hàng không cấp quyền Admin. Thiếu khóa MFA
trả lỗi 503 cho luồng Admin, không chặn đăng nhập khách hàng. Rate limit hiện nằm trong
bộ nhớ một tiến trình; triển khai nhiều instance cần kho giới hạn dùng chung. Các API
nghiệp vụ và tài chính hiện tại được mô tả trong phần feature 122 bên dưới.

Kiểm thử PostgreSQL mở rộng dùng schema tạm và tự dọn; chỉ chạy với DB local:

```powershell
$env:LOVEA_DB_QA = 'true'
.\mvn.cmd '-Dtest=AdminOwnerDatabaseTest,OwnerSetupDatabaseTest' test
Remove-Item Env:LOVEA_DB_QA
```

## Control Center — feature 122

`admin/core` quản lý mẫu/phiên bản/ảnh, ghi chú và trạng thái khách, hỗ trợ thiệp
qua revision hiện có. Mẫu nguồn được bảo vệ bố cục, asset và hiệu ứng; mẫu tạo
mới trong Admin có cấu hình/runtime riêng. `admin/commerce` quản lý gói có phiên
bản, đơn/receiver/quyền lợi snapshot, chứng từ thu/hoàn, ledger, chi phí và vốn.
V21–V23 bổ sung dữ liệu này và audit/reauth; migration không tạo doanh thu hoặc
ngân hàng giả cho các đơn lịch sử.

Các API chính:

- `GET /api/v1/admin/workspace`: dữ liệu thực cho tám mục menu; cookie Owner đã MFA.
- `/api/v1/admin/templates`, `/customers`, `/invitations`: danh sách/chi tiết và
  các thao tác có lý do, kiểm tra phiên bản, tải ảnh JPEG/PNG tối đa 8 MB.
- `POST /api/v1/admin/orders/{id}/confirm|refund|cancel`: đối soát/hoàn có chứng
  từ hoặc hủy đơn chờ; số tiền nguyên VND, retry/race không ghi trùng/vượt hạn mức.
- `PUT /api/v1/admin/plans/{code}`; `/expenses`, `/fundings` và `/settings/*`:
  lưu dữ liệu bền vững; khoản đã ghi sổ dùng bút toán đảo, không xóa lịch sử.
- `POST /api/v1/admin-auth/step-up`: TOTP mới cho thao tác nhạy cảm sau 15 phút;
  hồ sơ/mật khẩu/mã khôi phục và audit dùng `/api/v1/admin/*` tương ứng.
- `GET /api/v1/pricing-plans`, `/api/v1/platform/plans`, `/api/v1/platform/config`
  và `/api/v1/invitations/public/{slug}/branding`: cấu hình public giới hạn; không
  trả thông tin xác thực hoặc quyền quản trị.

Checkout khách hàng tại `POST /api/v1/orders/checkout` đọc giá/điều khoản từ DB.
Gói bán hiện hành là Free 0đ, Basic 149000đ và VIP 259000đ; Basic hiện hành đang
hoạt động nâng VIP theo báo giá backend (110000đ với giá khởi tạo). Premium đã
ngừng bán; đơn và quyền lợi lịch sử giữ nguyên snapshot. Xem [tài liệu gói](../docs/PRICING_SYSTEM.md).
Thanh toán không tự xuất bản thiệp. Hoàn tiền thủ công ghi nhận chuyển khoản đã
thực hiện có chứng từ; backend không gửi tiền ngân hàng. Maintenance chặn hai
luồng tạo thiệp mới, giữ các thiệp đã xuất bản và đường vào Owner hoạt động.

SePay nhận JSON tại `POST /api/v1/webhooks/sepay`, xác thực API key độc lập trong
header `Authorization: Apikey …`. Cấp `SEPAY_WEBHOOK_API_KEY` riêng qua môi trường
(tối thiểu 24 ký tự); không ghi key vào source, README hoặc browser storage.
Owner phải cấu hình đúng ngân hàng/BIN/tài khoản/chủ tài khoản và URL HTTPS trước
khi bật. Thiếu cấu hình thì đóng luồng tự động; chưa có kiểm chứng live dashboard
SePay, tài khoản ngân hàng hoặc chuyển khoản thật. Chi tiết payload, chống trùng,
receiver/amount/reference và ranh giới vận hành nằm trong
[hợp đồng commerce](../../specs/122-admin-functional-workspace/commerce-contract.md).

Hướng dẫn tám mục menu/19 đường dẫn:
[guide.vi.md](../../specs/122-admin-functional-workspace/guide.vi.md).
Chạy kiểm tra DB/API bổ sung trên các schema local dùng một lần:

```powershell
$env:LOVEA_DB_QA = 'true'
.\mvn.cmd '-Dtest=AdminCoreDatabaseTest,AdminCommerceDatabaseTest,AdminWorkspaceDatabaseTest' test
Remove-Item Env:LOVEA_DB_QA
```

Các test này chỉ nhắm PostgreSQL loopback 15433, dùng dữ liệu kiểm thử và tự dọn
schema được kiểm tra tên. Bộ kiểm tra đầy đủ vẫn là `.\mvn.cmd verify`; kết quả
nghiệm thu giao diện và các giới hạn tích hợp được ghi trong `specs/122-*`.
