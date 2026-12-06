# Kết quả kiểm thử Editor V2 —06/12/2026

Mã nguồn và API/database đang chạy **cục bộ**, chưa commit/push/deploy V2. Bảo toàn source mẫu và các thay đổi112/113 có sẵn. Kết quả là các phép kiểm tra đã thực thi, không phải cam kết mọi pixel/mọi thiết bị đều đạt.

|Nhóm|Kết quả|Bằng chứng|
|---|---|---|
|Backend/package, gồm PostgreSQL integration thật|109/109;0 failure/error/skipped;19 suites|backend-final-all.log; backend-test-results.json|
|Web build cuối|Đạt|frontend-editor-v2-final.log|
|Admin build|Đạt,8,82 giây|admin-final-build.log|
|Web lint|0 lỗi;1 warning có sẵn tại ChineseLuxuryInvitation.tsx:309|frontend-editor-v2-lint.log|
|git diff --check|Đạt|diff-check-final.log|
|Workspace integrity|5 lỗi nền giống specs111, không phát sinh nhóm lỗi mới|workspace-integrity-final.log|
|Catalog6 trạng thái|157 mẫu;942/942 phép kiểm tra cấu trúc/data/render|browser-checks/catalog-six-states-photographs.json|
|Preview kiểm tra lại sau sửa ảnh bìa|157/157, giải mã ảnh và đổi guest thật|browser-checks/catalog-preview-recheck.json|
|Manifest|157/157;9762 node;2035 unresolved/candidate|browser-checks/template-manifests.json|
|Bảo toàn database public|8/8 đối chiếu khớp;4users/157templates/84invitations/0guests/1response|database-v16-preservation.json|

|Document/lịch/âm lịch/DST/history|54/54|browser-checks/document-invariants.json|
|Draft/public/API/database|14/14|browser-checks/version-flow.json|
|Canvas/binding/history|23/23|browser-checks/bindings-history.json|
|Cloud restore|19/19|browser-checks/cloud-history-flow.json|
|Hai tab thật|8/8|browser-checks/multitab-race-flow.json|
|Offline/reconnect/401/quota|16/16|browser-checks/offline-queue-flow.json|
|Guided/advanced|25/25|browser-checks/guided-flow.json|
|Media owner/private/public|15/15|browser-checks/media-flow.json|
|Drag/drop/QR/race|18/18|browser-checks/drop-qr-flow.json|
|Native components|31/31|browser-checks/native-components-flow.json|
|Native components — Edge|31/31|browser-checks/native-components-flow-edge.json|
|Split dates|66/66|browser-checks/split-date-flow.json|
|Motion/overflow/responsive/source forms|21/21|browser-checks/motion-forms-flow.json|
|Guest personalization|15/15|browser-checks/guest-public-flow.json|
|RSVP/wishes/moderation|21/21|browser-checks/engagement-flow.json|
|Legacy/DTO/timeout|8/8|browser-checks/public-compatibility-flow.json|
|Manual semantic binding|7/7|browser-checks/compatibility-bindings-flow.json|
|Opening/autoscroll|17/17|browser-checks/opening-scroll-flow.json|
|Audio/Base64 migration|10/10|browser-checks/audio-migration-flow.json|
|Event details/reorder/hide/mobile|17/17|browser-checks/event-details-flow.json|
|Public event policy/API|13/13|browser-checks/event-public-policy.json|
|Ảnh bìa private trong Preview|12/12|browser-checks/cover-photo-preview.json|
|Bìa published/Enter/Space/pointer|10/10|browser-checks/published-cover-photo.json|
|Tên Việt dài/font thật|3/3|browser-checks/long-name-layout.json|
|Link bàn giao và public routes|13/13|browser-checks/handoff-smoke.json|

Các lượt chạy Chrome/Edge riêng và kiểm tra lại không cộng thành tổng tính năng.17 event UI checks đã qua cả Chrome và Edge; responsive320/375/390/430/768/1024/1440/1920,390×520 đã render và thao tác. Tablet/mobile là emulation; chưa kiểm tra Safari/iOS/Android vật lý hoặc Firefox.

Ảnh thay thế dùng một ảnh cưới nguồn thật1024×1536, upload owner qua API với thumbnail do trình duyệt tạo. Mỗi mẫu được mở nguồn/editor/thay tên và ngày/thay ảnh/Preview/publish thật vào schema QA riêng. Tất cả ảnh nguồn/Preview/public không ghi nhận imageErrors trong các phép đo. Source.nodes giữ nguyên, không đổi metadata motion/mask/clip. Ảnh sáu trạng thái chụp tại các vị trí cuộn khác nhau để thấy vùng đang sửa, không phải pixel diff cùng tọa độ.

Rà ảnh phát hiện lỗi guest update reset ảnh bìa; đã sửa và kiểm tra lại157 Preview. Tám bìa không có photoNodes là thiết kế trang trí/ảnh tĩnh độc lập: kiểm tra giữ nguyên bìa khi đổi guest, không gán ảnh album lên họa tiết. Các báo cáo lỗi lần đầu và ảnh trước sửa vẫn được giữ riêng để đối chiếu.

118 mẫu có đủ semantic cặp tên;39 mẫu cần manual binding. Thêm5 mẫu chỉ thiếu semantic ngày (C-XANH,C25,C102,C63,C128); tổng44 mẫu thiếu ít nhất một core field tự động. Đây là giới hạn compatibility được chỉ rõ trên UI/report; không gọi942 pass là mọi dòng chữ tự động đồng bộ. 26TC được ánh xạ trong11-test-cases.md; chi tiết từng mẫu trong13.

Hiệu năng dùng6 lượt trước/sau có trace thật, xem15-performance-report.md. Còn16 long tasks trong kịch bản headless dev; không tuyên bố FPS/INP production hay không có mọi memory leak.

Graphify cập nhật3120 nodes/8420 edges/146 communities, xuất graph.html; log graphify-final-handoff.log và graphify-final-handoff-export.log. Tài liệu và screenshot chỉ chứa fixture QA/public source; không đưa DB dump, JWT, OAuth secrets hoặc dữ liệu khách thật vào bundle.
