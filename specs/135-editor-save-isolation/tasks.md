# Công việc: Bảo vệ bản nháp khi đổi tài khoản

## Phase 1: Khảo sát
- [x] T001 Rà soát luồng chỉnh sửa và tái hiện lỗi đổi phiên khi tải quyền lợi bằng Playwright.
- [x] T002 Ghi đặc tả, phạm vi và kế hoạch kiểm tra.

## Phase 2: Sửa lỗi
- [x] T003 [US1] Dừng yêu cầu lưu nếu phiên đã thay đổi sau khi tải quyền lợi.
- [x] T004 [US1] Kiểm tra bản nháp thiết bị được giữ nguyên và không có yêu cầu lưu với phiên mới.

## Phase 3: Xác minh
- [x] T005 [US2] Chạy lại Playwright: truy cập ẩn danh, chỉnh sửa, lưu lỗi và xem trước tại desktop/mobile.
- [x] T006 Rà soát security-audit thay đổi, chạy build và cập nhật Graphify.
