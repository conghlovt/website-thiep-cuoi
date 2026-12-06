# Giới hạn còn lại

Các chức năng chính đã triển khai và có bằng chứng cục bộ ở12. Không khẳng định nghiệm thu100% trên mọi thiết bị hoặc tự đồng bộ toàn bộ nội dung của157 mẫu.

1. Có39 mẫu chưa có đủ cặp tên semantic;5 mẫu khác thiếu ngày, tổng44 cần liên kết/sửa thủ công ít nhất một core field.2035 node unresolved/candidate còn giữ cơ chế tương thích. Văn bản/ảnh chứa nội dung khác không có binding phải được người dùng rà; không tự OCR/đổi vai hoặc viết lại source. Danh sách riêng ở07/13.
2. Tên dài có dấu đã gõ thật trênC59/C60/C122, font gốc và nội dung giữ nguyên. C60 phát cảnh báo overflow; người dùng cần chỉnh cỡ chữ/xuống dòng khi review. Không tự thay font hay ép một kích thước cho mọi mẫu. Rà contact sheet không thay kiểm tra mọi dòng chữ trong các trang thiệp dài.
3. Chưa có Safari iOS, Chrome Android vật lý, Firefox hoặc hai máy vật lý. Đã có Chrome/Edge thật, responsive emulation và hai browser session/tab độc lập. Cần kiểm tra các môi trường còn lại trước khi công bố hỗ trợ đầy đủ.
4. Benchmark headless Vite dev vẫn có16 long tasks; chưa có field INP, GPU dropped-frame/hardware FPS hoặc heap soak dài hạn. Không cam kết triệt tiêu mọi giật hay memory leak.
5. Workspace integrity còn5 lỗi nền đúng như specs111: hai nguồn catalog JSON lệch và4 đường dẫn archive/investigation đã bị xóa trước đó. Không khôi phục tệp người dùng đã loại bỏ để làm xanh check. Lint còn1 warning cũ ở ChineseLuxuryInvitation.tsx:309 ngoài phạm vi editor.
6. Legacy structured/DTO viewer được giữ, chưa tự chuyển mọi thiệp cũ sang CanvasV2. Không viết lại66 structured/14 null/4 Canvas hiện có. Base64 quá lớn gây quota sẽ dừng an toàn, giữ dữ liệu và báo lỗi; chưa có IndexedDB fallback tùy chọn.
7. Chưa commit/push/deploy V2. localhost5183/8093 chỉ dùng trên máy chạy dự án; chưa xác minh truy cập từ thiết bị khác. Không dùng fixture QA hoặc linklocalhost làm thiệp production.

Nguồn thuật toán âm lịch gốc tại Leipzig không truy cập được qua web tool; đã dùng thư viện ISC có source và kiểm tra các mốc lịch Việt Nam. Agent phụ không hoạt động do quota workspace; phần còn lại thực hiện trực tiếp. Không có yêu cầu người dùng cung cấp dữ liệu thiết yếu đang treo.
