# Decisions

1. Avatar thật từ Google, initials khi thiếu/hỏng; logo Lovea không thay. Không dùng một Google G cho mọi tài khoản.
2. Shell dashboard riêng: sidebar238px/topbar82px desktop và72px tablet, nền trung tính sáng, Wine cho CTA/active; giữ shell public đã duyệt. Phone tách search thành hàng riêng, là thích ứng của bố cục ảnh.
3. Nháp thiết bị và thiệp thuộc user là hai nguồn; dùng backendId để dedup, không tự gắn userId vào dữ liệu cũ.
4. Chỉ owner đọc RSVP; public wishes loại trường riêng. Không dùng public API làm số liệu riêng giả.
5. Plan từ dữ liệu thật, favorite local theo user; không ví/xu/credit/thông báo/ticket giả.
6. Restore canvas phải có metadata template hợp lệ và không đè nháp mới hơn; không fallback mở mẫu đầu tiên.

Alternatives: đổi toàn bộ `/pages` sẽ ảnh hưởng workflow cũ nên giữ; số liệu demo cố định không thể bàn giao như chức năng thật nên chỉ dùng fixture QA được gắn nhãn trong báo cáo.
