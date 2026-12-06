# Tiến độ theo phase

Theo [tasks.md](tasks.md), [plan.md](plan.md) và yêu cầu đầy đủ. Phase0 đã có audit/spec/backup. Phase1 đã có gate DB và trình duyệt cho ownership, CAS, nháp/public, restore từ cloud và conflict.

Phase2 đã có manifest157 mẫu, full document history, binding hai chiều/tách nối, thư viện ảnh riêng, migration Base64 theo thao tác, sự kiện độc lập và lịch dương/âm Việt Nam. Gate binding/history23/23, cloud history19/19, media15/15, split date66/66 và dữ liệu lịch54/54 có kết quả riêng.

Guided7 bước, advanced cùng document/iframe, preview tablet/guest/motion, token khách/RSVP/lời chúc có duyệt, cloud history/conflict đã nối API và kiểm tra thật. Đã chạy157×6=942 trạng thái. Convergence bổ sung sự kiện (T060), ảnh cưới giải mã thật (T061), đối chiếu báo cáo (T062) và lỗi bìa reset ảnh khi đổi guest (T063). Kiểm tra lại Preview toàn kho sau bản sửa được tách thành report riêng.

Chạy từ THIEP_CUOI_ONL: `npm run db:up`, `npm run dev:be`, `npm run dev:web`; giữ volume cũ. Web5183/admin5184/API8093/PG15433. QA5185/API8095/schema editor_v2_qa_d9cddc8e2e0e tách public. UPLOAD_DIR của QA dùng đường dẫn tuyệt đối D:/developer/Website/.tmp-editor-v2-media, không đổi sang đường dẫn tương đối khi restart. Không chạy hai script cùng CDP port; Chrome9460/Edge9461.

Build/tests ở12; rollback ở09; giới hạn ở17. Mã V2 chưa commit/push/deploy. Localhost chỉ mở trên máy chạy dự án, chưa xác minh truy cập thiết bị khác.
