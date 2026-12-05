# Chỉnh menu avatar theo ảnh bổ sung — 04/12/2026

Phạm vi: dropdown của avatar trong public Header và dashboard. Giữ các trang quản lý đã có; không thay nội dung thiệp hay thêm Credit AI/Video dạm ngõ/LED/Quà tặng.

## Đặc tả bổ sung

- Tên/email, badge gói hiện hành và link Nâng cấp; nhóm Tổng quan, Thiệp của tôi, Mẫu yêu thích, Tạo thiệp mới; Thông tin cá nhân, Gói dịch vụ của tôi; Hướng dẫn; Đăng xuất.
- Giữ Lovea Wine/Ivory, kiểu Inter. Popup304px, hàng44px, chữ14px, active/hover/focus rõ; không tràn viewport và cuộn trong màn hình thấp.
- Avatar lấy ảnh thật đã được Google cung cấp. Tài khoản Google cũ thiếu URL ảnh có hành động cập nhật qua OAuth thật; chỉ hiện khi backend xác minh đã liên kết Google. Email-only giữ initials.

## Nguyên nhân thiếu ảnh và giải pháp

Metadata kiểm tra cục bộ:1 identity Google,0 tài khoản Google có URL ảnh. Migration đã có, /me ánh xạ ảnh đúng và scope profile đã bật. Không quan sát callback Google thật mới trong phiên này nên không suy đoán Google đã gửi ảnh ở phiên cũ hay chưa.

Bổ sung googleLinked:boolean từ OAuthIdentityRepository, không lộ subject/token và không cần migration. Menu hiện “Cập nhật ảnh Google” cho người đã liên kết; người dùng bấm để xác thực lại. Callback lưu picture từ principal OIDC, sau đó /me trả avatarUrl. Không thể dựng lại ảnh của phiên cũ khi chưa nhận ảnh mới từ Google.

## Kiểm tra

Backend:57 tests đạt; có principal OIDC/UserInfo thật của Spring xác minh ảnh được lưu, Google cũ thiếu ảnh vẫn nhận cờ cập nhật và email-only không bị nhận nhầm. Build/lint đạt, chỉ7 cảnh báo nền cũ. Endpoint OAuth thật trả302 tới accounts.google.com với scope profile; chưa thay người dùng hoàn tất consent.

Lượt browser đầu phát hiện popup320px bị cắt mép trái do avatar nằm trước nút hamburger. Đã sửa neo popup trong viewport trên public mobile, giữ anchor cũ trên desktop/dashboard. Lượt cuối Chrome48/48 và Edge48/48 đạt,0 runtime exception/Unexpected API. Ngoài320/390/820/1440/1920px, đã kiểm tra320×640 và844×390, cuộn đến Đăng xuất, thiếu/hỏng ảnh, cờ Google/email-only, đủ7 mục và điều hướng Mẫu yêu thích. Chưa kiểm tra thiết bị vật lý/Safari/Firefox hay hoàn tất consent Google thật.

API cục bộ:11/11 kiểm tra đạt, register/login/me trả googleLinked=false đúng cho email-only. Xóa đúng2 tài khoản QA tạo cho kiểm thử, không còn user/invitation/response QA. Detector Impeccable:exit0,0 finding. Graphify đã extract code-only và xuất lại graph.html sau source cuối.

Ảnh đã mở xem: desktop dropdown, mobile Google cũ,320×640 và844×390. Ảnh/font đã tải; không cắt ngang menu sau sửa. Ảnh bàn giao `/screenshots/lovea-account-avatar-menu.png` và `/screenshots/lovea-account-avatar-menu-mobile.png` trả200 image/png; `/` và `/dashboard` trả200. Trang setup kỹ thuật cũ tiếp tục trả410, không tạo lại. Link localhost chỉ dùng được trên máy chạy dự án.

Không sửa dữ liệu thật để kiểm tra hình; fixture dùng tên QA/email.invalid và ảnh Google G chỉ để kiểm tra nhánh tải ảnh. Bản bàn giao vẫn cục bộ, chưa commit/push/xuất bản. Năm lỗi kiểm tra workspace nền đã ghi trong verification.vi.md vẫn nằm ngoài đợt chỉnh này.
