# Feature Specification: Dọn mã và tệp không dùng
**Created**: 2026-12-06
**Status**: Specified
**Input**: “tối ưu lại code clean xong và xóa bỏ các file không đến” — hiểu là tệp không dùng đến.

## User Scenarios & Testing
### US1 — Xóa đúng tệp dư (P1)
Chủ dự án có cây thư mục gọn hơn, không mất thiệp, tài nguyên, dữ liệu hoặc công việc chưa commit.
Acceptance: mỗi tệp xóa có bằng chứng không còn consumer hoặc là cache tái tạo được; danh sách/bytes được ghi lại; mã đang dùng và tài nguyên tải động được giữ.
### US2 — Mã dễ review, hành vi giữ nguyên (P1)
Logic đang lặp được gom đúng domain, hàm lớn có trách nhiệm rõ và không làm đổi nội dung/API.
Acceptance: luồng sự kiện/publish/RSVP/save/image/history và bìa giữ kết quả; không thêm dependency hoặc thay giao diện để phục vụ refactor.
### US3 — Kiểm chứng và phục hồi (P2)
Có snapshot source, inventory, build/tests và danh sách giữ lại.
Acceptance: bảo toàn dirty112–114,157 mẫu,DB/media/credentials; build/lint/test liên quan và render desktop/mobile; Graphify cuối đợt.

## Requirements
- FR001: Kiểm tra import, dynamic import, CSS, tooling, cấu hình, serialized runtime và Java annotations trước khi kết luận source không dùng.
- FR002: Xóa đúng allowlist đã xác minh; không xóa tài nguyên tải động, migration, env/secrets, upload, DB/volume, backup hoặc báo cáo bàn giao còn dùng.
- FR003: Refactor từng nhóm nhỏ, giữ API/data/ownership/CAS/font/layout/mask/motion và các sửa có sẵn.
- FR004: Chỉ gọi tối ưu hiệu năng khi có phép đo hoặc thay đổi độ phức tạp cụ thể; không hứa tối ưu toàn code từ một benchmark.
- FR005: Mọi xóa đệ quy trên Windows phải kiểm tra absolute path nằm trong workspace, không đi theo reparse/junction và không đụng profile đang dùng.
- FR006: Ghi rõ lỗi nền, tệp giữ lại, giới hạn kiểm tra; không sửa baseline để làm xanh check; không push/deploy.

## Success Criteria
- SC001: Có danh sách từng tệp/source/cache đã xóa và dung lượng thật.
- SC002: Không phát sinh import hỏng hoặc lỗi build/test do cleanup.
- SC003: Các luồng chịu ảnh hưởng giữ output/metadata và render; tài nguyên157 mẫu giữ fingerprint.
- SC004: Báo cáo chỉ nêu kết quả thực thi, không gắn trạng thái hoàn thiện toàn EditorV2 cho cleanup.

## Edge Cases / Assumptions
Ảnh/font/HTML/JSON có thể được tải động; source không reachable vẫn có thể là declaration hoặc tool entry. Spring dùng discovery, không dựa riêng vào import graph. Cache/browser profile có thể tạo lại, ảnh/media/backup không phải cache. Agent phụ hiện hết quota; kiểm tra trực tiếp. Không có dữ liệu thiết yếu cần hỏi thêm.
