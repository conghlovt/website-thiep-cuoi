# Feature Specification: Đăng nhập Lovea Control Center

**Created**: 2026-12-07
**Status**: Implemented and verified locally, including restoration of the existing Admin workspace design; production not deployed
**Input**: Kiểm tra Admin không đăng nhập được và làm thêm luồng đăng nhập. Người dùng
chọn email giả và mật khẩu cố định cho tài khoản kiểm thử local.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Vào Admin bằng tài khoản Owner (Priority: P1)

Chủ dự án mở Admin, nhập email/mật khẩu, hoàn tất xác thực hai bước rồi xem dữ liệu tổng
quan thật. Không còn dừng ở màn Chưa mở truy cập và không hiển thị dữ liệu demo như thật.

**Why this priority**: Admin hiện không có luồng đăng nhập nên người vận hành không vào được.
**Independent Test**: Owner đăng nhập, hoàn tất OTP, tải lại và mở deep route vẫn đúng
phiên; USER, sai mật khẩu, account khóa hoặc phiên hết hạn không vào được.
**Acceptance Scenarios**:
1. **Given** chưa có phiên, **When** mở /admin, **Then** chuyển tới form đăng nhập có nhãn,
   trạng thái chờ/lỗi, không tự tạo hoặc cấp quyền Owner.
2. **Given** Owner hợp lệ, **When** xác thực mật khẩu và OTP, **Then** phiên bảo mật được
   tạo và dashboard đọc số liệu backend, không lấy seed/localStorage.
3. **Given** account mất quyền/bị khóa hoặc phiên hết hạn, **When** gọi API hay mở lại
   trang, **Then** quyền cũ không còn dùng được và UI quay về đăng nhập.

### User Story 2 - Thiết lập MFA và khôi phục (Priority: P1)

Lần đầu Owner nhập khóa vào ứng dụng Authenticator, xác minh mã sáu số và lưu bộ mã khôi
phục chỉ hiển thị một lần. Các lần sau dùng OTP hoặc một mã khôi phục chưa dùng.

**Independent Test**: Enroll/verify thực tế, thử OTP sai/replay, dùng lại recovery code,
challenge hết hạn, kiểm tra secret không nằm trong dữ liệu trả về sau đăng nhập.
**Acceptance Scenarios**:
1. **Given** Owner chưa bật MFA, **When** mới xác thực mật khẩu, **Then** chỉ được thiết lập
   và xác minh MFA, chưa có quyền đọc dữ liệu Admin.
2. **Given** mã OTP đúng, **When** hoàn tất, **Then** phiên được thay mới để tránh fixation;
   recovery codes được cung cấp một lần, chỉ hash lưu trên máy chủ.
3. **Given** mã recovery đã dùng hoặc OTP replay, **When** gửi lại, **Then** bị từ chối;
   rate limiting áp dụng cho cả mật khẩu và xác minh MFA.

### User Story 3 - Đăng xuất và quản lý phiên (Priority: P1)

Owner xem các phiên còn hoạt động, thu hồi một phiên hoặc đăng xuất mọi thiết bị.

**Independent Test**: Tạo hai phiên, thu hồi một phiên, logout-all; cookie cũ không còn
truy cập API được. Cookie pending không được dùng đọc dashboard.
**Acceptance Scenarios**:
1. **Given** phiên hoạt động, **When** đăng xuất, **Then** backend thu hồi và xóa cookie;
   nút back hoặc refresh không truy cập lại dữ liệu riêng.
2. **Given** nhiều phiên, **When** đăng xuất mọi thiết bị, **Then** toàn bộ cookie trước đó
   mất hiệu lực ở request tiếp theo, kể cả trình duyệt khác.

### User Story 4 - Thiết lập tài khoản local có kiểm soát (Priority: P1)

Tạo tài khoản Owner qua công cụ đặc quyền trên máy, không qua public đăng ký. Theo yêu
cầu mới, dùng tài khoản giả miền kiểm thử và mật khẩu cố định chỉ trong PostgreSQL local.

**Independent Test**: CLI tạo account, promote/reset chỉ khi có cờ rõ ràng, BCrypt hash
được lưu, không in password/secret; không tạo account mặc định mỗi lần ứng dụng chạy.
**Acceptance Scenarios**:
1. **Given** DB local, **When** provision account được chỉ định, **Then** tạo OWNER ACTIVE
   và audit; không tạo tài khoản Gmail thật hoặc gửi mail.
2. **Given** account khách hàng đã tồn tại, **When** không có cờ promote/reset rõ ràng,
   **Then** không tự nâng quyền hoặc thay mật khẩu/dữ liệu/OAuth.

### Edge Cases

Backend/offline, CSRF sai/Origin lạ, session fixation, OTP lệch một bước thời gian/replay,
recovery race, đăng xuất khi mạng lỗi, MFA encryption key thiếu/đổi, không có Owner,
USER thử login, role mất trong phiên, tab cũ, nhập dài/sai định dạng, redirect ngoài ứng dụng.

### Follow-up 2026-12-07 — Bảo toàn giao diện đã thiết kế

Người dùng phản hồi Admin sau đăng nhập quá đơn giản và muốn lại thiết kế trước đó.
Khôi phục khung Liquid Glass hiện hữu: sidebar đủ tám nhóm, header/tìm kiếm, drawer
mobile, giao diện sáng/tối và bố cục các sheet. Auth phải bọc khung này, không thay nó
bằng một ứng dụng quản trị khác. Tổng quan và quản lý phiên dùng API hiện có. Các module
chưa có API giữ điều hướng và trạng thái chờ kết nối rõ ràng. Bản thiết kế đầy đủ với
19 trang cũ được mở qua lựa chọn xem thử tường minh, chỉ trong development sau MFA;
có nhãn dữ liệu mẫu, quay lại phần thật và đăng xuất. Không thực hiện migration nghiệp
vụ mới, không mount seed/store mô phỏng trong production.

**Cập nhật yêu cầu tiếp theo**: Người dùng yêu cầu “xóa bản thiết kế đi”. Gỡ nút,
nhánh tải và entry của chế độ xem thử ở cả development; giữ nguyên khung Liquid
Glass tám nhóm, dashboard, MFA và quản lý phiên thật. Quyết định này thay thế phần
cho phép mở bản thiết kế trong đoạn trên.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Login UI thực thay màn khóa, dùng hệ thống thiết kế Admin hiện có; protected
  routes, reload-session, pending/loading/error/forbidden và đăng xuất hoạt động thật.
  Workspace sau MFA tái sử dụng khung/sidebar/header Liquid Glass đã thiết kế, đủ tám
  nhóm điều hướng; không thay bằng khung hai mục tối giản.
- **FR-002**: Chỉ account OWNER ACTIVE được đăng nhập quản trị; public register không cấp
  OWNER; customer JWT không thay thế phiên MFA Admin.
- **FR-003**: Session cookie HttpOnly/SameSite, token ngẫu nhiên chỉ hash lưu DB; hạn tối đa
  5 phút trước MFA và 8 giờ sau MFA; current DB role/status kiểm tra trên mỗi request.
- **FR-004**: MFA TOTP, secret mã hóa, chống replay, recovery hash một lần; rotate phiên khi
  hoàn tất; secret/recovery plaintext chỉ hiện trong enrollment/onboarding cần thiết.
- **FR-005**: Chống CSRF bằng exact Origin allowlist và token gắn phiên cho mutation;
  login có Origin/JSON checks, có rate limiting và thông báo không tiết lộ account hợp lệ.
- **FR-006**: Logout/current-session revoke/logout-all cập nhật backend, UI không giả thành
  công khi request thất bại; session endpoint không trả hash/token/secret/audit nhạy cảm.
- **FR-007**: Provisioning đặc quyền, password BCrypt và audit sanitized; email giả/mật khẩu
  local được chỉ định theo lựa chọn user, không biến thành tài khoản mặc định production.
- **FR-008**: Landing dùng số liệu thật, đường dẫn module chưa tích hợp hiển thị trạng thái
  rõ ràng. Không còn nút, nhánh tải hoặc entry mở chế độ bản thiết kế, kể cả development;
  khung giao diện Liquid Glass đã khôi phục tiếp tục phục vụ workspace thật.
- **FR-009**: Không lưu credential/session/MFA/recovery vào localStorage hay URL; theme
  không nhạy cảm được giữ; không ảnh hưởng đăng nhập Google/JWT customer hoặc editor.
- **FR-010**: Có migration additive, unit/security/DB/browser tests, kiểm responsive/keyboard,
  và hướng dẫn tạo account/khởi động đủ để dùng local.

### Key Entities

users hiện hữu; phiên Admin pending/authenticated/revoked, MFA credential, recovery code,
sanitized security audit. Không tạo bảng account/role trùng. Không lưu payment/finance giả.

## Success Criteria *(mandatory)*

- **SC-001**: Owner có thể login→MFA→dashboard thật→reload→logout trong browser/API/DB test.
- **SC-002**: Tất cả negative cases cho USER/anonymous/pending/expired/locked/revoked/CSRF/
  Origin/recovery reuse đều bị từ chối, không lộ dữ liệu quản trị.
- **SC-003**: Cookie phiên sau MFA khác cookie pending; OTP replay và recovery dùng lại bị
  chặn; logout-all làm cả hai phiên độc lập mất quyền.
- **SC-004**: Build/lint và các regression auth/editor pass; render 1440/390 không overflow,
  control có focus/label; không bundle demo vào production hoặc để secret ở browser storage.

## Assumptions and Clarifications

- User đã yêu cầu email giả/mật khẩu cố định cho phần này. Dùng email miền .test trong
  DB development, không đăng ký/đăng nhập Google hay gửi mail. Không hardcode login trong UI.
- MFA trong master request vẫn áp dụng; không tự bỏ yếu tố hai để làm demo login nhanh.
- Không cần hoàn thiện toàn bộ module quản trị để làm login; trạng thái chưa tích hợp
  phải trung thực. Cookie production Secure mặc định, local launcher override cho HTTP loopback.
- Cấu trúc apps, template/editor/public routes và các thay đổi trước được bảo toàn.
