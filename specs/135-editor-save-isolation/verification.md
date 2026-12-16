# Kiểm tra luồng chỉnh sửa

- Security-audit xác định tình huống chuyển phiên trong khi đang chờ quyền lợi: yêu cầu tạo bản nháp có thể sử dụng token tài khoản mới. Kiểm thử Playwright tái hiện lỗi trước khi sửa: hàm gửi bản nháp được gọi một lần sau khi đổi token.
- Sau khi sửa, kiểm thử xác nhận không gọi hàm gửi, trả trạng thái `unauthorized`, giữ dữ liệu trong vùng lưu của tài khoản ban đầu và không ghi sang vùng lưu của tài khoản mới.
- Năm kiểm thử Playwright đạt: chuyển hướng ẩn danh, đổi phiên khi đang lưu, lưu thành công với xác nhận giả lập, chỉnh sửa/lưu lỗi/xem trước tại 1440 px và 390 px. API xác thực, quyền lợi và thao tác ghi trong các kiểm thử là giả lập; không xác nhận tích hợp PostgreSQL hay lưu/xuất bản thực tế.
- Production build đạt; `python scripts/verify-workspace.py` đạt với các cảnh báo về hiện vật lịch sử thiếu sẵn. Security-audit diff chỉ cho dòng sửa trả 0 phát hiện mới. Không phải kiểm toán đầy đủ toàn bộ trình chỉnh sửa hay cấu hình triển khai; các rủi ro đăng nhập đã ghi ở spec 134 vẫn ngoài phạm vi thay đổi này.

## Backend và PostgreSQL thật — 14/12/2026

- `LOVEA_DB_QA=true mvn -q -Dtest=EditorDatabaseFlowTest test` đạt trên PostgreSQL tại schema cô lập `editor_v2_qa_751075bfc9cc`: kiểm tra lưu/đọc, hai chủ sở hữu, từ chối tài khoản khác, xung đột phiên bản, xuất bản và khôi phục. Dữ liệu fixture và schema thử vẫn được giữ lại.
- Playwright Chromium 1440 × 900 sử dụng backend Spring Boot thật trên cổng 8097 và schema trên, không giả lập phản hồi API: đăng ký tài khoản kiểm thử (201), mở bản sao mẫu C42, sửa tên, lưu nháp (201), đọc lại theo ID (200), xóa riêng bản lưu cục bộ của trình duyệt kiểm thử và mở lại từ máy chủ. Cả hai tên khớp dữ liệu đã lưu; xem trước mở được; không có lỗi JavaScript. Yêu cầu API được chuyển tiếp đến backend cô lập, không ghi vào schema ứng dụng.
- Kiểm thử race đổi tài khoản trước đó vẫn dùng giả lập có kiểm soát; chưa tái hiện race này với hai phiên backend thật. Chưa kiểm tra ứng dụng trên thiết bị mobile thật hoặc xuất bản qua trình duyệt.
