# Kết quả làm sạch mã nguồn và tệp thừa — 06/12/2026

**Cập nhật tiếp theo:** người dùng đã yêu cầu xử lý năm lỗi integrity. Xem [kết quả sửa catalog và chính sách tư liệu lịch sử](integrity-fix/report.vi.md). Phần dưới giữ nguyên kết quả tại thời điểm kết thúc cleanup ban đầu; các log baseline không bị thay đổi.

Đã hoàn tất đợt cleanup cục bộ theo Spec Kit, Graphify và Impeccable. Phạm vi chỉnh sửa sản phẩm gồm sáu file FE/BE; có bản vá riêng `cleanup-only.patch` để review mà không lẫn các thay đổi editor đã có trước đợt này.

## Đã xóa và dung lượng

- **18.003 tệp trong 18 thư mục cache**, tổng **4.076.243.144 byte** (4,08 GB / 3,80 GiB): 17 profile trình duyệt QA đã đóng và một thư mục Python bytecode.
- Xóa thêm hai script sinh tài liệu/tách component chỉ dùng trong lần triển khai này, tổng 9.475 byte. Tổng tệp đã xóa: **18.005**. Danh sách: `cleanup-results.json`, `cleanup-summary.json`, `temporary-tools-removed.json`.
- Fixture kiểm tra legacy cover được chuyển vào tài liệu QA. Harness chỉ tạo bản tạm trong FE khi chạy và tự xóa khi kết thúc; không đưa vào route hay danh mục của sản phẩm.
- Script PowerShell kiểm tra đường dẫn tuyệt đối trong workspace, reparse point cả cây thư mục, và profile đang được Chrome/Edge sử dụng trước khi xóa. Không có profile đang hoạt động bị xóa; không có mục bị bỏ qua trong lần dọn này.

Giữ nguyên ảnh, nhạc, thiệp gốc, dữ liệu người dùng, khóa cấu hình riêng, backup và báo cáo/ảnh kiểm tra đã bàn giao. Không xóa `node_modules` để lấy dung lượng rồi bắt người dùng cài lại.

## Kết quả audit file và dependency

| Phạm vi | Kết quả |
|---|---|
| Web sau refactor | 212 file; 209 file reachable; 0 lỗi parse; 0 import động không xác định |
| Admin | 33/33 file reachable |
| Dependency | Không phát hiện dependency thừa trong phép audit import |
| File mã nguồn sản phẩm bị xóa | 0; không có ứng viên đủ bằng chứng để xóa an toàn |

Ba file ngoài đồ thị import FE được giữ vì có consumer thực:

| File | Nơi sử dụng |
|---|---|
| `templateImagePolicy.json` | `scripts/build-clean-image-manifest.py`, `scripts/restore-original-image-manifest.py`, `tests/layout-qa/verify-clean-images.mjs` |
| `retiredTemplateSlugs.json` | `THIEP_CUOI_ONL/scripts/build-full-catalog.mjs`, `scripts/verify-workspace.py` |
| `tooling/editorManifestPlugin.d.ts` | Khai báo TypeScript cho plugin JavaScript được Vite import |

Backend sử dụng Spring discovery, entity và migration; các file này không bị coi là thừa chỉ vì thiếu import Java trực tiếp. Audit không chứng minh rằng mọi export hoặc tài nguyên động trong toàn repository đều được dùng.

## Mã nguồn đã chỉnh

| File | Thay đổi và tác dụng |
|---|---|
| `CineLoveEditorPage.tsx` | Tách dải ảnh khỏi workspace lớn; bỏ state hover ở cha và ba lần lọc danh sách ảnh trong markup |
| `EditorPhotoTray.tsx` | Component riêng giữ nguyên markup, nhãn và kích thước; state hover cục bộ. Dùng resolver ảnh riêng tư đang có, sửa thumbnail 404 sau thay ảnh |
| `ChineseLuxuryInvitation.tsx` | Một trạng thái closed/opening/open thay hai boolean; bỏ effect đồng bộ dư; timer một giây được hủy khi unmount hoặc bỏ qua bìa. Giữ hành vi skipCover đã mở thì không đóng lại |
| `WeddingEventRules.java` | Gom quy tắc sự kiện, giờ/múi giờ/DST, sự kiện ẩn và ID vào invitation domain; biên dịch regex giờ một lần |
| `InvitationVersions.java` | Dùng chung validator; lập tập ID sự kiện ẩn một lần. Kiểm tra node liên kết từ O(N×E) thành O(N+E) với N node, E sự kiện |
| `RsvpService.java` | Chia orchestration thành policy/deadline/guest resolution; dùng chung quy tắc sự kiện công khai và regex token đã biên dịch. Giữ thứ tự kiểm tra, thông báo và API |

Không thay đổi dependency, DTO, schema, migration, nội dung hoặc animation gốc của 157 mẫu. Đây là cải thiện ở các điểm có bằng chứng, chưa phải tuyên bố toàn repository đã được refactor toàn diện hay đo nhanh hơn trên thiết bị thật.

## Kiểm tra thực tế

| Kiểm tra | Kết quả / bằng chứng |
|---|---|
| Web lint | Sạch; cảnh báo set-state-in-effect trước đây ở legacy cover đã hết — `frontend-lint.log` |
| Admin lint | Sạch — `admin-lint.log` |
| Web build TypeScript + Vite | Thành công, 34,07 giây trong lần chạy cùng admin — `frontend-build.log` |
| Admin build | Thành công, 7,18 giây — `admin-build.log` |
| Maven package với LOVEA_DB_QA=true | **109/109**, không failure/error/skip, có kiểm thử PostgreSQL — `backend-final.log` |
| Invariant tài liệu editor | **54/54** — `document-invariants.log` |
| Chrome cleanup flow | **11/11** — `browser-after.json` |
| Edge cleanup flow | **11/11** — `browser-after-edge.json` |
| Luồng thư viện ảnh thật | **15/15**, Chrome — `regressions/media-flow.json` |
| Luồng sự kiện công khai/RSVP thật | **13/13**, Edge, API mới — `regressions/event-public-policy.json` |
| Thiệp/manifest/catalog | **316/316 hash giữ nguyên** — `protected-after.json` |
| Database public trước/sau restart | Giữ nguyên 4 users, 157 templates, 85 invitations, 0 guests, 1 response |
| Git whitespace | Exit 0 — `diff-check.json` |
| Link local | Trang chủ, editor, admin và API trả HTTP 200 — `local-links.json` |

Đã xem ảnh render desktop 1440×960 và mobile 390×844 trong `before/`, `after/` và `after-edge/`. Bố cục dải ảnh giữ nguyên, không tràn ngang; hover giữ iframe, chỉ đánh dấu slot tương ứng. Ảnh riêng tư được tải từ thư viện/API thật; tài liệu vẫn lưu URL media chuẩn, không lưu token truy cập vào document.

Baseline tái hiện thumbnail không decode và timer còn tồn tại sau unmount. Sau sửa, thumbnail decode được, timer pending về 0 và thời lượng mở vẫn xấp xỉ một giây. So sánh hook identity sau khi resize của dải ảnh ổn định chứng minh hover không cập nhật workspace cha. Phép đo đầu tiên bị lẫn cập nhật ResizeObserver sau mở dải ảnh, được giữ ở `browser-after-first.json`; harness đã chờ layout ổn định và bỏ thao tác scroll khỏi khoảng đo. Không dùng số liệu này để suy ra FPS hoặc phần trăm tăng tốc toàn trang.

## Giới hạn còn lại

- `verify-workspace.py` vẫn có **đúng năm lỗi đã tồn tại trước cleanup**: catalog FE/BE khác nhau và bốn đường dẫn archive/investigation thiếu. `integrity-before.log` và `integrity-after.log` giống nhau; không khôi phục tài liệu người dùng đã xóa hoặc sửa baseline để báo xanh.
- Vite vẫn cảnh báo chunk lớn và callback build xử lý thư mục output/tài nguyên lâu. Chưa thay đổi chiến lược đóng gói trong đợt cleanup này.
- Chưa kiểm tra Safari/iOS/Android thật hoặc đo Performance trên điện thoại; responsive nêu trên là viewport giả lập trên desktop.
- Fixture legacy kiểm tra trạng thái/timer; giữ nguyên bố cục legacy hiện có. Nút bìa legacy được cuộn vào vùng nhìn để chụp, không coi đây là xác nhận bố cục bìa legacy luôn nằm ngay viewport đầu.
- Các khoảng trống liên kết tên/ngày từng mẫu đã báo ở đợt Editor V2 trước không được tính là đã xử lý bởi cleanup.
- Graphify đã cập nhật đúng phạm vi THIEP_CUOI_ONL: **3.145 node, 8.492 edge, 157 community**, xuất HTML. Parser Graphify báo trích xuất một phần `ChineseLuxuryInvitation.tsx` ở vùng dòng 63; TypeScript, audit parser và build vẫn qua. Không coi graph là bằng chứng duy nhất.

## Trạng thái bàn giao

**Cục bộ**, chưa commit/push GitHub hoặc xuất bản. FE ở http://localhost:5183, admin ở http://localhost:5184, BE ở http://localhost:8093; đã restart BE bằng mã mới và giữ khóa JWT local. Link localhost chỉ dùng trên máy chạy dự án; chưa xác minh truy cập từ thiết bị khác.
