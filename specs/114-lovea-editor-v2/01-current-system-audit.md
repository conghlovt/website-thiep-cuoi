# Editor V2 — kiểm tra trước thay đổi

05/12/2026. Nhánh `feat/lovea-editor-v2-20261205`. Bản112/113 chưa commit được giữ nguyên; snapshot source trước V2 tại `.tmp-publish/editor-v2-before.zip` (chỉ source FE/BE, không có env/token/DB).

## Kiến trúc và luồng đang có

`AppRouter` → `CineLoveEditorPage` → iframe template thật → `cineLoveCanvasBridge` (scan, binding, apply override). Form dùng `settings.sharedData`, chi tiết dùng `designState`; template/font/opening runtime dùng chung với demo. Editor113 dùng details/popover tối giản và giữ iframe khi mở bảng/resize. Save queue theo page/token → `invitationService` → REST → `WeddingInvitationController` → Service/Repository → PostgreSQL. Dashboard có thể đọc editorData trên server; trang công khai vẫn có nhánh ưu tiên local.

## Chức năng đã có bằng chứng

Guided-like tool panels, advanced inspector/layer, font/crop, nhiều trường sự kiện, nhạc/QR, bìa mẫu, preview, local/cloud badge, backup, undo design-only. Hồi quy113:416 assertion; đây không phải bằng chứng đủ cho V2 hoặc toàn bộ157 mẫu. Backend hiện có JWT/Google, owner RSVP, media upload, các migration V1–V11.

## Lỗi đã xác nhận bằng mã nguồn

| ID | Mức | Vị trí | Vấn đề |
|---|---|---|---|
| SEC01 | P0 | SecurityConfig | `invitations/**` permitAll, media POST permitAll |
| SEC02 | P0 | WeddingInvitationController | Thao tác chủ sở hữu dùng UUID chung khi principal null |
| SEC03 | P0 | WeddingInvitationService.saveDraft | Không tìm thấy bản ghi theo owner vẫn tạo entity với ID request |
| PUB01 | P0 | Entity/Service | Chỉ một editor_data; PUT có thể đổi published flag và slug, không có snapshot/revision độc lập |
| PUB02 | P0 | cineLoveAutosave.saveSnapshot | Sau publish chỉ gửi snapshot đã publish; chỉnh sửa mới không được đồng bộ đa thiết bị |
| PUB03 | P0 | InvitationViewPage | Bản công khai có thể ưu tiên dữ liệu local thay vì snapshot server |
| DATA01 | P1 | switchCineLovePageTemplate | keepText có thể sao chép toàn designState theo node ID sang mẫu mới |
| DATA02 | P1 | handleRestoreBackup | Cần khôi phục cả template reference, không chỉ settings/overrides |
| DATA03 | P1 | updateSharedData | Đổi ngày chính đang đổi ngày của mọi event |
| DATA04 | P1 | createDefaultPageSettings | Có sẵn ngân hàng demo và hạt/nhạc ghi đè mặc định, thiếu xác nhận trước public |
| PRIV01 | P0 | local persistence | Danh sách nháp/backup dùng key chung không phân tài khoản |
| MED01 | P1 | MediaService | Upload public, chỉ tin MIME/đuôi client, chưa owner/library/private draft media |
| HIST01 | P1 | Editor page | Undo chỉ giữ designState, chưa redo và transaction dữ liệu chung |

## Phần còn thiếu so với prompt

Manifest/capabilities cho mọi mẫu; full document history; Guided7 bước có resume; explicit detach/relink; media library/asset ownership; lịch âm/multi-event độc lập; validation provenance; token khách mời; optimistic locking/đa thiết bị; per-template6-state regression. Các chức năng có một phần UI không được ghi nhận hoàn thành khi chưa nối dữ liệu thật.

## Phương án và rollback

Sửa P0 trước: thu hẹp public routes, bắt principal, cấm upsert ID lạ; thêm cột revision/published snapshot bằng migration cộng thêm, giữ editor_data làm draft; public DTO chỉ trả snapshot. FE gửi draft mới nhất, publish riêng, dùng slug server. Sau đó tách các engine nhỏ theo trách nhiệm, giữ renderer gốc. Các phase tiếp theo chỉ triển khai khi gate trước đạt.

Rollback code dùng snapshot/commit riêng từng phase; không drop cột hoặc xóa dữ liệu. Backend cũ vẫn đọc các cột cũ, nhưng rollback security không được coi là phương án production an toàn. Không chạy destructive migration, không push/deploy.

## Kiểm thử và reference

Backend unit/security/integration, hai tài khoản riêng, public snapshot sau khi save nháp, conflict409, publish thất bại, slug, restore/switch/history; FE browser desktop/mobile, offline/quota và iframe identity. Catalog phải có báo cáo từng mẫu, không suy tổng thể từ vài mẫu.

AI Design Vault đã được tham khảo trong specs048/106; README kiểm tra lại. Chỉ dùng nguyên tắc tokens, semantic HTML, QA/performance. Quy tắc bắt đổi toàn bộ motion sang springs/install harness xung đột bảo toàn template nên không áp dụng. Giữ email/Google hiện có; không khôi phục Facebook đã được người dùng yêu cầu loại bỏ trước đó.

## Đối chiếu sau triển khai06/12/2026

Bảng trên là audit trước sửa. SEC01–03/PRIV01 được xử lý bằng principal/owner, không upsert ID lạ và storage chia tài khoản. PUB01–03 dùng CAS và public snapshot server. DATA01–04 có switch/restore toàn tài liệu, độc lập sự kiện và QR/animation theo nguồn. MED01 có thư viện owner/private và xác thực bytes. HIST01 có transaction undo/redo và cloud history.

QA phát hiện và sửa thêm race hai tab mượn CAS trong localStorage, catalog phân trang lặp ID đồng hạng, viewer legacy/DTO lấy nội dung sai nguồn, map rỗng dùng địa điểm mặc định và guest update reset ảnh bìa. Sự kiện bổ sung type/end/description/order/visibility và validation cùng client/server. Bằng chứng trước/sau giữ trong logs, không đổi source157 mẫu để che lỗi.

Kết quả cuối109 backend,942 trạng thái và157 Preview kiểm tra lại ở12; mapping26TC ở11. Không gọi audit đã đóng thành nghiệm thu toàn bộ thiết bị:39 mẫu thiếu cặp tên/5 mẫu thiếu ngày giữ compatibility thủ công, thiết bị vật lý và giới hạn hiệu năng còn ghi ở17. Dữ liệu public sau restart cuối vẫn4users/157templates/84invitations/0guests/1response.
