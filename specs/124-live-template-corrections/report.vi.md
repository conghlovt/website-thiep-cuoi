# Bàn giao local — Lovea service plans & live preview

Ngày 08/12/2026. Đã triển khai trong workspace hiện có; giữ các thay đổi có sẵn của người dùng. Chưa triển khai production.

## Chức năng

- Bỏ phân loại gói khỏi template: kiểu dữ liệu, catalog JSON, bộ lọc, URL filter cũ, API tìm kiếm/chi tiết, entity, admin form/list và trình sinh catalog. URL cũ có `tier` không còn lọc mẫu. Free/Basic/VIP vẫn quản lý tính năng/quota qua backend hiện có; không đổi giá hoặc giao dịch.
- Card mặc định dùng ảnh bìa riêng, không mount nội dung. Click/tap mới lazy-load tài liệu gốc và chuyển thao tác mở tới CTA/animation gốc. Chín trạng thái được quản lý bởi coordinator chung. Auto-scroll dùng delta-time RAF sau tín hiệu hoàn tất mở bìa, không dùng một thời lượng mở chung.
- Hover tiếp tục card đã mở; rời card tạm dừng tại vị trí hiện tại. Có pause/reset, cuộn thủ công cho reduced motion, chặn tap nhầm sau swipe. Chỉ một live card được mount; đổi mẫu, mở quick preview hoặc điều hướng giải phóng card cũ. Observer/listener/RAF/media được dọn khi unmount. CSS/WAAPI chuyển động được pause cùng preview.
- Quick preview dùng cùng tài liệu thật, mở bìa gốc; giữ demo form guard. Chi tiết có thống kê mẫu, thông tin nhạc/chuyển động/vị trí ảnh đã xác minh lấy từ tài liệu nguồn, và nút lưu mẫu theo tài khoản. Bookmark được lưu ở backend, idempotent, theo chủ sở hữu và độc lập với gói; khách xem preview không cần đăng nhập.
- Chặn route editor trước khi mount cho khách; xác minh phiên và quota backend trước khi tạo nháp cục bộ. Ghi nhớ đúng template qua luồng email/Google hiện có. Không tạo nháp trước xác thực; tái sử dụng nháp nguyên trạng theo logic hiện có.
- Mobile editor có thanh công cụ cuộn ngang, nút nổi, bottom sheet cao tối đa76dvh, safe-area, dialog focus/Escape và các lối vào sửa chữ/ảnh/hồ sơ/lịch/bìa/nhạc/khách/đổi mẫu/cài đặt. Đối chiếu ảnh CineLove trong `ảnh/`. Desktop giữ bố cục hai panel, canvas và nhận diện Lovea; tablet giữ panel thích ứng hiện có.
- Thay ảnh nhanh chỉ nhận role ảnh cưới hoặc node bìa đã được kiểm chứng. CL42/CL44 có ánh xạ từ ảnh nguồn đã xem trực tiếp; các mẫu có cover profile dùng photoNodes đã có. Không đoán role dựa trên kích thước/vị trí. Ảnh chưa có metadata vẫn có thể chỉnh riêng; không tự đưa vào thay nhanh. Thay ảnh cặp đôi trong phong bì giữ nguyên layer và hoạt ảnh; undo trả về nguồn ảnh cũ.

## Dọn mã

Đã xóa7 file không còn được tham chiếu: `CardStripPreview.tsx`, `CardInteriorRunner.tsx`, `cardPreviewAssets.ts`, `interior-strips.json`, `TemplateInteriorPoster.tsx`, `template-interior-poster.css`, `utils/templateInterior.ts`. Đã bỏ CSS nhãn gói, import/state/filter cũ và logic sinh phân loại gói/hover strips.

Không tìm thấy component video-preview độc lập cần xóa. Các nút “Video demo” của phạm vi này đã chuyển thành “Xem thiệp”, tiếp tục dùng live feed hiện có. Không xóa video/ảnh/font/animation hoặc template được tham chiếu động. Không có dependency chỉ phục vụ code vừa bỏ; không gỡ dependency đang dùng nơi khác.

Danh sách đầy đủ các file đã sửa/thêm/xóa nằm tại [changed-files.json](changed-files.json). Danh sách xóa riêng: [deleted-files.json](deleted-files.json).

## Kiểm chứng

| Kiểm tra | Kết quả và bằng chứng |
|---|---|
| Backend + PostgreSQL thật, schema QA riêng |249 bài,0 lỗi,0 bỏ qua; `backend-db-final.log` |
| Browser toàn bộ thư viện |157/157 mở thành công; cover đã hoàn tất trước cuộn, font tải xong, node nguồn hiện diện, chỉ1 iframe; `all-templates-results.json` |
| Tương tác desktop/mobile/reduced motion |11 kiểm tra qua; không reset khi pause, resume đúng vị trí, hidden tab, swipe/tap, đổi card và quick preview; `interaction-results.json` |
| Lỗi tải/detail/marquee |6 kiểm tra qua: lỗi503 có retry, mở lại, đọc metadata thật, mở cover detail, bookmark khách yêu cầu login, hai hàng marquee còn animation; `error-detail-results.json` |
| Editor1440/768/390 |Không tràn ngang; mobile sheets đúng chiều rộng và neo đáy; sửa chữ/ảnh/hồ sơ/cài đặt; `editor-browser-results.json` và ảnh chụp cùng thư mục |
| Thay ảnh bìa phong bì |Ảnh đổi, geometry giữ nguyên, undo phục hồi; `photo-role-evidence.json` |
| Frontend unit tests |3/3 qua: thứ tự state/lease, role ảnh, catalog preservation |
| Web/admin lint + typecheck + production build |Qua; web lint còn12 cảnh báo ở các phần có sẵn (billing/account/guests/editor callback); các component mới không tạo cảnh báo lint. Build web còn cảnh báo kích thước chunk hiện có |
| Impeccable detector — component mới |Không có finding; `impeccable-detect.json` |
| Workspace integrity |Không có failure; còn4 cảnh báo tài liệu lưu trữ lịch sử đã thiếu từ trước; `workspace-integrity.log` |
| Graphify |Cập nhật đúng `THIEP_CUOI_ONL`,4504 nodes/13474 edges, nhận diện7 file đã xóa; xuất lại HTML; `graphify-refresh.log` |

Browser editor dùng fixture auth/package riêng và chặn toàn bộ API ghi để không tạo tài khoản/nháp thử trong dữ liệu local. Các kiểm thử backend/PostgreSQL kiểm tra bảo mật/quota/thanh toán thật trong schema QA độc lập. Browser catalog/preview dùng tài liệu thật và HTTP catalog local.157/157 là kiểm tra tự động mở/render, không phải so ảnh pixel từng layer của157 mẫu.

## API local và migration

Đã xác minh tiến trình Java thuộc workspace, khởi động lại API local tại8093 và áp dụng V25/V26 vào PostgreSQL local127.0.0.1:15433. Startup đã nạp157 editor manifests. Không chạy migration production.

- V25 chỉ bỏ `wedding_templates.tier` và metadata tier trong admin_config hiện hành. Không sửa migration cũ, entitlement, đơn hàng, giao dịch hoặc tài liệu thiệp. Snapshot phiên bản template lịch sử giữ nguyên; reader bỏ trường tier cũ khi trả public/admin.
- V26 thêm bảng bookmark với khóa(user_id,template_id). API `/api/v1/account/saved-templates` yêu cầu đăng nhập; lưu chỉ chấp nhận mẫu đã xuất bản, bỏ lưu chỉ tác động bookmark của chính tài khoản.
- HTTP thực tế xác nhận157 mẫu, không còn tier ở public/admin catalog, khách nhận401 ở bookmark, giáFree0/Basic149000/VIP259000; `http-results.json`.

## Giới hạn còn lại

- Hệ thống hiện chỉ có Google OAuth và email. Không tự thêm Facebook khi backend/provider hiện tại không hỗ trợ.
- Chưa kiểm tra OAuth với tài khoản Google thật, ngân hàng thật, hoặc xuất bản một thiệp khách hàng thật trong phiên này. Backend regression bao gồm quyền Free/Basic/VIP và tính toàn vẹn lưu/xuất bản.
- Không chạy heap profiling dài hạn hoặc kiểm tra thiết bị vật lý cấu hình thấp. Kiểm tra lifecycle thực tế và teardown đã qua; các kịch bản stress dài hạn vẫn cần khi phát hành.
- Ảnh thiếu role xác minh bị loại khỏi thay nhanh có chủ ý, không bị xóa khỏi mẫu hay chức năng chỉnh từng ảnh. Không khẳng định mọi ảnh trong mọi album đã được gán role.
- Chưa production deploy. Khi phát hành, cần backup và quy trình migration/rollback theo chính sách dự án. V25 đã bỏ cột phân loại nên rollback ứng dụng cũ cần khôi phục cấu trúc tương thích bằng migration mới, không sửa Flyway history.
