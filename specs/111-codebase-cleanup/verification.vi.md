# Báo cáo dọn code và tối ưu — Lovea

Ngày 05/12/2026. Trạng thái **cục bộ, chưa commit/push/xuất bản**. Giữ cấu trúc `fe/web`, `fe/admin`, `be` và các cổng hiện có.

## Kết quả dọn dẹp

| Hạng mục | Kết quả thực tế |
|---|---|
| Source FE cũ | Xóa đúng 15 tệp, 86.000 bytes; có ZIP phục hồi và SHA-256 |
| NPM | Gỡ 4 dependency trực tiếp và 2 package phụ thuộc; không đổi phiên bản package giữ lại |
| Cache cũ | Xóa 37 profile QA đóng + 57 thư mục bytecode, 40.659 tệp, **6.976.404.581 bytes (~6,98 GB / 6,50 GiB)** |
| Cache do đợt kiểm tra mới sinh | Dọn thêm 7 target, 2.351 tệp, 385.654.176 bytes sau khi kiểm tra xong; gồm 2 profile mới, fixture/bundle test và bytecode tái sinh |
| Lỗi xóa còn lại | Không có; các target trong lượt dọn cuối đều không còn tồn tại |
| Admin/BE | Admin không có module unreachable; giữ các Spring/API component. 91 tệp source backend đối chiếu hash không đổi |

Dung lượng là tổng kích thước logic của các tệp đã xóa, không phải phép đo thay đổi free space NTFS. Dung lượng cache mới sinh được báo riêng để không cộng vào mức giảm cache tồn tại trước nhiệm vụ. Ảnh chụp/báo cáo mới vẫn được giữ làm bằng chứng.

Các tệp đã bỏ thuộc homepage prototype (component/hook/style), PricingPage không còn route và hai adapter FE mediaService/orderService không có consumer. Trang giá hiện dùng PlansPage; API backend media/order vẫn giữ hoạt động. Danh sách đầy đủ: [cleanup-manifest.json](cleanup-manifest.json). [removed-source.zip](removed-source.zip) phục hồi đúng bytes của 15 source đã xóa; archive đã được kiểm tra lại hash.

Dependency bỏ: `@hookform/resolvers`, `@tanstack/react-query`, `react-hook-form`, `zod`; transitive `@standard-schema/utils`, `@tanstack/query-core`. `dependency-result.json` xác nhận retainedVersionsChanged là mảng rỗng.

## Cách xác định phần không dùng

Dùng parser AST Oxc/Rolldown đã cài để đi từ main.tsx và Vite config, gồm import/export, import động literal, TypeScript import type và CSS import. Không có lỗi parse hoặc import động không xác định ở hai FE. Kết hợp Graphify và tìm consumer trong source, công cụ, QA, HTML/JS/CSS/JSON public trước khi bỏ file.

Web trước có 17 tệp không thuộc bundle graph; **hai JSON vẫn được giữ** vì công cụ CLI đọc trực tiếp: templateImagePolicy.json và retiredTemplateSlugs.json. Sau dọn chỉ còn hai retention root đó; không còn dependency trực tiếp được parser đánh dấu không dùng. Backend dùng Spring discovery, không đánh giá component bằng import từ FE.

Source được archive trước khi xóa và kiểm tra hash lại ngay trước lệnh xóa. Dọn folder dùng PowerShell native, exact allowlist, xác minh absolute containment, reparse points cả ancestor/descendant và profile đang chạy; không dùng git clean/reset hoặc wildcard recursive deletion. Các lỗi preflight lúc hoàn thiện script đều chặn trước khi xóa; lượt thực thi cuối không còn target thất bại.

## Tối ưu code

- `fe/web/tooling/preparedTemplateCache.ts`: LRU tối đa 16 entry, ngân sách 16 MiB text UTF-8 gồm version; đây là ngân sách payload, không phải số đo heap tổng của Node.
- `legacyTemplatesPlugin.ts`: giữ path/credential guard và đọc/kiểm tra media mỗi request; cache phần HTML preparation. Chữ ký HTML/config/media thay đổi làm invalidation; file bị xóa trả 404, không trả HTML cache cũ. Build vẫn chuẩn bị 157 mẫu từ source.
- `services/templateIdentity.ts`: alias index dùng catalog-first precedence và source filter, thay cho scan/allocate lặp lại.
- `cineLoveAutosave.ts`: chỉ tìm fallback khi lookup không thành công, bỏ filter cấp phát mảng vô điều kiện.
- `.gitignore`: bổ sung các profile QA cũ chưa được ignore; giữ evidence bên cạnh để review.

Không đổi UI, dữ liệu mẫu, giá, tên khách, font/ảnh, opening animation, marquee, route/public URL, ports, OAuth/save/RSVP contract hay DB schema.

## Số đo

| Phép đo | Trước | Sau |
|---|---:|---:|
| Lookup 30.000 lượt, cùng process/catalog, đã warm | 565,93 ms | 23,39 ms (~24 lần nhanh hơn trong microbenchmark) |
| Middleware CL-122, median 20 mẫu/version, cùng process/input, đổi thứ tự chạy | 31,77 ms | 25,03 ms (~21,2% giảm) |
| HTTP local CL-122 warm, median 8 lượt | 40,41 ms | 32,99 ms |
| HTTP local CL-066 warm, median 8 lượt | 33,38 ms | 26,79 ms |
| CSS entry minified | 223.896 bytes | 222.368 bytes (giảm 1.528 bytes) |
| JS entry minified | 340.569 bytes | 340.569 bytes |
| Vite build web | 21,72 giây | 26,53 giây |

Build sau chạy song song Maven/lint và có tải I/O khác; không kết luận build nhanh hơn. Một lượt HTTP sau khi sửa chạy đồng thời build/tests cho kết quả chậm hơn (48/47 ms); được giữ ở preview-after.json. preview-after-idle.json đo lại khi tải nền đã kết thúc. Phép middleware cùng process/đảo thứ tự là căn cứ tốt hơn cho phần công việc cache giảm được; HTML trả về so sánh đúng từng byte.

Không suy diễn microbenchmark thành tốc độ toàn trang hay FPS. Chưa đo Core Web Vitals ngoài thực địa, Lighthouse trên máy thật hoặc hiệu năng thiết bị di động thật.

## Kiểm tra thực tế

| Kiểm tra | Kết quả |
|---|---|
| Build/TypeScript hai FE | Pass |
| Lint hai FE | Pass; web còn 7 cảnh báo cũ, admin không cảnh báo |
| Backend tests | 57/57 pass, 0 fail/error/skip |
| Backend package | Pass, skip test ở bước đóng gói vì đã chạy test đầy đủ |
| Cache/lookup focused checks | 13/13 pass |
| Đối chiếu alias với hàm trước sửa | 7.080 trường hợp giống nhau, gồm case/space/CL/C/code/source/unknown |
| Save/editor regression | 35/35 pass |
| Chrome tương tác/preview/focus/mobile | 58/58 pass |
| Edge tương tác/preview/focus/mobile | 58/58 pass |
| Chrome/Edge identity/public routing | 14/14 mỗi trình duyệt |
| Static/API/proxy/security compatibility | 21/21 pass; toàn bộ 157 prepared HTML đúng bytes trước sửa |
| Render trước/sau | 10 trang × 390/1440 px = 20 lượt, metric record không đổi; 0 overflow/ảnh lỗi trong viewport/uncaught exception |
| Quan sát ảnh | Đã xem home mobile, catalog desktop, pricing desktop và preview mobile sau sửa; ảnh trước/sau lưu ở browser-checks |
| Integrity workspace | Cùng 5 lỗi baseline, không phát sinh thêm và không vô hiệu hóa kiểm tra |
| Graphify | 2.570 nodes, 6.366 edges, 145 communities; export HTML hoàn tất |

Test trình duyệt dùng profile cách ly và fixture, không ghi dữ liệu tài khoản thật. Các profile mới được dọn sau khi test hoàn tất. Browser screenshots, JSON kết quả, source backup, baseline và log vẫn giữ lại. Không có kiểm tra OAuth consent/email thật hoặc publish/checkout/giao dịch thật.

## Phần giữ lại và giới hạn

Giữ public/legacy, font/ảnh, thumbnails/interior strips và public reports vì iframe/config/HTML/CSS tải qua URL động. Giữ ZIP nguồn, uploads, PostgreSQL/volume, credentials, agent tooling, Spec Kit và checkout công cụ. Script/ảnh điều tra, snapshot khôi phục UI chưa có đủ chứng cứ là thừa nên vẫn giữ; tên .tmp không đủ để quyết định xóa.

Không tuyên bố mọi tệp trong workspace đều có thể chứng minh reachable bằng static graph. Không chạy lại mọi runner lịch sử hoặc các công cụ sửa/import ảnh. Firefox/Safari/iOS/Android thật chưa được kiểm thử. Graphify vẫn có giới hạn parser ChineseLuxuryInvitation.tsx/PS/XML như trước; tệp TSX không sửa và TypeScript/build pass.

Năm lỗi integrity đã có trước: catalog FE/BE khác nhau; thiếu archive lịch sử chungdoi.com.zip; thiếu tools/investigation và hai đường dẫn con mehappy_rules.css/baselines/20261111. Bài kiểm tra ảnh lịch sử từng báo lệch checksum ảnh phục hồi đã được ghi ở feature 110; đợt này không sửa ảnh/manifest để che lỗi và không chạy lại toàn bộ bài đó. Không có lỗi này được đánh dấu pass giả.

Các link chạy hiện tại: http://localhost:5183/ và http://localhost:5184/admin. Chỉ xác minh trên máy chạy dự án; chưa kiểm tra từ LAN/thiết bị khác. Xem [hướng dẫn review/retention](../../THIEP_CUOI_ONL/docs/codebase-cleanup.md). Các phép đo và danh sách xóa có thể xem trong summary.json, cleanup-*.json, optimization-results.json và dependency-result.json.
