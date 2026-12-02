# Kế hoạch

1. Chốt danh sách bằng `CL135 OR (eventType != WEDDING AND hasEnvelope=false)` từ danh mục. Đã kiểm tra DB: không có thiệp người dùng tham chiếu 31 mẫu.
2. Snapshot danh mục, DB, các profile và config còn lại. Xóa đúng 31 mục khỏi hai nguồn danh mục; dọn ánh xạ riêng và profile CL135.
3. Chuyển đúng các config/preview/detail/bìa CL135 ra khỏi public bằng PowerShell với kiểm tra đường dẫn tuyệt đối. Giữ tài nguyên dùng chung và archive gốc.
4. Thêm migration V5 với danh sách slug cố định và điều kiện bảo vệ tham chiếu. Áp dụng transaction ở DB cục bộ, so sánh hash dữ liệu thiệp.
5. Kiểm tra 157 mục giữ nguyên, số lượng 118/39, toàn bộ WEDDING; API và raw preview của mẫu gỡ không truy cập được; kho mẫu mobile/desktop, mẫu còn lại vẫn mở được. Build, lint và cập nhật Graphify.
