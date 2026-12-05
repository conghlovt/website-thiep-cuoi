# Báo cáo tái cấu trúc FE / BE

Ngày: 05/12/2026. Trạng thái: **cục bộ**, giữ nhánh `feat/completed-covers-watermark-lovea-20261203`; chưa commit/push/xuất bản trong đợt này.

## Kết quả

- Khách hàng: `THIEP_CUOI_ONL/fe/web`; quản trị: `fe/admin`; API: `be`.
- Không còn ba cây source cũ; không tạo junction hay bản sao tương thích.
- Giữ feature/domain hiện có, lockfile và dữ liệu runtime. **11.290 tệp thuộc source/public/uploads/lockfile không đổi hash**; toàn bộ 11.337 tệp cũ trong snapshot vẫn có sau chuyển.
- Trong ba ứng dụng, chỉ đổi nội dung 5 tệp có chủ đích: web README/PRODUCT/DESIGN/vite.config và BE OAUTH_SETUP; thêm plugin tách và README admin. Các chỉnh sửa khác thuộc launcher, công cụ, docs và ngữ cảnh workspace.
- Vite config giảm từ 305 xuống 38 dòng; adapter legacy riêng ở `fe/web/tooling/legacyTemplatesPlugin.ts`, nhận project root tường minh. Giữ nguyên guard, static serving và HTML preparation. Dùng tên tooling để bộ lint và Graphify không bỏ qua module như một thư mục build output.
- Thêm npm commands từ app root, start-admin.bat, workspace VS Code, cấu hình search/watcher loại dependencies/output. Mỗi FE giữ cài đặt riêng, không hoist hay đổi dependency.
- Cập nhật 203 tệp trong đợt sửa đường dẫn cơ học; danh sách/hash ở tooling-edits.json. Các chỉnh sửa tích hợp sau đó được mô tả trong báo cáo này và docs/fe-be-restructure.md. Không chạy công cụ nhập/sửa ảnh/catalog.
- Manifest lịch sử giữ nguyên nội dung. Adapter Python/Node dịch đường dẫn khi đọc, dùng chung workspace-paths.json.

## Kiểm tra thực tế

| Kiểm tra | Kết quả |
|---|---|
| `npm run build` tại app root | Web TypeScript + production bundle pass; admin TypeScript + production bundle pass |
| `npm run lint` tại app root | Hai FE pass; web còn 7 cảnh báo có sẵn, admin không cảnh báo |
| `npm run test:be` | 57/57 test, 0 fail/error/skip |
| Backend package | `mvnw.cmd -B -DskipTests package` pass, sau khi đã chạy đủ test |
| Save/editor regression | 35/35 pass, fixture; không ghi dữ liệu tài khoản thật |
| Preview/modal/keyboard/mobile regression | Chrome 58/58, Edge 58/58 |
| Template/public identity regression | Chrome 14/14, Edge 14/14 |
| Static/proxy/compatibility | 21/21: 157 production HTML giữ đúng bytes; dev HTML trùng production; thumbnail; 403 credentials/traversal; 400 malformed path; 410 trang setup đã gỡ; 404 mẫu thiếu; API/proxy; auth guard |
| Render smoke | 5 trang × 390/1440 px = 10 lượt: home, catalog, login, admin overview/templates; 0 tràn ngang, 0 ảnh lỗi trong viewport, 0 uncaught exception |
| Quan sát ảnh render | Đã xem home mobile, catalog desktop, admin overview desktop và admin templates mobile; ảnh còn lại lưu ở browser-checks/evidence |
| File preservation | 11.337 tệp cũ, 0 thiếu; 11.290 source/public/uploads/lockfiles không đổi; inventory sau cùng 11.339 tệp, gồm 2 tệp mới trong các root ứng dụng |
| PostgreSQL/Compose | Vẫn `thiep_cuoi_onl_pgdata → /var/lib/postgresql/data`, host 15433; không thay Compose hay reset DB |
| Ignore | Dependencies hai FE, target, uploads và legacy runtime vẫn bị ignore đúng tại vị trí mới |
| Python tools | Các adapter/công cụ ảnh liên quan và integrity script compile thành công |
| Graphify | 2.590 nodes, 6.414 edges, 132 communities; export HTML hoàn tất |

Các runner browser được sao chép sang feature 110 và dùng profile/port riêng để giữ bằng chứng 109; test dùng tài khoản/trang giả lập trong profile cách ly. Web/admin/API đã khởi động lại từ đường dẫn mới, cổng 5183/5184/8093.

## Số đo hiệu suất và phạm vi

Vite web trước: 69,6 giây; sau lần đầu: 29,91 giây; build web cuối sau khi chốt module tooling: 33,73 giây. Admin sau: 0,613 giây. Lần đo trước chạy đồng thời với hash 3,27 GB tài nguyên; cache và tải I/O khác nhau, **không dùng chênh lệch này để kết luận refactor làm build nhanh hơn**. Không đổi thuật toán render, animation hay lazy loading và không đo FPS mới. Cải thiện có căn cứ là giảm phạm vi tìm kiếm/theo dõi file khi phát triển và tách concern trong cấu hình; production HTML giữ nguyên từng byte.

## Lỗi cũ và giới hạn

Integrity trước/sau/final giống nhau, vẫn exit lỗi đúng, không bị vô hiệu hóa:
1. Catalog FE/BE khác nhau.
2. Thiếu reference-assets/archives/chungdoi.com.zip trong bản ghi cleanup lịch sử.
3. Thiếu tools/investigation.
4. Thiếu tools/investigation/reference/mehappy_rules.css.
5. Thiếu tools/investigation/baselines/20261111.

`verify-clean-images.mjs` đã qua 2.629 kiểm tra URL, sau đó dừng ở checksum ảnh phục hồi cũ `templates/assets/428a253a-0bb7-412b-8861-ec12c5f06582/e5164f40-b0a1-4939-a0a1-c7d4c59d22e4.jpeg`. Historical manifest mong `932093…`; tệp thực tế trước và sau migration cùng `99b2c1…`. Bằng chứng ở historical-image-mismatch.json xác nhận đây là lệch dữ liệu có sẵn; không thay ảnh hoặc cập nhật checksum lịch sử để làm test xanh. Phần sau điểm dừng của bộ test ảnh này chưa chạy hết.

Graphify cảnh báo parser tại ChineseLuxuryInvitation.tsx và một số PS/XML không có symbol; file TSX không đổi hash và TypeScript/build pass. Bản đồ hỗ trợ tìm đường dẫn, không thay thế đọc source.

Chưa kiểm tra Firefox/Safari/iOS/Android thật, đăng nhập OAuth qua consent thật, email thật, deploy production, toàn bộ script QA lịch sử hay chạy lại các công cụ sửa/import tài nguyên. Không có đo DevTools runtime mới vì không đổi animation/rendering trong phạm vi này.

## Cách mở và review

- Web: http://localhost:5183/
- Admin: http://localhost:5184/admin
- API docs: http://localhost:8093/swagger-ui.html

Các link localhost dùng trên máy chạy dự án; chưa kiểm tra truy cập từ thiết bị khác/LAN. Mở THIEP_CUOI_ONL/lovea.code-workspace hoặc README để chạy từng ứng dụng. Xem THIEP_CUOI_ONL/docs/fe-be-restructure.md cho mapping, thứ tự review và rollback. Không dùng reset/clean hoặc stage toàn workspace vì còn thay đổi từ các tính năng trước.
