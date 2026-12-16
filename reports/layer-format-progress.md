# Kiểm tra giao diện 157 mẫu

15:24:25 16/12/2026

Chromium 390 × 844 có cảm ứng giả lập và 1440 × 900. PostgreSQL qa_ui64 sao chép từ public. Quyền QA theo FREE v2, BASIC v2, VIP v1 và PREMIUM v1 cũ. Không xuất bản.

Canvas độc lập đã đạt 157/157 mẫu, 9.762 lớp, 10.684.506 phép đối chiếu với 64 tổ hợp, gồm định dạng QR, RSVP và phong bì (layer-special16-v3.jsonl).

UI nâng cao dùng 64 tổ hợp ẩn/hiện, độ đục, trái, trên, rộng, cao. Các giá trị được nhập bằng sự kiện DOM trên ô giao diện. Lưu, tải lại và xem trước qua Playwright. Kiểm tra giãn chữ và giãn dòng qua UI. Trên iframe xem trước, dùng canvas bridge kiểm tra riêng chữ, ảnh, lịch, bản đồ, đếm ngược và video. Trong luồng UI, QR, RSVP và phong bì kiểm tra cấu trúc. Định dạng được kiểm tra trong bộ canvas riêng.

FREE và BASIC kiểm tra chế độ nâng cao bị khóa và sửa chữ, ảnh. CL62 loại trừ hai nút theo bộ kiểm tra cũ.

## layer-format64

4638/40192 lượt đạt · 0 lượt lỗi chưa có lần chạy lại đạt · đang chạy

- PREMIUM 390 px, 1167 lượt đạt, 18/157 mẫu đủ lượt
- PREMIUM 1440 px, 1152 lượt đạt, 18/157 mẫu đủ lượt
- VIP 390 px, 1167 lượt đạt, 18/157 mẫu đủ lượt
- VIP 1440 px, 1152 lượt đạt, 18/157 mẫu đủ lượt

## layer-standard-ui

628/628 lượt đạt · 0 lượt lỗi chưa có lần chạy lại đạt · đã xong

- FREE 390 px, 157 lượt đạt, 157/157 mẫu đủ lượt
- FREE 1440 px, 157 lượt đạt, 157/157 mẫu đủ lượt
- BASIC 390 px, 157 lượt đạt, 157/157 mẫu đủ lượt
- BASIC 1440 px, 157 lượt đạt, 157/157 mẫu đủ lượt
