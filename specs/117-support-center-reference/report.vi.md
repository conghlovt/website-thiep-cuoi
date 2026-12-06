# Kiểm tra và bàn giao — Trung tâm hỗ trợ Lovea

Ngày06/12/2026. Bản triển khai đang chạy **cục bộ**, chưa commit/push/deploy trong đợt này. Các thay đổi sẵn có từ đợt đổi thương hiệu được giữ nguyên.

- Trang: http://localhost:5183/ho-tro
- Ảnh desktop/tablet/mobile và bốn bước: http://localhost:5183/screenshots/support117/index.html
- Báo cáo dễ mở trong trình duyệt: http://localhost:5183/screenshots/support117/report.html

Các link localhost chỉ dùng trên máy chạy dự án. Chưa xác nhận truy cập từ máy/điện thoại khác qua mạng LAN hoặc Internet. Không thay cổng hay cấu hình mạng để bàn giao đợt này.

## Kết quả triển khai

Đủ chín vùng theo thứ tự tham chiếu: header overlay, hero nhung Burgundy/Champagne, năm chủ đề, quy trình bốn bước, năm bài, FAQ, banner chính sách, CTA Ivory có hoa/lụa và footer Burgundy. Chữ/điều khiển là HTML thật; không dùng ảnh toàn trang để dựng giao diện.

Tìm kiếm tiếng Việt có/không dấu và không phân biệt hoa thường; kết hợp từ khóa/chủ đề, chips, số kết quả, xóa, focus/scroll đến kết quả và lịch sử q/topic trên URL. Bài viết tải module bất đồng bộ thật với skeleton/error/retry/empty. Bốn bước chuyển thủ công; tabs hỗ trợ ArrowLeft/Right/Home/End. Năm FAQ mở độc lập bằng chuột, chạm, Enter/Space. CTA và bài viết dùng route thật; tài khoản vẫn dùng luồng xác thực hiện hành.

Nội dung năm hướng dẫn đã đối chiếu sản phẩm: không hứa nhập Excel/xếp bàn tự động, biết chính xác từng người mở thiệp, giữ nguyên mọi bố cục khi đổi mẫu hoặc bản nháp tự cập nhật bản công khai. Bài viết giữ IDs/slug và có deep-link, title/description riêng. FAQ/metadata/schema dùng đúng nội dung đang hiển thị.

## Component và file

Component mới trong `THIEP_CUOI_ONL/fe/web/src/features/marketing/support/`: SupportHero, SupportTopics, SupportProcess, SupportArticles, SupportFaq. Logic tách riêng tại supportCopy.ts, supportSearch.ts, supportProcessData.ts, loadSupportArticles.ts và useSupportMotion.ts. Các thẻ bài dùng tiêu đề/tóm tắt gọn; bài hướng dẫn đầy đủ, IDs và dữ liệu tìm kiếm được giữ nguyên. Riêng901–1100px có nhịp laptop gọn và header48px; không thu nhỏ bố cục mobile.

File sửa của đợt117:

- `src/features/marketing/pages/SupportPage.tsx`: bố cục, metadata/schema, q/topic, module load và kết nối thành phần.
- `src/styles/lovea-support-reference.css`: style chỉ trang hỗ trợ, responsive/motion và refinement shell theo :has(.lovea-support-page).
- `src/services/catalogData.ts`: chỉ nội dung năm GUIDE_ARTICLES; không sửa danh mục mẫu/giá/FAQ dùng ở trang khác trong đợt này.
- `src/pages/GuidePage.tsx`: mở đúng article trên URL/reload/back-forward, metadata và đường về hỗ trợ.
- `support/DESIGN.md` và `.impeccable/surfaces/src-features-marketing-pages-supportpage-tsx.md`: biến thể thiết kế cục bộ; giữ DESIGN.md hệ thống.
- Sáu ảnh WebP chụp sản phẩm cùng provenance trong `public/media/lovea/support/`; bộ ảnh bàn giao công khai không chứa dữ liệu xác thực trong `public/screenshots/support117/`.

Không sửa backend/API/DB, luồng auth, nội dung và animation gốc của thiệp cho tính năng hỗ trợ này. Những diff backend/rebrand có sẵn thuộc đợt116.

## Tài nguyên và animation

Chi tiết kích thước/byte/nguồn: asset-inventory.md. Sáu ảnh mới là process-catalog, process-editor, process-preview, process-share, invitation-mobile và article-rsvp; PNG gốc ở product-sources/. Ảnh quy trình là sản phẩm thật, bước4 chỉ minh họa kiểm tra trước xuất bản. Tái sử dụng velvet-backdrop, stationery-scene, hero-silk, editor-decor, ivory-stationery, ảnh CL122 và hai ảnh audience hiện có. Không thêm thư viện hoặc ảnh stock từ xa.

Parallax chỉ nền/ảnh hero với biên độ6px/4px; text/search cố định. Reveal một lần650ms từ trạng thái nhìn thấy, chuyển bước350ms, FAQ240ms, card hover−3px/ảnh≤1.03 và phản hồi nút ngắn. Dừng rAF khi hero ngoài viewport/tab ẩn; cleanup observer/listener. Reduced motion bỏ parallax và animation không gian. Không tự chuyển bước, không React state mỗi frame, không scroll hijacking.

## Kiểm thử thực tế

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Chức năng hỗ trợ | 26/26 nhóm đạt,0 runtime exception; focused T052 kiểm lại sau thay đổi nhãn/density | browser-checks/support-actions.json |
| Kiểm tra bổ sung T052/laptop/tiêu đề gọn | 11/11 đạt;1024/1100/1101/900/390,21 nút mobile≥44px | browser-checks/laptop-density.json |
| Bài hướng dẫn/deep-link/history/metadata | 25/25 đạt | browser-checks/guide-proof/support-guide-checks.json |
| Loading, reduced motion, parallax, schema, CSS regression | 12/12 đạt | browser-checks/extras.json |
| Chặn module thật, báo lỗi và thử lại sau khôi phục | 2/2 đạt | browser-checks/recovery.json |
| HTTP route/ảnh/link bàn giao | 24/24 đạt | browser-checks/links.json |
| Render1024/1440/1920/768/390/360 | Một H1, không ảnh lỗi/fallback, không overflow dương,0 runtime exception | browser-checks/renders.json và after/ |
| Bốn trạng thái giữ chiều cao | Desktop261,4375px; mobile503,359375px ở cả4 bước | support-actions.json |
| Bốn trạng thái ở laptop1024 |174px ở cả4 bước; caption-phone không giao nhau | laptop-density.json |
| Impeccable first-viewport | 390×844 và1440×900: nội dung chính/nút nằm trong viewport, nút phản hồi click | impeccable-first-viewport.log |
| TypeScript + production build | Đạt; còn cảnh báo chunk>500KB có sẵn trong ứng dụng | build.log |
| Lint | Đạt | lint.log |
| Workspace integrity | Không failure;4 cảnh báo tư liệu lịch sử thiếu đã có trước | workspace-check.log |

Regression là so sánh geometry/font/color/background của header, brand, H1, footer ở `/`, `/ve-lovea`, `/mau-thiep`, `/bang-gia` trước/sau khi CSS hỗ trợ đã được tải: không khác biệt. Đây không phải pixel-diff toàn bộ các trang hay full business test editor/auth. Các screenshot thật trong editor/demo chỉ đọc, không tạo thiệp hoặc xuất bản dữ liệu người dùng.

Đã inspect từng ảnh fullpage và bốn panel. Chrome/Edge headless thật, touch/tablet/mobile là giả lập viewport. Chưa chạy Firefox, Safari iOS, Android/iPhone vật lý hay phiên Google consent thật trong đợt này; không đổi auth.

Các lỗi harness ban đầu được giữ trong log (selector preview/RSVP và một lỗi escape JSON-LD trong script test). Chúng đã được sửa ở harness hoặc thay bằng bằng chứng đúng, không được tính là lỗi ứng dụng. Bug tìm `ban do` thực tế đã sửa bằng alias Maps; tìm không dấu đưa bài Maps lên đầu.

## Hiệu năng đo được

Đo bản production build tại127.0.0.1:5190, Chrome headless, cache disabled, không CPU/network throttle; hai lượt mỗi viewport, máy cục bộ. PerformanceObserver theo dõi LCP/layout-shift/longtask/event; có tương tác search và tab thực bằng CDP. Kết quả không đại diện mạng/thiết bị người dùng thật.

| Viewport | LCP hai lượt | CLS hai lượt | Event duration lớn nhất quan sát |
|---|---|---|---|
|1440×960 |704ms /560ms |0,00595 /0,00599 |32ms /32ms |
|390×844 |480ms /480ms |0 /0 |32ms /32ms |

Không có runtime exception trong phép đo. Bằng chứng chi tiết long tasks, transfer size, heap/layout/style counters: browser-checks/performance.json. LCP/CLS đạt ngân sách trong mẫu cục bộ; **không xác nhận INP thực địa,60FPS hoặc Core Web Vitals trên điện thoại thật**. Không có baseline hiệu năng trước sửa nên không tuyên bố tốc độ tăng theo phần trăm. Desktop tải khoảng3,15MB ở lượt đo, mobile khoảng0,80MB; ảnh bài CL1221,58MB còn là cơ hội tối ưu riêng, đã lazy-load.

## Đối chiếu hình ảnh và phần còn lại

Review độc lập: finish-review.md; lượt sửa đầu verdict-pass.md; sau triển khai tiếp T052: **verdict-final.md, ship trong phạm vi hai finding**. F2 caption bị điện thoại che đã **resolved**; caption ở ngoài wrapper thiết bị, cả bốn bước đọc đủ. F1 nhịp dọc cũng **resolved** theo các mốc gần đúng trong prompt: chiều cao1024 giảm2470→2148→1734px (−736px). Vẫn hơn mốc1536px khoảng198px; không gọi bản này pixel-perfect hoặc điểm fidelity. Tọa độ từng vùng nằm trong composition-review.md; reviewer xác nhận nhịp đã phù hợp mà không cắt chữ/CTA hoặc scale toàn trang.

Không có file raster gốc của ảnh inline để làm overlay/pixel-diff hợp lệ; không tạo điểm tương đồng giả. Chữ, ảnh và nhịp dọc không trùng tuyệt đối ảnh tham chiếu. Dùng screenshot sản phẩm thật nên mockup khác ảnh minh họa; hoa/phong thư/ảnh trong một cutout có sẵn, không chuyển động độc lập từng vật thể. Final CTA giữ nền sáng nhưng vị trí hoa/lụa khác. Nội dung hướng dẫn/FAQ được sửa cho đúng tính năng thay vì giữ lời hứa chưa có trong ảnh.

Phone screenshot giữ credit studio trắng nhỏ có sẵn trong thiệp CL122; không phải CineLove/ChungDoi. Không xóa nội dung thiệp gốc để tạo minh họa. Thumbnail RSVP cắt mép dưới nút gửi vì là ảnh dẫn bài, không phải form tương tác. Ảnh hero giữ mặt cặp đôi đầy đủ và không có logo thương hiệu cũ.

Impeccable detector:1warning Inter phổ biến (được user/brand cho phép),21advisory token/radius theo ảnh tham chiếu; không có mechanical blocker được phát hiện. Không đổi font/nhận diện chỉ để làm sạch detector. Tài liệu biến thể thiết kế được giữ cục bộ, không thay hệ thống dùng chung.

## Trạng thái nghiệm thu

Các chức năng, responsive, ảnh và build đã có bằng chứng. Hai finding F1/F2 đã đóng trong phạm vi review; không kết luận fidelity toàn trang đạt tuyệt đối. Chưa xuất bản, chưa push/commit. Graphify được cập nhật bằng extract đúng phạm vi THIEP_CUOI_ONL rồi export HTML; xem log tương ứng và convergence.md để biết phần đối soát cuối.
