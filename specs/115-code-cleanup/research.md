# Quyết định và bằng chứng
- Import graph: dùng Rolldown parser đã cài, dựa trên111 nhưng xuất vào115. Sau đó kiểm tra runtime/resource/test consumers bằng rg.
- Java: giữ entities/controllers/repositories/configuration dù không có import trực tiếp; Spring/reflection là consumer thật.
- Validation sự kiện đang lặp visibility và thời gian trong InvitationVersions/RsvpService: gom trong domain invitation, giữ messages/order/hidden semantics bằng tests109.
- Cache: chỉ profile QA/cache Python có nguồn tạo rõ, không đi reparse và không đang hoạt động. Giữ source baseline/backup và media cho tái hiện/khôi phục.
- Không thay gói dependency hoặc lấy orphan graph làm lệnh xóa tự động.
