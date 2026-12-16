# Audit frontend Lovea Control Center

Ngày: 2026-12-06. Phạm vi: mã nguồn hiện tại `fe/admin`, điểm tích hợp `fe/web`, tài liệu 048/110/111. Đây là audit trước triển khai; không thay đổi source. Các vị trí bên dưới tính từ `THIEP_CUOI_ONL/` nếu không ghi khác.

## Kết luận có bằng chứng

Admin hiện là ứng dụng frontend thử nghiệm có 8 nhóm điều hướng, 17 page component phục vụ 18 đường dẫn màn hình; App khai báo 21 route entry khi tính cả 2 redirect và wildcard. Tài liệu cũ gọi là 19 route, cần đối soát sitemap thay vì dùng con số đó làm bằng chứng. Đây chưa phải hệ thống quản trị production. Mọi màn hình dùng cùng `AdminStoreContext`; store nạp seed và dữ liệu trình duyệt, không có HTTP adapter, xác thực, phân quyền hoặc nguồn dữ liệu máy chủ. Build thành công không chứng minh nghiệp vụ hoàn chỉnh.

Graphify đã truy vấn trước đọc source (`AdminStoreContext App OverviewPage orderService authService templateService`), trả graph 3.294 nodes và đường dẫn liên quan. Kết quả rộng bị cắt theo budget; đã xác minh trực tiếp App/store/services/pages, không dùng graph làm bằng chứng duy nhất.

## Audit Matrix

| Module | Route | Component | Backend API | Database | Security | Test | Status | Missing | Priority |
|---|---|---|---|---|---|---|---|---|---|
| Đăng nhập Owner | Chưa có | `App.tsx:22` | Admin không gọi auth | Không có session admin | Không guard; không kiểm role | Build/lint chỉ kiểm tĩnh | MISSING | Login, MFA, protected route, refresh/revoke, 401/403 | P0 |
| Tổng quan / Action Center | `/admin` | `OverviewPage.tsx:12` | Không gọi | seed ledger/orders/invitations | Thao tác không cần auth | Build pass; nghiệp vụ chưa test | MOCK | KPI/aggregation thật, date range, alert có nguồn | P1 |
| Kho mẫu | `/admin/templates` | `TemplatesListPage.tsx:12` | Không gọi; lọc toàn bộ local array | Seed templates | Toggle/publish local | Build pass | MOCK | CRUD server, pagination, lifecycle/version/history/validation | P1 |
| Biên tập mẫu | `/admin/templates/new`, `/:id` | `TemplateEditorPage.tsx:82` | Không gọi; upload là `FileReader` | JSON/data URL trong browser | Không audit/approval | Build pass | MOCK | 13 tab nghiệp vụ, video, schema/manifest thật, snapshot/version, rollback | P1 |
| Preview mẫu | Cùng editor | `LiveInvitationStage.tsx:21` | Không gọi runtime mẫu thật | `AdminTemplate` giản lược | Không liên quan permission | Chưa render lại | MOCK | Preview desktop/tablet/mobile dùng version tương thích runtime thật | P1 |
| Thiệp khách | `/admin/invitations`, `/:id` | `InvitationsListPage`, `InvitationDetailPage` | Không gọi API invitation đang có | Seed invitation giản lược | Có thể đổi slug/publish local không lý do/restore | Build pass | MOCK | Search server, histories, content/media/guest/RSVP, support reason + undo | P1 |
| Khách hàng | `/admin/customers`, `/:id` | `CustomersListPage`, `CustomerDetailPage:16` | Không gọi user/customer API | Seed profiles + notes | Không lock, revoke/export guard | Build pass | MOCK | Hồ sơ thật, OAuth status, notes persisted, account/data deletion | P1 |
| Đơn hàng | `/admin/orders`, `/:id` | `OrdersListPage`, `OrderDetailPage` | Không gọi order API | Seed orders | PAID/refund không bằng chứng | Build pass | MOCK | Order detail/history, reconcile, cancellation, refund proof/idempotency | P0 |
| Gói & giá | `/admin/plans`, `/:id` | `PlansListPage`, `PlanDetailPage` | Không gọi `/pricing-plans` | Seed plans | Thay đổi local tùy ý | Build pass | MOCK | Plan versions/snapshots, backend entitlement, thống nhất public | P1 |
| Tài chính | `/admin/finance`, `/expenses`, `/funding` | `FinanceOverviewPage:14`, `FinanceExpensesPage`, `FinanceFundingPage` | Không gọi | Local arrays | Xóa khoản chi/vốn local; không append-only | Build pass | MOCK | Ledger DB, adjustments, currency decimal, reporting/receipts/accounts | P1 |
| Cấu hình chung | `/admin/settings/general` | `SettingsGeneralPage` | Không gọi | Browser JSON | Không kiểm quyền | Build pass | MOCK | Server settings, validation, audit, maintenance semantics | P1 |
| Cấu hình thanh toán | `/admin/settings/payments` | `SettingsPaymentsPage:13` | Không gọi SePay/webhook API | Browser JSON | `sepayEnabled` chỉ boolean | Build pass | MOCK | Config server/secret handling, webhook health, receipt proof | P0 |
| Bảo mật / nhật ký | `/admin/settings/security` | `SettingsSecurityPage:14` | Không gọi | Browser JSON | TOTP/password/session đều mô phỏng | Build pass | MOCK | MFA enrollment/verification/recovery hash, password check, real sessions/audit | P0 |
| Audit logs riêng | `/admin/settings/audit-logs` đề xuất | Chưa có route | Không gọi | Không có admin DB mapping | Nhật ký hiện tại sửa được qua localStorage | Không test | MISSING | Paginated, read-only, correlated, sanitized server audit | P1 |
| Media library | `/admin/media` đề xuất | Chưa có route | Web editor có API media; admin chưa dùng | Không admin media source | Không usage/delete control | Không test | MISSING | Reuse media API + ownership/references/video jobs | P1 |
| CMS / SEO | `/admin/website`, `/seo` đề xuất | Chưa có route | Không gọi | Static marketing data | Chưa có draft/publish authorization | Không test | MISSING | Content version/sanitize/preview/publish + public adapter | P2 |
| Support | `/admin/support` đề xuất | Chưa có route | Không gọi | Không admin ticket source | Chưa có access boundaries | Không test | MISSING | Tickets/messages/internal notes/customer consent | P2 |
| Notifications / analytics | Chưa có | Chỉ badge đếm local | Không gọi | Seed metrics | Không server source | Không test | MISSING | Dedup alert/read/resolve, aggregations/consent | P2 |
| Marketing / partners | Chưa có | Chưa có | Không gọi | Không source | Chưa có permissions | Không test | MISSING | Theo phase 7 sau core payment ổn định | P3 |
| System/backup/jobs | Chưa có | Chưa có | Không gọi | Không source | Chưa có dangerous action controls | Không test | MISSING | Health/jobs/backups/restore evidence | P2 |

`MOCK` mô tả toàn chuỗi nghiệp vụ Admin, không phủ nhận backend khách hàng đã có các phần invitation/media/guest/OAuth. Không tạo service trùng khi tích hợp; audit backend là nguồn xác định API hiện hữu.

## Phát hiện cần giữ làm regression

1. **P0 — Mock chạy vô điều kiện.** `src/store/AdminStoreContext.tsx:2,57,67,73` import seed, nạp `loadAdminBrandState(localStorage, INITIAL_ADMIN_STORE)` và persist toàn bộ state. `utils/adminBrand.ts:3,28` phục hồi cả legacy storage. Production không có flag tách môi trường.
2. **P0 — Router không xác thực.** `src/App.tsx:22-68` mount store/shell và mọi route trực tiếp; chưa có login/forbidden/session bootstrap. Không có services/auth feature trong admin. `vite.config.ts:5` chưa có API proxy, cần giải quyết origin khi thêm API thật.
3. **P0 — Xác nhận tiền và xuất bản tự động.** `AdminStoreContext.tsx:199-268` tự đổi PAID, sinh reference ngẫu nhiên, ghi doanh thu/phí, cập nhật gói và chuyển thiệp DRAFT thành PUBLISHED. User yêu cầu mới cấm tự publish ngoài ý muốn; đây phải là thay đổi nghiệp vụ có test, không mang logic mock sang server.
4. **P0 — Refund giả và sai trạng thái một phần.** `AdminStoreContext.tsx:271-326` chỉ clamp amount rồi ghi `REFUNDED` cho cả hoàn một phần; không bằng chứng ngân hàng, không transaction/locking/idempotency, audit IP literal. Toast vẫn gọi ngoài updater ngay cả khi updater từ chối thao tác. Cần phân biệt request/approved/executed refund và chỉ báo thành công theo backend.
5. **P0 — Bảo mật mang tính trình diễn.** `SettingsSecurityPage.tsx:30-53` chỉ kiểm đầu vào frontend, cập nhật `lastPasswordChange`, rồi báo đã đổi mật khẩu; `:119-143` chỉ đổi boolean 2FA. `AdminStoreContext.tsx:490-515` chỉ lọc array session và ghi audit local. Seed `seedData.ts:830` khởi tạo 2FA=true. Không được diễn giải trạng thái đó là bảo mật thật.
6. **P1 — Giá PREMIUM mâu thuẫn cần Owner quyết định qua dữ liệu/policy có thẩm quyền.** `fe/web/src/services/catalogData.ts:313`: 299.000 VND; `fe/admin/src/data/seedData.ts:616`: 399.000 VND; backend OrderService hardcode 399.000 VND. BASIC cùng 199.000 VND. Không tự chọn một mức và không sửa đơn cũ. Chuyển DB phải ghi nguồn/backfill/snapshot, khóa mua nếu cấu hình chưa được xác nhận.
7. **P1 — KPI gắn nhãn tháng nhưng tính toàn bộ lịch sử.** `OverviewPage.tsx:31-52` cộng mọi ledger entry; UI `:92` ghi “Doanh thu ròng tháng”. Chưa có date range. Cần timezone reporting Asia/Ho_Chi_Minh, storage UTC, test biên tháng và refund/fee.
8. **P1 — Ba nguồn template/plan độc lập.** Admin seed; web `catalogService.ts:1,75,161` dùng local catalogData; backend catalog có database. Toggle ẩn trong admin không tác động public. Public `PlansPage.tsx:103-106` chủ động ghi chưa thực hiện thanh toán/nâng cấp và CTA sang `/dang-ky`, không còn checkout/orderService được tìm thấy trong web source hiện tại. Không khôi phục checkout mock để giả hoàn tất.
9. **P1 — Preview admin không phải renderer canonical.** `LiveInvitationStage.tsx` tự dựng cover và section từ 4 layout/8 opening effect enum; `TemplateEditorPage.tsx:32` chỉ 4 tab COVER/IMAGES/LAYOUT/MOTION. Tích hợp cần gọi đúng template manifest/version/runtime đang phục vụ khách hàng, giữ toàn bộ font/layer/animation/snapshot. Không serialize `AdminTemplate` giản lược đè lên editorData thật.
10. **P1 — Upload demo ở browser.** `TemplateEditorPage.tsx:145-164` dùng `FileReader.readAsDataURL` lưu demoImages, không MIME/file signature/server permission. Chưa có video fields/player/jobs trong admin template model. Không đưa base64 này vào production storage adapter làm mặc định.
11. **P1 — Ledger sửa/xóa local.** `AdminStoreContext.tsx:388-418` xóa expense/funding bằng filter; `FinanceOverviewPage.tsx:18-50` tính số tiền bằng JS number. Công thức hiện tách capital khỏi revenue là đúng ý định cần giữ, nhưng không có ledger append-only hay database decimal.
12. **P1 — Account token của web lưu localStorage.** `fe/web/src/services/apiClient.ts:29-48`; `authService.ts:12` type role chỉ USER/ADMIN, logout chỉ xóa token `:97`. Có OAuth Google one-use handoff dedup `:29-50`, cần giữ khi nâng session, thêm OWNER vào contract hợp lệ chứ không tin client role.
13. **P2 — Toàn app admin tải một bundle.** Eager imports `App.tsx:4-20`, không route lazy/Suspense, không server pagination/cancellation/cache. Search toàn hệ thống trong shell lọc toàn state array. Không cần thêm query dependency trước khi có API contracts cụ thể.

## Kiểm tra thực tế và giới hạn

| Kiểm tra | Lệnh / bằng chứng | Kết quả |
|---|---|---|
| TypeScript + production build admin | `npm run build` tại `fe/admin` | PASS, exit 0; Vite 8.4.1, 2.236 modules, build 7,95 giây |
| Bundle baseline | Build output | JS 447,70 kB / gzip 122,89 kB; CSS 36,91 kB / gzip 7,99 kB |
| Lint admin | `npm run lint` tại `fe/admin` | PASS, exit 0, không output lỗi |
| Unit/E2E script admin | `fe/admin/package.json:6-10` | Không có test script/framework hiện hữu |
| Business API/security/DB end-to-end | Không chạy trong audit FE này | UNVERIFIED; mock frontend không chứng minh backend |
| Render desktop/mobile/theme/a11y | Không capture mới trong audit này | UNVERIFIED; không gán điểm a11y/contrast từ source |

Có sẵn responsive classes, theme tokens, tabular numbers, aria labels cho nút icon/toast, Escape/Ctrl+K và reduced motion CSS; đây là cấu trúc đáng tái sử dụng. Chưa kiểm focus trap/restoration của dialog. Labels trong `SettingsSecurityPage.tsx:86-108` không có `htmlFor`/input id và không bao input: quan hệ label cần sửa. Chỉ đánh giá source, chưa kết luận WCAG toàn app. Không tuyên bố motion/touch/device thật đã test.

`specs/048-admin-liquid-glass-ui/spec.md` xác nhận yêu cầu trước là FE-only; localStorage khi đó là thiết kế có chủ đích. Yêu cầu mới thay thế giới hạn đó. `PRODUCT.md` và Constitution hiện vẫn mô tả mock/FE-only; cần amendment cụ thể trước implementation, giữ nguyên design language. `specs/110-fe-be-restructure/verification.vi.md`, `111-codebase-cleanup/verification.vi.md` là bằng chứng lịch sử: 57 backend tests và browser smoke từng pass nhưng không xác minh chức năng Admin production; các báo cáo cũng ghi chưa có payment thật/OAuth consent thật và 5 lỗi workspace integrity có sẵn.

Không tìm thấy bản tích hợp `textura-agency/ai-design-vault` qua tên file/directory và reference text trong `AGENTS.md`, `GEMINI.md`, `PRODUCT.md`, `DESIGN.md`, `.impeccable`, `.agents`. Không fetch tài liệu bên ngoài và không tái cấu trúc app theo vault.

## Thứ tự tích hợp đề nghị

1. Security foundation trước: OWNER bootstrap opt-in không credential trong source; DB-derived role/account active status; private `/api/v1/admin/**`; order ownership; loại confirm-mock khỏi production. Test 401/403 và IDOR trước đổi màn hình.
2. Admin auth/session bootstrap thật; UI login/loading/forbidden/error; không mount mock store ngoài development có tách biệt. Tách mock module ra khỏi production dependency graph.
3. Kết nối read endpoints từng domain; trước tiên dashboard/orders/customers/invitations với pagination và DTO allowlist. Backend không trả credential. Giữ UI hiện có, không thêm CRUD giả trước contract.
4. Plan/payment snapshot và provider verification, rồi nối mutation/reconciliation/refund theo xác nhận backend. Không tự publish thiệp khi cấp entitlement.
5. Template/media phải có impact report và rollback trước nối mutation vào canonical catalog. Kiểm một mẫu trước, các mẫu đã tạo vẫn dùng published snapshot cũ. Kiểm crop/layer/animation và video modal bằng test rendered có evidence.
6. Finance append-only + decimal; sau đó CMS/support/analytics/notification/system theo phase đã định. Không bật marketing/partner chưa có nghiệp vụ.

## Acceptance tối thiểu phía frontend

- Guest vào admin chuyển login; USER vào admin thấy forbidden; token hết hạn/owner bị khóa phải gỡ dữ liệu riêng tư khỏi màn hình. Không flash seed/customer data.
- Refresh/session revoke không khôi phục quyền từ localStorage; đổi browser vẫn lấy cùng business data từ DB; offline không báo thành công và không tự fallback sang mock.
- Double click payment/refund chỉ tạo một kết quả server; lỗi 409/422/500 hiển thị và có thể thử lại có kiểm soát. Không báo PAID/REFUNDED trước evidence.
- Dữ liệu trống là empty state, lỗi là error state; chart không dùng số giả; paginated tables không tải toàn database; đổi filter hủy request cũ.
- 390/768/1440 px, light/dark, bàn phím, reduced motion; dialog focus/labels/errors; menu/search có semantic và focus restoration; public home marquee/template editor/guest URLs không regression.
- Giá public/checkout/entitlement cùng version đã duyệt; đơn cũ giữ snapshot; admin ẩn mẫu không chặn thiệp khách đã tạo.
