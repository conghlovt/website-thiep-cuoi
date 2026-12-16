# Hoàn thiện thay ảnh nhanh và link từng khách mời

Ngày 2026-12-06. Phạm vi: customer editor `fe/web`, guest/media/invitation/RSVP backend
hiện hữu và migration database mới. Không deploy production, không sửa template gốc hoặc
các thay đổi Control Center đang có trong workspace.

## Kết quả

| Phần | Frontend | Backend | Database | Kết quả |
|---|---|---|---|---|
| Thay ảnh nhanh | chọn/xem trước/gán vị trí/tối đa20 ảnh, hủy, undo một lần | upload riêng kiểm signature/dimension/ownership dùng lại | editor_media + designState/revisions/snapshots hiện có | tích hợp và kiểm thử local hoàn tất |
| Khách nhập tay | tên/xưng hô/nhóm, sửa/tìm kiếm | CRUD có ownership | guests hiện có | lưu/tải lại từ máy chủ |
| CSV Excel | UTF-8/BOM, comma/semicolon/tab, preview/lỗi/trùng, tối đa2MB/500khách | preview/atomic import, chuẩn hóa Unicode, kiểm tra lại, khóa thiệp | guests, không tạo bảng trùng | import đồng thời/retry không thêm bản trùng |
| Link riêng | copy, export BOM CSV theo published slug, chặn nháp/thu hồi | token192-bit, revoke/regenerate/sent | V19 nullable revocation/open timestamps + index | link cũ không xem hoặc RSVP được sau thu hồi/cấp lại |
| Hiển thị người nhận | native cover hooks và lời chào chung trên thanh tiện ích | minimal public name/salutation/greeting | không nhân bản thiệp cho mỗi khách | kiểm tra link thật với tên khách trên C42 |
| Sau xuất bản | nút Tạo link theo khách mời mở panel cả mobile | giữ luồng publish hiện có | không tự publish khi thay ảnh/import | đã nối vào share modal |

Crop, layer, kích thước, motion và nội dung khác được giữ khi chỉ đổi imageUrl. Nếu một
upload lỗi, toàn bộ lượt chưa áp dụng; các ảnh đã upload có thể còn trong thư viện để dùng
lại. Không giả thông báo đã lưu server: toolbar phân biệt bản nháp local và synced revision.

Link riêng dùng chung một thiệp và token ngẫu nhiên; tên không nằm trong query URL. Sửa
tên giữ link. Thu hồi giữ guest/RSVP; cấp lại đổi token và đưa trạng thái gửi về chưa gửi.
Copy/export không tự gửi tin hoặc đánh dấu đã gửi. Người dùng tự dán link vào Zalo/email.
Lượt mở là số request resolve thành công, không phải số người duy nhất.

## Database và API

`V19__guest_link_operations.sql` thêm `link_revoked_at`, `last_opened_at` vào guests và index
`(invitation_id,created_at,id)`. Token/FK/guest/RSVP cũ được bảo toàn; không sửa V1–V18.
Ảnh đã có persistence thật, nên không thêm bảng ảnh/API upload trùng.

API mới trong `/api/v1/invitations/{id}/guests`: PUT `/{guestId}`, PATCH `/{guestId}/sent`,
POST `/{guestId}/revoke`, `/{guestId}/regenerate`, `/imports/preview`, `/imports`.
Danh sách giới hạn500dòng mỗi import, server kiểm lại từng dòng; có lỗi thì không ghi một
phần. Import dùng khóa pessimistic trên thiệp và skip cùng tên+xưng hô+nhóm đã chuẩn hóa;
không đặt unique trên tên, vẫn nhập tay được khách trùng tên thật.

Tất cả private API kiểm người sở hữu. Token thu hồi bị chặn ở cả public resolver và RSVP.
Export escape nháy kép, giữ tiếng Việt và neutralize công thức spreadsheet. Chi tiết:
[API contract](contracts/guests.md), [data model](data-model.md).

## Kiểm thử đã chạy

| Kiểm tra | Kết quả |
|---|---|
| Backend `.\mvn.cmd verify` | PASS: 164 cases, 160 chạy thành công; 4 DB tests opt-in skipped, JAR đóng gói thành công |
| PostgreSQL/HTTP `QuickPhotosGuestDatabaseTest` bật opt-in | PASS riêng: V18→V19 giữ guest/token/RSVP cũ; upload thực, save/reload/public snapshot giữ crop/motion/geometry; foreign media/invitation denied; invalid import không ghi; replay/concurrent import chỉ tạo1; revoke/rotate/RSVP đúng |
| Helper ảnh/history | 11 checks PASS, gồm undo/redo, crop mới nhất, stale scope/source và upload references |
| CSV/parser/export | 5 tests PASS, gồm UTF-8, dialect/quoted fields, malformed/limit và formula injection |
| Frontend `npm run build`, `npm run lint` | PASS; final build sau bổ sung greeting cũng PASS |
| Browser ảnh | 10 checks PASS tại1440/390; upload failure/cancel/review/remap/undo; API được stub để kiểm lỗi có chủ đích |
| Browser khách mời | manual/import/error/duplicate/edit/sent/revoke/regenerate/delete/search/copy/export/retry PASS tại1440/390; contract mocks được ghi rõ |
| Live browser editor→Spring→PostgreSQL | 8 checks PASS, **không mock API**: upload2 ảnh, lưu server, khôi phục từ server, nhập tay+CSV, export file, mobile và public recipient greeting |
| Recipient fallback | generic/whitespace không có lời chào giả; tên dài390px không overflow; toolbar opt-out được giữ; axe0 |
| Accessibility/render | axe0 trong các panel mới được scan; ảnh desktop/mobile đã xem, không overflow/page error trong phạm vi mới |
| Impeccable source detector | 0 findings ở2 panel mới;16 advisories trong CSS public minified cũ, không thuộc rules/TSX mới |
| Workspace integrity | PASS:157demos, catalog đồng nhất,0failure;4 cảnh báo historical artifacts cũ |
| Diff/Graphify | diff check sạch; graph cập nhật và xuất HTML theo phạm vi dự án |

Bằng chứng: [live results](browser-checks/live-flow/results.json),
[ảnh](browser-checks/quick-photos/report.vi.md), [khách mời](browser-checks/guests-panel/report.vi.md).
Test database dùng schema/tài khoản/media tạm, không sửa schema làm việc; đã dọn sau test.
QA proxy/backend riêng đã dừng, server người dùng đang chạy được giữ nguyên.

Live E2E phát hiện cover C42 không có hook tên khách: bổ sung lời chào trong thanh tiện ích
chung, không viết lại cover. Bộ test còn xác nhận CORS QA cần origin allowlist đúng và
publish phải có dữ liệu cặp đôi/ngày hợp lệ; không nới các kiểm tra bảo mật để test pass.

## Cách dùng và giới hạn

[Hướng dẫn tiếng Việt](guide.vi.md), [CSV mẫu mở bằng Excel](examples/khach-moi.csv).
Khởi động backend phiên bản mới để Flyway áp dụng V19 vào DB của môi trường đã cấu hình;
lần này chỉ migrate schema QA, chưa deploy/migrate production.

Chưa kiểm Safari/Firefox/thiết bị thật hoặc phần mềm đọc màn hình; không tuyên bố chịu tải
production. CSV là định dạng đã được chọn, không nhận XLSX. Luồng gửi tin nhắn ra dịch vụ
ngoài không thuộc phạm vi; chức năng cung cấp link để người dùng gửi. Nếu chủ thiệp chủ động
tắt thanh tiện ích và mẫu không có hook tên, thanh lời chào cũng được tắt theo cấu hình đó.

Rollback dùng app phiên bản trước và giữ2cột/index additive. Không xóa guest/RSVP/media,
không rollback bằng sửa migration đã áp dụng. Bảo toàn các draft/published snapshot cũ.

## Cập nhật khởi động local — 2026-12-07

Đã khắc phục cách chạy thiếu `JWT_SECRET` bằng launcher `be/start-local.ps1`, sửa hướng
dẫn README và mẫu environment. Backend local khởi động thành công tại8093; Flyway đã
validate19migrations và nâng schema public của PostgreSQL local15433 từV17 lênV19.
Pricing API trả200; auth/me và admin API trả401 khi chưa đăng nhập. Đây là cập nhật DB
development sau lần QA ở trên, không phải triển khai production; không sửa migration cũ.
