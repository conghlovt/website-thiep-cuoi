# Báo cáo triển khai — Lovea Control Center

Ngày 2026-12-06. **Đã hoàn tất audit và đợt sửa truy cập đầu tiên; chưa hoàn thành toàn bộ
master request, chưa đủ điều kiện production.** Không merge/deploy, không sửa dữ liệu khách
hàng hay migration V1–V17. V18 chỉ được áp dụng trên schema kiểm thử riêng.

## Đã thay đổi

- Bỏ endpoint/service `confirm-mock`; deny tường minh đường dẫn cũ. Orders yêu cầu đăng
  nhập, đọc theo `id + userId`, checkout kiểm tra thiệp thuộc tài khoản. Bỏ shared guest UUID.
- JWT dùng role/trạng thái account hiện tại từ DB. Khóa, xóa account hoặc thu hồi role có
  hiệu lực trên request sau. Chặn identity không hợp lệ, role chưa kích hoạt, token lỗi/hết
  hạn và UUID subject không chuẩn. Password/OAuth completion không cấp token cho account khóa.
- Bảo vệ `/api/v1/admin/**` bằng OWNER, bật method security; thu hẹp public auth/RSVP
  endpoints; CORS chỉ chấp nhận origin cấu hình, bỏ wildcard LAN ngầm định.
- Migration V18 thêm `users.account_status` ACTIVE/LOCKED, mặc định ACTIVE, có constraint.
  Không tự tạo Owner hay tự nâng quyền account đang có.
- Owner duyệt PREMIUM **299.000đ**: backend đơn mới/pricing và seed gói Admin đã đồng bộ.
  Không cập nhật amount của đơn cũ; pricing database/version/benefit snapshot vẫn chưa có.
- Bỏ ngân hàng/QR mẫu. Các trường hướng dẫn chuyển khoản hiện trả null; checkout trả
  PENDING không đồng nghĩa đã có luồng thanh toán thật. Không cấp entitlement hoặc tự xuất bản.
- Production Admin loại mã demo/store/seed khỏi bundle và hiển thị thông báo chưa mở truy
  cập. Demo chỉ bật rõ trong development bằng `VITE_ADMIN_DEMO=true`; UI cũ được giữ.
- Tạo spec/plan/tasks, audit matrix, sitemap, kiến trúc, mô hình dữ liệu, API/permission,
  payment/finance flows, test cases, deployment và roadmap. Constitution 2.0.0 thay quy tắc
  mô phỏng cũ bằng nguồn dữ liệu thật và thanh toán có chứng cứ.

## Kiểm chứng

| Kiểm tra | Kết quả | Giới hạn |
|---|---|---|
| Backend `.\mvn.cmd verify` | PASS: 145 test cases, 142 chạy thành công, 3 DB opt-in skipped; JAR build PASS | không chứng minh SePay/MFA/session/production |
| V18 database upgrade | PASS trên PostgreSQL local schema riêng: V1→17→18, dữ liệu/role cũ giữ nguyên, default/check/null validation | không migrate working schema/production |
| Brand database regression | PASS: 2/2 DB tests (AccountStatus + Brand), không skip, schema được dọn | kiểm tra trên schema riêng, không dữ liệu khách thật |
| Admin build/lint/artifact check | PASS kể cả build với flag demo=true; không có demo code ở production | chưa có real Owner login |
| Admin bundle JS | 447,70→224,06 kB; gzip 122,89→70,68 kB | giảm do không ship demo; không phải benchmark dashboard thật |
| Render/Playwright/axe | PASS 1440/390px, light/dark, deep routes; 0 axe violation trong gate | Chromium emulation; chưa thiết bị thật/AT/Safari/Firefox |
| Gate network/storage | không request API/demo module, không dùng payload business localStorage | chỉ phạm vi entry bị đóng |
| Public web build | PASS; có cảnh báo chunk >500kB của runtime hiện hữu | chưa đo load production hoặc toàn bộ public E2E |
| Workspace verification | PASS: 157 demos, catalogsEqual=true, zero failure | 4 historical-artifact warnings đã có từ trước |
| Diff integrity | `git diff --check` PASS | không phải kiểm thử nghiệp vụ |

Chi tiết: [UI report](browser-checks/control-center/report.vi.md),
[security report](security-change-report.md), [audit](admin-owner-audit.md).
Root đã xem ảnh production desktop/mobile và kiểm tra source của các thay đổi.

Test DB thương hiệu ban đầu fail vì so toàn bộ migration khác V17 với tập V1–V16 cũ;
đã sửa phép so chỉ giới hạn các version V1–V16 để vẫn chứng minh checksum cũ bất biến và
cho phép migration mới. Chạy lại cả hai DB tests đã pass. `EditorDatabaseFlowTest` chưa
được bật trong đợt này; không coi các test skipped là pass. Graphify được cập nhật lại theo
phạm vi dự án và xuất HTML; extractor cảnh báo parse một vùng ở ChineseLuxuryInvitation
hiện hữu, không sửa file đó và không dùng graph làm bằng chứng duy nhất.

## Module matrix sau đợt sửa

| Module | Frontend | Backend | Database | API | Security | Test | Status |
|---|---|---|---|---|---|---|---|
| Owner authentication | gate thật; chưa login | current account/role enforcement | V18 account status | chưa MFA/session/bootstrap | cải thiện; chưa 2FA/revoke session | JWT/lock/OAuth/DB local pass | PARTIAL |
| Core authorization/orders | UI demo bị cô lập | scoped reads/checkout; mock removed | pricing_orders cũ | customer routes được bảo vệ | identity+object checks | service/MockMvc pass | PARTIAL |
| Dashboard/action center | demo dev-only | chưa aggregate/admin API | nguồn core hiện hữu | thiếu | chưa business endpoint | chỉ gate/build | MOCK |
| Templates | demo dev-only | public GET; chưa admin/version | wedding_templates | thiếu admin CRUD | customer public catalog | current suite pass | MOCK |
| Invitations | demo dev-only | customer editor/revisions thật | snapshots/revisions hiện hữu | thiếu admin lifecycle | customer ownership có sẵn | current unit suites pass | PARTIAL |
| Customers | demo dev-only | auth profile thật | users/status | thiếu query/notes/privacy | role/status enforcement | profile/OAuth pass | PARTIAL |
| Pricing/entitlements | public giá được giữ, seed aligned | giá mới 299000; vẫn hardcode | chưa plan/version/benefit | public pricing; chưa admin | chưa entitlement | new/old order tests pass | PARTIAL |
| Payments/refunds | chưa production | không còn mock confirmation/QR mẫu | chưa evidence/refunds | chưa webhook/reconcile/refund | deny fake confirm | deny/ownership pass; provider chưa test | MISSING |
| Finance/capital/expense | demo dev-only | chưa có | chưa có ledger | chưa có | chưa có | chưa có | MOCK |
| Media/video | customer library hiện hữu | ảnh/audio thật, video chưa có | editor_media | thiếu admin/jobs | ownership/reference cũ | existing media suite pass | PARTIAL |
| CMS/SEO | public tĩnh | chưa có admin | chưa có CMS | chưa có | private index default hiện hữu | chưa có CMS E2E | MISSING |
| Support | public tĩnh | chưa tickets | chưa có | chưa có | chưa ticket scopes | chưa có | MISSING |
| Marketing/partners | chưa có | chưa có | chưa có | chưa có | future roles deny | chưa có | MISSING |
| Analytics/notifications | mock/counters | chưa aggregate/jobs | chưa có events | chưa có | chưa retention/consent flow | chưa có | MISSING |
| Audit/settings/system/backup | demo dev-only | chưa audit/job/recovery | chưa có | chưa có | chưa step-up | chưa restore drill | MISSING |

Không module quản trị nào được gán COMPLETE chỉ vì có UI hoặc tài liệu.

## Công việc còn lại và blocker

Phase 1 vẫn cần T009–T012: Owner bootstrap, TOTP/recovery, session rotation/revocation,
rate limit/step-up, audit persistence và protected routes dùng login thật. Đây là **công
việc chưa triển khai**, không phải được miễn vì thiếu credential. Phase 2–8 vẫn pending;
xem [tasks.md](tasks.md) và [roadmap](admin-owner-implementation-roadmap.md).

External chưa xác minh: receiver/SePay, HTTPS staging, object storage/CDN, email,
monitoring, backup target và production access. Chưa có load baseline/restore drill hay
release approval. Không giả lập hoặc đánh dấu các kết quả này thành công.

Rollback đợt đầu: giữ additive status column, trả application image phù hợp; không mở
lại public orders/mock payment. Demo development có hướng dẫn trong README Admin.
