# Kế hoạch triển khai

1. Dùng Graphify đánh giá editor và đối chiếu DESIGN, render đợt112. Áp dụng Impeccable distill/Operate/craft-floor rồi polish.
2. Gom phần nội dung, checklist và khay ảnh bằng native details/summary; các control vẫn mount, không sao chép state và không đổi iframe key.
3. Dùng native popover cho công cụ canvas phụ để thoát vùng overflow. Định vị một lần khi mở theo nút bấm; không thêm listener vị trí mỗi frame.
4. Tinh giản toolbar, rail, heading và các nhóm inspector bằng CSS trong shell. Không áp CSS vào tài liệu thiệp.
5. Rà React Best Practices: useId ổn định, không thêm effect reset form, không thêm fetch/thư viện, semantics native và focus giữ nguyên.
6. Kiểm tra hình ảnh desktop/mobile và bộ responsive/hồi quy đã điều chỉnh để đi qua các nhóm mở rộng, build/lint, diff và cập nhật Graphify.

Các lần thử giao việc phụ không chạy do giới hạn credit workspace; phần triển khai và kiểm tra tiếp tục trong luồng chính, không coi đó là đánh giá độc lập.
