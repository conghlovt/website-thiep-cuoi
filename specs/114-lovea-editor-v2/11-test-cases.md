# Kế hoạch kiểm thử

TC001–TC026 giữ nguyên theo mục kiểm thử trong [request.vi.md](request.vi.md). Các lớp bằng chứng:

- Unit: revision/ownership/publication, media signature/transparency/private reads/deletion, guest ownership, JWT key isolation và document history/date/calendar/lunar invariants.
- DB/integration: schema riêng; Flyway V11→V16; dữ liệu công khai legacy; hai owner;401/404/409; publish/edit/republish/unpublish.
- Browser/API thật: lưu và restore nháp khác thiết bị; công khai không đọc local; ảnh upload/owner/private/public/thu hồi; geometry desktop/mobile; thao tác Canvas/form/keyboard/history/switch/backup/adoption.
- Sáu trạng thái mỗi mẫu: gốc, editor chưa sửa, sửa thông tin, thay ảnh, preview, published. Cần kết quả riêng157 mẫu và evidence chuyển động.
- Cuối đợt: FE/admin/BE build, lint/integrity, Performance, Chrome/Edge và giới hạn browser/thiết bị không có sẵn.

| TC | Nội dung | Bằng chứng thực thi |
|---|---|---|
|001|Đổi tên, đồng bộ các vị trí đã liên kết|bindings-history23,942 states;39 mẫu còn manual binding được ghi riêng|
|002|Canvas → shared data|bindings-history; compatibility-bindings7|
|003|Ảnh/crop/mask/motion|media15; drop-qr18;942 states decoded1024×1536|
|004|Ngày/thứ/lịch/countdown|split-date66; native-components31; document-invariants52|
|005|Nhiều sự kiện độc lập|bindings-history; event-details17; event-public-policy|
|006|Google Calendar = ICS|document-invariants; event-public-policy với timezone/end/description|
|007|Ảnh bìa/thân/preview|cover-photo-preview trước/sau; catalog-preview-recheck toàn kho|
|008|Đổi mẫu đúng vai|bindings-history; guided-flow25|
|009|Backup đúng mẫu|bindings-history; cloud-history19|
|010|Undo/redo toàn document|document-invariants; bindings-history; guided-flow|
|011|F5 giữ nội dung|bindings-history; offline-queue16; event-details|
|012|Offline/reconnect|offline-queue16, HTTP401 và quota thật|
|013|Hai tab|multitab-race8; trước sửa6/8, sau8/8|
|014|Tiếp tục ở phiên/thiết bị khác|version14/cloud-history19 với browser session độc lập; chưa có hai máy vật lý|
|015|Nháp không đổi public|version14; engagement21; event-public-policy|
|016|Đổi tài khoản không lộ dữ liệu|bindings-history; media; drop-qr|
|017|Owner/API trái phép|backend109; DB integration; version/media/guests API|
|018|Publish lỗi giữ bản public|version-flow; backend InvitationVersionSafetyTest|
|019|Chặn QR demo|document-invariants; drop-qr18; backend validation|
|020|Preview không ghi khách thật|guest-public15; engagement21; native-components31|
|021|Slug trùng|version14; EditorDatabaseFlowTest|
|022|Mobile/tablet/desktop|motion-forms21:320/375/390/430/768/1024/1440/1920 và390×520; event-details|
|023|Motion sau nhiều lần sửa|opening-scroll17; motion-forms21;942 protected metadata comparisons|
|024|Chuyển mode không mất nội dung|guided25; shared iframe identity và history|
|025|Tên tiếng Việt dài/font/layout|long-name-layout3/3 trênC59/C60/C122, giữ font/nội dung, C60 có warning; motion-forms overflow thật;120/121 boundary; cần soát đoạn tên người dùng thực tế|
|026|Dữ liệu sau migration|DB integration V11→V16; database-v16-preservation8/8; public-compatibility8; audio-migration10|

Số sau tên suite là assertion riêng, không cộng các lượt chạy lại thành tổng tính năng. Bằng chứng cấu trúc/automation không thay kiểm tra từng frame timeline, màn hình vật lý hoặc các trường semantic chưa xác định. Trạng thái cuối đọc12/13/17.
