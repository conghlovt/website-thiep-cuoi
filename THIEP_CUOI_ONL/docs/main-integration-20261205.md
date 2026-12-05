# Hợp nhất main — 05/12/2026

Hợp nhất `origin/main` tại `fa7be97` với các phần đã hoàn tất trên nhánh phát triển, gồm giao diện public, tài khoản Google, editor, cấu trúc FE/BE, dọn code và bằng chứng QA.

## Xử lý tích hợp

- Di chuyển 12 background và module entry cover từ đường dẫn frontend cũ sang fe/web.
- Giữ 12 bìa V6 đã có trên main, chọn một engine mở cho từng mẫu để tránh chồng với V5; các bìa còn lại giữ engine hiện tại.
- Dùng node binding đã review để đọc tên/ngày từ thiệp, không dùng tên minh họa của artwork. Đưa sự kiện semantic về đúng scope Document và đồng bộ khi editor đổi dữ liệu.
- Nút native giữ click/tap/Enter/Space. Sự kiện hoàn tất chỉ phát sau chuyển động; focus trả về nội dung, source-opening không áp thêm fade.
- Tôn trọng alignment của từng field, kiểm tra box chữ nằm trong artwork ở mobile/desktop.
- Đổi runner Playwright cũ sang entrypoint CDP có sẵn trong dự án; không thêm dependency runtime.
- Đưa baseline kiểm thử tối ưu vào thư mục baseline có version control để chạy được từ bản clone, thay cho phụ thuộc bản sao .tmp bị ignore.
- Không đưa credential, uploads, database hoặc cache Graphify vào commit.

## Kiểm tra

Web TypeScript/production build và lint đạt; còn cảnh báo lint cũ đã được ghi ở feature 111. Kiểm tra 12 bìa × 390/1440 = 24 trường hợp đạt, thêm reduced motion; không có uncaught exception. Có kiểm tra ảnh tải xong, tên/ngày/khách mời, chỉ một lớp cover, không tự mở, input thật, và sự kiện hoàn tất sau khi cover rời đi.

Hồi quy preview/modal/bàn phím/mobile: Chrome 58/58, Edge 58/58. Bộ kiểm tra cache/lookup với baseline có version control: 13/13, đối chiếu 7.080 alias. Backend không đổi trong merge; 57 test/package trước đó đã đạt. Graphify được cập nhật sau tích hợp.

Có thể chạy lại `node THIEP_CUOI_ONL/tests/layout-qa/verify-collection-entry-covers.mjs` khi web đang chạy cổng 5183 và Chrome đã cài ở vị trí chuẩn Windows. Runner thực tế ở verify-collection-entry-opening.cjs. Các kết quả cục bộ nằm trong tests/artifacts; ảnh minh họa QA nằm trong specs/111-codebase-cleanup/browser-checks/after.

Chưa kiểm thử Safari/Firefox/iOS/Android thật hoặc OAuth consent thật. Các lỗi integrity dữ liệu lịch sử đã ghi trong feature 110/111 vẫn giữ nguyên; không đổi dữ liệu để che lỗi.
