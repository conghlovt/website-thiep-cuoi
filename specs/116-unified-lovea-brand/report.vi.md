# Thống nhất thương hiệu Lovea — 06/12/2026

Lovea là thương hiệu hiện hành của website, trình chỉnh sửa và quản trị. Các nguồn mẫu được gộp về `LOVEA`, giữ đủ 157 mẫu và các mã định danh đã được dùng trong thiệp cũ.

**Đã hoàn tất triển khai và kiểm tra cục bộ.** Build/lint web và admin đạt; backend đạt 117 kiểm thử; đủ 157 mẫu qua ma trận 942 trạng thái. Chưa commit/push hoặc xuất bản đợt rebrand này.

**Rà soát hiển thị bổ sung theo yêu cầu tiếp theo:** phát hiện và sửa favicon dự phòng Vite cùng token CineLove trong địa điểm mẫu của C54, C69, C74, C104, C105, C107, C108, C159. Đã kiểm tra lại 81 trạng thái public/account/editor, 314 lượt bìa/nội dung của 157 mẫu và ranh giới text do khách nhập. Xem [báo cáo hiển thị mới nhất](visible-brand-audit/report.vi.md). Ma trận 942 trạng thái bên dưới là bằng chứng của lượt trước, không phải một lần chạy lại sau bản sửa mặc định này.

## Thay đổi

- Public giữ logo, màu kem–đỏ rượu vang và typography Lovea hiện có. Legal/contact không suy ra một email/domain Lovea chưa được sở hữu.
- Quản trị đổi tiêu đề, logo/favicons, seed và watermark về Lovea. Storage mới `lovea_admin_store_v1`/theme đọc fallback khóa cũ và giữ bản sao cũ. Chỉ các giá trị cấu hình mẫu cũ đã biết được chuyển; cấu hình riêng, tài khoản, giao dịch và audit history được giữ.
- 50 file editor/preview/reference đổi namespace và import sang Lovea; thêm adapter engine/source/storage/metadata DOM. Bảy công cụ/QA entrypoint hiện hành đổi tên theo Lovea, có kiểm tra cú pháp; không chạy công cụ import/khôi phục để tránh viết lại nguồn.
- FE/BE catalog cùng157 identity, source `LOVEA`, demo/detail URL `/templates/lovea/...`. Đường dẫn cũ vẫn hoạt động. Namespace mới được map vào tài nguyên thật qua guard containment/realpath và output production; không tạo host ảnh mới.
- Detail URL canonical trả preview thiệp đã xử lý. Bookmark detail cũ chuyển đến preview Lovea bằng HTTP 302; output static có redirect giữ query/hash và chờ thao tác mở thiệp. Bản HTML nguồn lưu trữ được giữ nguyên.
- Title, OG/Twitter, favicon và canonical của preview dùng Lovea. Ảnh chia sẻ lấy từ ảnh bìa hiện có; không tạo host hay địa chỉ liên hệ giả. Bộ xử lý metadata chỉ sửa head, giữ byte body/script/CSS và thông tin cưới.
- BE ghi nhận source Lovea, tiếp nhận source/engine cũ tại biên tương thích. V17 chỉ đổi source/default; Flyway V1–16 và stored document/snapshot/revision không bị viết lại.
- PRODUCT/DESIGN, surface target paths và constitution ghi nhận Lovea là thương hiệu thống nhất.

## Dữ liệu và tương thích

| Kiểm tra bảo toàn | Kết quả |
|---|---|
|157 HTML gốc +157 manifest +16 migration cũ |330/330 SHA-256 giữ nguyên |
| Catalog |157 ID giữ nguyên thứ tự; chỉ source/demoUrl/detailUrl thay đổi; FE/BE giống byte |
| Database public |9 bảng được đối chiếu hash; các cột ngoài template.source giữ nguyên |
| Dữ liệu public tại migration |4 users,1 OAuth identity,85 invitations,7 revisions,2 orders,157 templates; các bảng còn lại giữ nguyên |
| Source sau V17 |157 dòng `LOVEA` |
| Backup |Code `.tmp-publish/code-before116.zip`; DB `.tmp-publish/db-before-lovea-v17-20261206.dump`, ACL giới hạn user/SYSTEM; không đưa vào Git |

Không đổi mã CL, template/node ID, tên/ngày cưới, tài khoản, ảnh/font hoặc cấu trúc của các bản ghi đã lưu. JSON public snapshot và revision cũ vẫn đọc được. Khi người dùng chủ động lưu bản mới, editor ghi `LOVEA_CANVAS_V1`.

Tên cũ còn tại lớp tương thích có mục đích: engine/source alias, khóa storage phục hồi, selector gỡ toolbar/credit nguồn, đường dẫn/host tài nguyên và provenance. ZIP gốc, migration đã áp dụng, chứng cứ QA và bản ghi lịch sử giữ nguyên. Inventory kỹ thuật: `legacy-reference-inventory.json`; danh sách rename: `source-renames.json`, `tool-renames.json`.

## Kiểm tra đã thực thi

| Kiểm tra | Kết quả / bằng chứng |
|---|---|
| Backend đầy đủ với PostgreSQL QA |117/117, không failure/error/skip — `backend-final.log` |
| Build/lint |Web build 24,59 giây, admin build 4,92 giây; cả hai lint sạch — `web-build-final.log`, `admin-build-final.log`, các log lint cuối |
| Unit brand/editor/admin/catalog/metadata |58/58, trong đó metadata 14/14 — `brand-unit-final.log` |
| Alias namespace |Node 12/12 và Python 7/7; integrity cũ 18/18 — log scoped và `template-alias-checks.json` |
| Public/admin/mobile + actual old document |30/30 trên Edge — `browser-checks/brand-surfaces.json` |
| Khôi phục revision engine cũ qua API thật |7/7, giữ public snapshot, ownership và revision bytes — `browser-checks/legacy-history-api.json` |
| Tất cả mẫu |157 ×6 =942/942 trạng thái duy nhất — `browser-checks/catalog-six-states.json` |
| Raw browser coverage |Chrome106 mẫu/636 trạng thái, Edge52/312; C65 trùng một lần và cả hai lượt đạt. Tổng thực thi948, báo cáo hợp nhất tính942 identity/state duy nhất |
| Runtime/style/motion/image |0 exception,0 protected-style diff,0 motion diff,0 visible-image error được ghi nhận |
| Review trực quan |Đã mở và xem20 contact sheets — `browser-checks/visual-review/review.json` |
| Metadata HTTP tất cả mẫu |157/157 dùng Lovea, favicon thật và URL canonical — `head-http-checks.json` |
| Output production |157/157 cặp preview + detail mới/cũ đạt; body hai namespace giống byte — `final-verification.json` |
| Smoke cuối sau sửa head và routing |10/10 trên Edge: bookmark cũ, query/hash, Space mở thiệp, opacity modal/iframe/body bằng 1, font tải xong, logo và menu admin mobile — `browser-checks/final-smoke.json` |
| Import graph |Web 215 file/212 reachable, admin 34/34; 0 parse error/unknown dynamic import/dependency thừa; 3 tệp tooling/policy ngoài graph vẫn có consumer |
| Impeccable detect |0 phát hiện ở các file nhận diện UI đã thay đổi: AdminShell, admin index, LegalPage, publicCatalogCopy — `impeccable-detect.json`; không coi đây là audit toàn bộ thiết kế |
| Workspace |0 failures hiện hành;4 cảnh báo chứng cứ lịch sử đã báo ở đợt trước giữ nguyên |
| Graphify |Đã extract đúng `./THIEP_CUOI_ONL --code-only --out .` và export HTML: 3.232 node, 8.841 edge, 159 community — `graphify-extract-final.log`, `graphify-export.log` |

Sáu trạng thái là source render, editor chưa sửa, sửa thông tin, thay ảnh thật qua thư viện riêng, xem trước và phát hành qua API thật. Có viewport desktop/mobile, ảnh được tải bằng API hiện hành và tương tác mở thiệp bằng thao tác người xem. Ma trận 942 trạng thái chạy trước bản sửa chỉ tác động head và routing cuối; bản cuối được kiểm tra thêm bằng 14 unit metadata, 157 HTTP head, 157 output production và 10 smoke, thay vì tuyên bố chạy lại toàn bộ ma trận.

Đối soát cuối giữ nguyên 330 tệp được bảo vệ, các trường catalog ngoài source/demoUrl/detailUrl và 157 ID. Link trang chủ, kho mẫu và admin HTTP 200; bookmark cũ HTTP 302 đến đúng preview Lovea. Chi tiết tại `final-verification.json`. Rà soát React giữ lazy initialization của storage, import tĩnh đúng phạm vi và các handler/hook hiện có; không thêm thư viện hay vòng render mới để phục vụ rebrand.

## Giới hạn

- 44 mẫu còn semantic fields chưa xác minh như baseline 114, không phát sinh thay đổi coverage từ rebrand. Đợt này không tính các liên kết thiếu đó là đã hoàn thiện.
- Một số ảnh Preview trong ma trận được chụp khi modal đang vào. Smoke cuối đã đợi transition và xác nhận opacity thực bằng 1; không dùng ảnh trong transition để kết luận lỗi mờ.
- C41 giữ native blur/envelope như baseline; không thay thiết kế/animation ngoài phạm vi branding.
- Chưa kiểm thử Safari/iOS/Android thật hoặc đo hiệu năng thực địa. Các số liệu trên là browser desktop với viewport mô phỏng và API/DB thật cục bộ.
- Domain/email/OAuth console bên ngoài không được tự đăng ký hoặc gán giá trị Lovea tưởng tượng. Admin có thể đặt public origin qua cấu hình thực tế.
- Build vẫn có cảnh báo chunk lớn và callback xử lý output lâu đã ghi nhận trước đây.
- Graphify còn giới hạn parser ở `ChineseLuxuryInvitation.tsx` được ghi nhận trong lần extract đầy đủ; TypeScript và production build thực tế đều đạt. Không dùng graph làm bằng chứng duy nhất khi kiểm tra mã nguồn.

## Trạng thái

Đã triển khai **cục bộ**, chưa commit/push hoặc xuất bản đợt rebrand này. Main FE 5183/admin 5184/API 8093 và QA FE 5185/API 8095; local API đã chạy V17 bằng khóa JWT local giữ nguyên.

- Website: http://localhost:5183/
- Kho mẫu: http://localhost:5183/mau-thiep
- Quản trị: http://localhost:5184/admin/settings/general

Các link trên đã kiểm tra HTTP và chỉ dùng trên máy chạy dự án; chưa xác minh truy cập từ thiết bị khác. Ảnh desktop/mobile mới nằm trong `browser-checks/after-edge/final-*.png`.
