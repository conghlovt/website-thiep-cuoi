# Kiểm chứng giao diện khách mời

Ngày 2026-12-06. Dùng Impeccable craft-floor/harden và thiết kế editor hiện hữu (Inter,
giấy sáng/Wine, vùng bấm 44px); không thay thiết kế thiệp bên trong iframe.

Đã xem giao diện editor hiện hữu trước sửa. Sau sửa đã xem ảnh danh sách desktop và
preview CSV mobile, chỉnh inline emphasis để không ngắt câu do CSS cũ.

## Kiểm tra đã chạy

- TypeScript: `npm exec -- tsc -b --pretty false` PASS.
- Lint: `npm run lint` PASS, không warning mới.
- Parser/export: `node --test THIEP_CUOI_ONL/tests/editor/guest-csv.test.mjs` PASS 5 tests.
- Chromium UI component: `node specs/120-quick-photos-guest-links/browser-checks/guests-panel.cjs`.
  Hai viewport 1440 và 390; actual React component được tải từ Vite, API responses được
  mô phỏng theo contract. Đây không phải bằng chứng backend/DB thật.
- Nhập tay, đọc file CSV UTF-8/BOM/semicolon/quoted, preview lỗi và trùng, tạo danh sách,
  sửa khách, đánh dấu gửi rõ ràng, thu hồi/cấp lại/xóa, tìm kiếm, copy và export: PASS.
- Clipboard dùng slug đã xuất bản, không dùng draft slug; copy không tự đánh dấu đã gửi.
- Export BOM CSV có escape spreadsheet formulas và đúng link; link thu hồi không được
  copy/export. Thiệp chưa xuất bản chặn cả copy/export và không render input link.
- API danh sách lỗi 503 rồi retry thành công; không có thông báo thành công giả.
- Không tràn ngang, không page error ở hai viewport. Axe WCAG A/AA/2.1AA trong component:
  0 violation. Kiểm bằng Chromium emulation, chưa physical device/Safari/Firefox/AT.

Ảnh và `results.json` nằm cùng thư mục. Dữ liệu tên trong runner là dữ liệu test, không
phải thông tin khách hàng. CSV không được gửi tới hệ thống ngoài; server nhận JSON rows
để xác thực lại. Gửi Zalo/email thực tế là thao tác của người dùng, không tự gửi tin nhắn.

Root chạy thêm kiểm thử API/database và editor/public cover tích hợp thật riêng. Kết quả
mô phỏng ở đây không thay thế các kiểm chứng đó.
