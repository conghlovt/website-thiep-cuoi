# Validation

Frontend5183/backend8093/PostgreSQL15433 đang chạy. Sau backend source thay đổi, dùng launcher đã xác minh ownership để restart và áp dụng V11; không sửa cấu hình OAuth riêng.

1. Chạy backend test offline bằng Maven cache và frontend build/lint.
2. Đăng nhập email/Google: avatar mở menu; thành công đến `/dashboard`. Đăng xuất rồi mở dashboard yêu cầu đăng nhập.
3. Kiểm tra overview, thiệp, hồ sơ, websites, wishes, RSVP, plans, favorites, hỗ trợ; thiếu dữ liệu có empty/error thật.
4. Đổi user không lộ thông tin user trước; RSVP người khác bị chặn; public wish không trường riêng.
5. Chrome/Edge viewport320/390/820/1440, drawer chạm/Tab/Escape, avatar lỗi, search, favorite persistence, copy link, reduced-motion.
6. Cập nhật Graphify; báo đúng trạng thái local/chưa xuất bản và giới hạn consent/thiết bị thật.
