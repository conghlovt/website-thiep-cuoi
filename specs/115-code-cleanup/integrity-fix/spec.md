# Follow-up: năm lỗi workspace integrity

Yêu cầu 06/12/2026: “giúp tôi fix 5 lỗi kiểm tra kia”. Tiếp nối cleanup115; không thay giao diện hoặc dữ liệu người dùng.

## Hành vi cần đạt

1. FE catalog curated là nguồn chuẩn; đồng bộ BE nguyên byte, giữ đủ157 ID, thumbnail/demo, dữ liệu editor và taxonomy mới. Producer phải ghi cùng một buffer vào hai bản; có lệnh check/sync không tái sinh nội dung.
2. Bốn đường dẫn trong operations004 là lịch sử, không phải tài sản bắt buộc hiện hành: archive ChungDoi đã bị loại khỏi manifest ở commit fcf5c7d; ba đường dẫn tools đã thiếu từ feature078 và không có bản gốc trong Git. Không giả khôi phục bằng file/thư mục rỗng.
3. Giữ operations004 và archive manifest nguyên trạng. Ghi chính sách lưu giữ rõ đúng bốn mục lịch sử, lý do/provenance. Default vẫn báo availability trong warnings; --strict-history tiếp tục thất bại khi thiếu. Nếu hiện diện, checksum tệp lịch sử vẫn được kiểm tra.
4. Không làm yếu các kiểm tra archive canonical, demo157, catalog parity, retired slug, source backup, thư mục sản phẩm, old-path hoặc các moved path khác.
5. Có kiểm thử âm: catalog drift, mất/sửa archive canonical, mất demo, moved path mới bị thiếu, policy trỏ tài sản canonical hoặc không khớp lịch sử, sửa file lịch sử hiện diện. Mọi trường hợp này phải lỗi ngay cả khi không strict.

## Thực hiện và nghiệm thu

- [x] Điều tra bằng Graphify/mã nguồn/Git; lưu baseline năm lỗi từ cleanup115.
- [x] Sửa nguồn/producer catalog và lệnh check/sync, kiểm thử fixture drift.
- [x] Thêm retention policy, phân biệt tài sản hiện hành và chứng cứ lịch sử, cập nhật tài liệu.
- [x] Chạy default đạt zero failures và strict-history báo đúng bốn tư liệu thiếu; âm tính phải bắt lỗi.
- [x] Build/check phù hợp; xác nhận FE catalog/157 HTML/157 manifest/canonical archives không đổi, cập nhật Graphify.

Phạm vi nhỏ này bổ sung vào feature115, không chạy lại initialization Spec Kit hoặc ghi đè snapshot/biên bản cleanup trước.
