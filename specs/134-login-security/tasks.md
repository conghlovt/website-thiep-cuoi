# Công việc: Bảo vệ đăng nhập

## Phase 1: Đặc tả và thiết kế
- [x] T001 Ghi lại phát hiện, yêu cầu, phạm vi và kế hoạch.
- [ ] T002 Khảo sát đầy đủ các consumer token, OAuth, proxy và trạng thái đa instance.

## Phase 2: Triển khai
- [ ] T003 [US1] Thêm giới hạn đăng nhập bền vững theo tài khoản và nguồn.
- [ ] T004 [US2] Tạo phiên có thể thu hồi và API đăng xuất phía máy chủ.
- [ ] T005 [US3] Chuyển thông tin bí mật sang cookie HttpOnly và bảo vệ CSRF.
- [ ] T006 [US3] Cập nhật frontend, OAuth và phân vùng bản nháp; xử lý phiên cũ và lỗi mạng.

## Phase 3: Xác minh
- [ ] T007 Kiểm thử hồi quy bảo mật, đăng nhập và phiên; kiểm tra Chrome.
- [ ] T008 Rà soát thay đổi bằng security-audit, cập nhật graph và đối soát đặc tả.

## Các vấn đề còn mở từ rà soát
- [ ] T009 [US1] Tránh chặn toàn bộ người dùng khi ứng dụng nhận chung địa chỉ proxy; xác định và kiểm thử cấu hình proxy tin cậy.
- [ ] T010 [US1] Thay khóa tài khoản vô điều kiện bằng cơ chế chống thử mật khẩu có đường phục hồi cho chủ tài khoản.
- [ ] T011 [US2] Kiểm thử migration và thu hồi phiên trên PostgreSQL, gồm hết hạn, nhiều phiên và lỗi cơ sở dữ liệu.
- [x] T012 [US4] Tái hiện và sửa lưu token từ phản hồi đăng nhập hoặc đăng ký thiếu thông tin tài khoản.
- [ ] T013 [US4] Kiểm tra Playwright đăng nhập, đăng ký, lỗi API và phiên với backend cô lập; ghi rõ trường hợp dùng mock.
- [x] T014 [US4] Sửa tên trường số điện thoại tùy chọn trong yêu cầu đăng ký theo hợp đồng backend.
