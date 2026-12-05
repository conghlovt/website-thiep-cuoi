# Cleanup and performance review

Đợt 05/12/2026 giữ cấu trúc fe/web, fe/admin và be. Công cụ audit đọc dependency graph từ entrypoint thật; không xóa tự động theo kết quả tìm kiếm tên file.

## Đã bỏ

- Các component/hook/style homepage cũ không được import hoặc đăng ký trong route hiện tại.
- PricingPage cũ không được router dùng; trang bảng giá hiện dùng marketing/pages/PlansPage.tsx.
- Hai adapter FE mediaService/orderService không có consumer. API backend tương ứng vẫn đang hoạt động và được giữ.
- Bốn dependency FE không có import: @hookform/resolvers, @tanstack/react-query, react-hook-form, zod; phiên bản các package còn lại giữ nguyên.
- Profile trình duyệt QA đóng và __pycache__ trong danh sách kiểm kê cụ thể. Ảnh chụp/báo cáo bên cạnh giữ nguyên.

Danh sách từng file, SHA-256 và byte nằm trong [manifest](../../specs/111-codebase-cleanup/cleanup-manifest.json). [removed-source.zip](../../specs/111-codebase-cleanup/removed-source.zip) phục hồi đúng 15 source đã bỏ, không cần reset working tree.

## Giữ có chủ đích

- public/legacy, font/ảnh, card-interior strips, cover thumbnails và public screenshots: được dùng qua HTML/config/CSS/iframe/URL động.
- templateImagePolicy.json và retiredTemplateSlugs.json: công cụ bảo toàn ảnh/catalog dùng trực tiếp trên đĩa, dù không thuộc bundle FE.
- Controller/service/repository/entity Spring: framework phát hiện component và client khác có thể dùng API, không đánh giá bằng import từ FE.
- PostgreSQL, uploads, credentials, ZIP nguồn, Spec Kit, agent skills và checkout công cụ.
- Script/ảnh điều tra và snapshot khôi phục UI chưa có đủ bằng chứng là thừa. Tên .tmp không tự biến dữ liệu thành rác.

## Tối ưu có đo đạc

Adapter Vite dùng cache LRU cho HTML đã chuẩn bị, tối đa 16 entry/16 MiB ngân sách text UTF-8 gồm version. Mọi request vẫn xác minh đường dẫn, credential guard và media thực tế; HTML/config/media thay đổi làm invalidation. Build vẫn chuẩn bị từng mẫu từ nguồn, không dùng cache để bỏ qua asset.

Tra cứu template có alias index giữ thứ tự catalog và điều kiện source; autosave chỉ tìm fallback khi cần. Không đổi UI, animation, dữ liệu, URL hay save/auth contract. Kiểm thử đối chiếu 7.080 trường hợp alias với hàm trước sửa.

## Kiểm tra lặp lại

Từ workspace root chạy `node specs/111-codebase-cleanup/audit-imports.mjs`; báo cáo nêu rõ hai JSON thuộc tooling cần giữ. Từ app root dùng `npm run build`, `npm run lint`, `npm run test:be`. Kiểm thử cache/lookup: `node specs/111-codebase-cleanup/run-optimization-checks.mjs`.

Script apply-cleanup.ps1 là migration một lần, dùng exact manifest và guard Windows; không dùng như nút xóa toàn .tmp. Không chạy git clean/reset hoặc xóa cả public/legacy để lấy dung lượng. Cache kiểm thử mới tạo sau khi chạy lại có thể tái sinh, còn manifest/bằng chứng và source backup được giữ.

Kết quả và giới hạn thực tế: [verification.vi.md](../../specs/111-codebase-cleanup/verification.vi.md).
