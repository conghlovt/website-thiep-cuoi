# Feature Specification: Hoàn thiện các chức năng FE Admin

**Created**: 2026-12-07
**Status**: Implemented and locally verified — 2026-12-08
**Input**: “hoàn thiện các chức năng có trong fe admin”; giữ Liquid Glass, không
có bản thiết kế/demo; PREMIUM299000 cho đơn mới, bảo toàn dữ liệu cũ.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Quản lý dữ liệu thật (P1)
Owner đăng nhập/MFA, mở đủ các trang, tìm kiếm/lọc/phân trang/xuất danh sách và
lưu dữ liệu vào DB. **Independent Test**: reload và trình duyệt thứ hai thấy cùng
kết quả; sai quyền/mạng lỗi/stale409 không trả thành công hoặc dữ liệu mẫu.

### User Story 2 — Mẫu thiệp, thiệp khách, khách hàng (P1)
Tạo/sửa/nhân bản/ẩn/xuất bản mẫu, ảnh và cấu hình bìa/chuyển động; hỗ trợ thiệp
khách với lý do; quản lý ghi chú/trạng thái khách. **Independent Test**: persistence,
upload sai, publication không hợp lệ, stale revision; giữ source/URL/snapshot/media.

### User Story 3 — Đơn hàng và gói giá (P1)
Đối soát có tiền nhận/tài khoản/tham chiếu/chứng từ/lý do, grant và ghi thu một
lần, không tự xuất bản. Hủy đơn chờ, hoàn từng phần/toàn bộ trong hạn mức đã thu.
**Independent Test**: evidence sai bị từ chối; replay/race không ghi trùng; tổng
hoàn không vượt paid; đổi giá giữ nguyên đơn cũ399000 và quyền đã mua.

### User Story 4 — Tài chính và cấu hình (P1)
Ledger, chi phí, vốn và báo cáo dùng DB; điều chỉnh có lịch sử, vốn không là doanh
thu. Lưu thương hiệu/thanh toán và cấu hình provider. **Independent Test**: exact
money, retry/reversal, formulas zero/negative, không bịa bằng chứng PAID lịch sử;
cấu hình thiếu không bật SePay, webhook thiếu xác thực bị từ chối.

### User Story 5 — Bảo mật Owner (P1)
Hồ sơ, mật khẩu, thay mã khôi phục, audit, phiên thật. **Independent Test**: mật
khẩu+TOTP bảo vệ thay đổi nhạy cảm; code dùng một lần; đổi mật khẩu revoke-all.

### Edge Cases
Legacy PAID thiếu bằng chứng; thiếu bank/provider; reference trùng; hoàn đồng thời;
draft cũ; template/media đang dùng; relation thiếu; locked/expired sessions; mạng lỗi;
snapshot quá lớn; mật khẩu UTF8/khoảng trắng; ảnh/URL sai; vốn/doanh thu bằng0.

## Requirements *(mandatory)*
- **FR-001**: Mọi trang/nút hiện có có API bền vững, giữ Liquid Glass; không preview.
- **FR-002**: OWNER/MFA cookie, exact Origin/CSRF/current status; reauth thao tác nhạy
  cảm và audit actor/resource/reason; không lộ hash/token/secret/editor dữ liệu riêng.
- **FR-003**: Query có hủy, async confirmed writes, loading/error/empty/conflict;
  search/filter/pagination/export đúng, không truncate snapshot âm thầm hoặc seed.
- **FR-004**: Template metadata/config/status/version/history, upload ảnh hợp lệ,
  publication tương thích runtime; giữ source/assets/snapshot hiện hữu.
- **FR-005**: Customer notes/status và invitation assistance có lý do/version/history,
  dùng kiểm tra owner/version/publication hiện có, không giả mạo JWT khách.
- **FR-006**: Payment evidence đúng amount/receiver/reference, unique bank evidence,
  transactional posting/grant một lần; thanh toán không tự xuất bản thiệp.
- **FR-007**: Partial/full refunds có chứng từ, khóa hạn mức, idempotence/cancel và
  lịch sử tài chính bất biến hoặc đảo bút toán; không xóa số đã hạch toán.
- **FR-008**: Plans/versioned order snapshots, giữ current public offers, giá Owner
  duyệt và đơn cũ; checkout mới đọc DB, không áp quyền seed bịa thêm.
- **FR-009**: Ledger/expenses/capital exact VND, công thức minh bạch, vốn không vào
  thu/lợi nhuận; không tạo bằng chứng hay doanh thu lịch sử không có căn cứ.
- **FR-010**: Persist settings và nối public consumers phù hợp; bank/provider không
  tự bịa, webhook xác thực, chưa đủ cấu hình thì không cho bật.
- **FR-011**: Owner profile/password/recovery/audit/sessions thật, MFA bắt buộc;
  đổi email/mật khẩu có reauth, đổi mật khẩu kết thúc mọi phiên.
- **FR-012**: Additive migrations, API/security/DB/browser regression, desktop/mobile,
  lint/build/integrity/graph/report và áp dụng local sau khi kiểm tra.

### Key Entities
Tái sử dụng users/templates/invitations/orders/media/sessions/MFA. Thêm template
versions/config, notes, plan versions/snapshots, payment/refund proof, entitlement,
ledger/expense/funding/settings và business audit append-only.

## Success Criteria *(mandatory)*
- **SC-001**: Mọi thao tác FE hiện có có luồng API trung thực; ghi DB qua reload/
  trình duyệt khác, không business localStorage.
- **SC-002**: Anonymous/customer/CSRF/Origin/expired/stale/malformed không đọc hoặc
  sửa ngoài quyền; dữ liệu/secret không bị lộ.
- **SC-003**: Replay payment một posting/grant; refunds bounded khi race; vốn tách
  thu; giữ nguyên quyền và số tiền đơn đã lưu.
- **SC-004**: Test/build đạt, toàn bộ routes render1440/390; không fake success,
  fallback sample hoặc preview trong ứng dụng/bundle.

## Clarifications and scope
Phạm vi là các chức năng FE Admin đã có, không thêm mọi module CMS/support/partner/
marketing/backup tương lai của spec119. Đối soát/hoàn tiền ghi nhận chuyển khoản thủ
công có chứng từ, không gọi API chuyển tiền ngân hàng. SePay cần credential riêng
qua environment; không có thì hiển thị chưa cấu hình. Test dùng schema local tạm,
không sửa giao dịch khách thật. Không production deploy. Spec119 vẫn là roadmap rộng.
