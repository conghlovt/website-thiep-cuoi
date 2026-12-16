# Đăng nhập Owner đã hoạt động local

**Cập nhật mới nhất**: Đã gỡ chế độ **Xem bản thiết kế** theo yêu cầu tiếp theo của
người dùng. Workspace Liquid Glass tám nhóm, đăng nhập/MFA, dashboard và bảo mật
thật vẫn hoạt động. Phần khôi phục preview phía dưới ghi nhận giai đoạn trước;
hướng dẫn sử dụng hiện tại không còn chế độ này.

Sau khi gỡ: lint/build/production guard đạt; kiểm tra DEV tại 1440px và390px xác
nhận không có nút/nhãn bản thiết kế, không tải module/store mẫu, giữ đủ tám mục
điều hướng, theme, tìm kiếm, menu mobile và đăng xuất. 11 kiểm tra xác thực hồi quy
đạt, không có lỗi JavaScript/tràn ngang. Ảnh và kết quả ở
[preview-removed](browser-checks/preview-removed/results.json). Backend/DB không đổi;
không chạy lại kiểm thử PostgreSQL cho thay đổi chỉ gỡ luồng frontend này.

Ngày 07/12/2026, đã thay màn khóa Admin bằng luồng đăng nhập thực tại
**http://localhost:5184/admin/login**. FE, backend và PostgreSQL đã kết nối; backend
đang chạy cổng 8093, schema làm việc đã nâng từ V19 lên V20.

Nguyên nhân ban đầu: Admin mặc định chủ động đóng truy cập sau đợt audit; chưa có form
đăng nhập, session Owner, provisioning hay API thật cho landing. Giao diện demo cũ
không có khả năng xác thực Owner. Đợt này bổ sung toàn bộ vòng đời xác thực theo spec121.

## Kết quả triển khai

| Phần | Hành vi đã có |
|---|---|
| FE Admin | Email/mật khẩu, thiết lập/challenge Authenticator, recovery một lần, protected routes, tải lại phiên, lỗi mạng/thử lại, tổng quan thật, quản lý phiên/đăng xuất; khung Liquid Glass tám nhóm và bản thiết kế đầy đủ sau MFA |
| Backend | Chain Admin riêng; OWNER ACTIVE từ DB; cookie HttpOnly/SameSite Strict; token hash; CSRF, Origin allowlist, giới hạn thử; phiên chờ 5 phút và phiên đầy đủ 8 giờ |
| MFA | TOTP sáu số/30 giây, AES-GCM với khóa riêng, chống replay, 10 recovery codes chỉ lưu hash, đổi token/CSRF sau xác thực |
| DB V20 | admin_auth_sessions, admin_mfa_credentials, admin_recovery_codes, admin_security_audit; migration additive, không sửa migration đã áp dụng |
| Thiết lập | CLI đặc quyền/stdin và PowerShell hỏi mật khẩu kín, BCrypt12, audit, cờ promote/reset rõ ràng, bảo toàn dữ liệu/OAuth/MFA, chặn tạo Owner bổ sung qua công cụ ban đầu |
| Local | Launcher giữ khóa JWT/MFA trong file riêng được Git ignore; khóa MFA có ACL riêng; proxy Admin đến API8093 |

Rà soát cuối đã sửa thêm email Owner cũ có chữ hoa và chu trình khóa khi hai phiên cùng
thu hồi nhau/đăng xuất tất cả. Email trùng nhau sau chuẩn hóa bị từ chối bằng lỗi chung;
kiểm thử transaction PostgreSQL đồng thời xác nhận thu hồi hoàn tất không deadlock.

## Kiểm chứng

| Kiểm tra | Kết quả |
|---|---|
| Backend `LOVEA_DB_QA=true .\mvn.cmd verify` | **194/194**, 36 suites, 0 lỗi, 0 bỏ qua; tạo JAR thành công |
| Admin lint/build/verify:production | Đạt; JS307,86 kB, gzip96,60 kB; CSS46,40 kB, gzip9,75 kB; giữ menu cũ, không bundle demo nghiệp vụ |
| Web build hồi quy | Đạt; còn cảnh báo kích thước chunk của runtime mẫu hiện hữu |
| CSV editor hồi quy | 5/5 đạt |
| UI với API giả lập | 11/11, desktop1440/mobile390, bàn phím/lỗi/thử lại/expiry; báo cáo riêng |
| Khôi phục workspace | 12/12, 45 lượt route, toàn bộ 19 đường dẫn thiết kế ở 1440/390; kiểm cả production preview |
| Browser API+PostgreSQL thật | 9/9, 29 phản hồi HTTP; MFA/recovery/reload/revoke/logout cả khi xem thiết kế, không mock route |
| Axe | 0 vi phạm tại các trạng thái login/dashboard đã quét; không khẳng định audit toàn bộ website |
| Workspace integrity | Exit0, catalogsEqual=true, không có failure; 4 artifact lịch sử đã thiếu từ trước vẫn được script cảnh báo |
| Graphify | Cập nhật phạm vi THIEP_CUOI_ONL code-only và xuất HTML; 3834 nodes/10761 edges |

DB tests dùng schema cách ly, kiểm tra anonymous/USER/customer JWT/pending/expired/
locked/mất role/Origin/CSRF, OTP replay, recovery reuse, cookie rotation, logout-all,
audit và setup rollback/concurrency. Các suite OAuth/JWT, editor, media, RSVP, guest và
order hiện hữu đều đạt. Schema/fixture auth tạm đã được dọn sau kiểm tra.

Xem [kiểm thử UI](browser-checks/admin-login/report.vi.md),
[kiểm thử browser thật](browser-checks/admin-login-live/report.vi.md) và
[bằng chứng local](browser-checks/local-owner-smoke.json).

## Khôi phục giao diện đã thiết kế

Phản hồi tiếp theo của người dùng cho thấy khung tổng quan hai mục ban đầu không giữ
được thiết kế cũ. Đã tách `AdminShellFrame` khỏi store mẫu để dùng lại sidebar tám
nhóm, header/Ctrl+K, drawer điện thoại, hồ sơ Owner, theme và các sheet Liquid Glass.
Workspace mặc định vẫn dùng năm số liệu thật và API bảo mật. Đường dẫn bảo mật chính
là `/admin/settings/security`; đường dẫn `/admin/security` vẫn chuyển hướng tương thích.

Trong development, sau MFA chọn **Xem bản thiết kế** để mở nguyên bộ 19 trang trước
đây, có nhãn dữ liệu mẫu. **Về quản trị thật** và reload trở về phần thật; đăng xuất
hoặc thu hồi phiên gỡ bỏ cả bản xem thiết kế. Không còn đường tắt demo bỏ qua đăng
nhập bằng biến môi trường. Build production loại preview/store/seed và các thao tác
thanh toán mô phỏng, nhưng giữ nguyên khung thiết kế.

[Báo cáo và ảnh khôi phục workspace](browser-checks/workspace-restoration/report.vi.md)
ghi rõ các lần kiểm tra giao diện dùng API giả lập và lần kiểm tra có PostgreSQL thật.
Không thêm API nghiệp vụ hay migration mới trong đợt khôi phục này. Đối chiếu cuối:
10 yêu cầu chức năng,4 tiêu chí thành công và14 task đã có bằng chứng; không còn task
chưa thực hiện trong phạm vi spec121 hiện tại.

## Tài khoản bàn giao và giới hạn

Đã tạo **lovea.owner@gmail.test** trong DB loopback local qua CLI, role OWNER/status
ACTIVE, mật khẩu cố định theo yêu cầu được lưu BCrypt. Mật khẩu được bàn giao trong
chat, không nằm trong source, ảnh hoặc báo cáo. Browser tại cổng5184 đã xác nhận mật
khẩu và trạng thái MFA_SETUP_REQUIRED; đã đăng xuất phiên kiểm tra. Chưa đăng ký
Authenticator cho tài khoản này để người dùng tự nhận khóa và mã khôi phục.

Đọc [hướng dẫn sử dụng](guide.vi.md). Luồng đầy đủ MFA đã được thử bằng account tạm
trong schema cách ly. Không tạo Gmail thật hoặc gửi mail.

Phạm vi hoàn tất là đăng nhập Owner, tổng quan đếm dữ liệu thật và quản lý phiên.
Các module templates/orders/finance/settings của spec119 vẫn cần API nghiệp vụ;
đường dẫn chưa nối hiển thị trạng thái rõ ràng. Rate limiter hiện dùng bộ nhớ một
tiến trình; môi trường nhiều instance cần kho dùng chung. Production cần HTTPS,
khóa/tài khoản riêng và cấu hình reverse proxy/Origin được review; chưa deploy.
