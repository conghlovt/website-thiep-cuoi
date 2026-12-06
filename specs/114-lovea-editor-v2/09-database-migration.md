# Migration và bảo toàn dữ liệu

V12 bổ sung draft/public revisions, snapshot và lock. Thiệp đã công khai được chụp từ phiên bản server hiện có, không lấy nháp trong trình duyệt. V13 thêm thư viện media owner; không di chuyển/xóa upload cũ. V14 thêm metadata manifest và schema version; bản cũ giữ schema1.

Đã chạy trên PostgreSQL bằng schema QA riêng, sau đó áp dụng vào schema `public` cục bộ. [database-preservation.json](database-preservation.json) xác nhận giữ **4 tài khoản,157 template,84 thiệp,0 khách,1 phản hồi** tại thời điểm đối chiếu. Digest nội dung thiệp, dữ liệu gốc template và khách đều khớp trước/sau (không tính metadata mới/timestamp đồng bộ manifest).

Backup source trước V2: `.tmp-publish/editor-v2-before.zip`. Backup DB schema public: `.tmp-publish/db-before-editor-v2.dump`, không đưa vào Git và đã giới hạn ACL. Khóa JWT cục bộ mới được giữ riêng, không nằm trong source backup.

Rollback: dừng ghi khi phát hiện lỗi; giữ backend kiểm tra owner/snapshot và dữ liệu mới. Khôi phục dump vào cơ sở dữ liệu riêng để đối chiếu/lấy lại dữ liệu, không đè database hiện tại. Không hạ schema/xóa cột. Không quay lại route mutation cho phép truy cập công khai.

Ngày06/12/2026 đã áp dụng V15–V16 vào schema `public` cục bộ. V15 thêm `invitation_revisions` với unique document/revision, owner, snapshot và giới hạn giữ50 mốc/40MiB. V16 thêm loại phản hồi, event và trạng thái duyệt lời chúc; phản hồi cũ giữ RSVP/VISIBLE. Không drop/truncate bảng.

Backup riêng trước đợt này: `.tmp-publish/db-before-editor-v2-v16-20261206.dump` (ACL người dùng hiện tại/SYSTEM). [database-v16-preservation.json](database-v16-preservation.json) xác nhận8/8 phép đối chiếu khớp, giữ84 thiệp cùng tài khoản/template/khách/phản hồi. Đây không phải bản sao dữ liệu để công bố. Backend local8093 đã chạy V16; schema QA cố định và các schema integration test nằm riêng.

Kiểm tra chỉ metadata phát hiện14 thiệp chưa có editor_data,4 Canvas và66 structured không có engine. Không tự gắn engine hoặc viết lại các bản ghi này. Viewer cũ lấy dữ liệu đã lưu/DTO, không chèn tên/ngày/ảnh/ngân hàng mẫu vào trường còn trống. `public-compatibility-flow.json`8/8 kiểm tra dữ liệu structured, DTO-only, năm2050, engine lạ và timeout/retry.
