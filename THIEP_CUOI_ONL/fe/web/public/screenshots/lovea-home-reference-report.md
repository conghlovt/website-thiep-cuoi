# Bàn giao trang chủ Lovea theo ảnh tham chiếu

Ngày 04/12/2026. **Hoàn tất cục bộ, chưa commit/push hoặc xuất bản.** Trang chạy tại http://localhost:5183/ . Các link localhost chỉ dùng trên máy chạy dự án, không phải link Internet cho thiết bị khác.

## Kết quả

Trang chủ có đủ13 vùng, đúng thứ tự ảnh. Logo trái tim được làm gọn nét, chữ Lovea cân lại với menu ở desktop/mobile. Giữ nguyên xác thực và avatar,4 mục điều hướng, logo về trang chủ; không thêm menu Trang chủ.

| Vùng | Triển khai / mức độ đối chiếu |
|---|---|
| R01 Header | Đúng cấu trúc logo trái, navigation giữa, đăng nhập nền giấy/CTA Wine bên phải; hamburger mobile; tài khoản đăng nhập giữ menu105 |
| R02 Hero | Bố cục chữ trái/ảnh phải hòa nền Burgundy, serif italic, ảnh cưới CL122 sạch, đủ gương mặt; dùng poster và nút mở thiệp thật vì chưa có video |
| R03 Giới thiệu | Ảnh vòm, giới thiệu,3 ô minh chứng;157 mẫu thật, Riêng bạn/Kết nối thay số khách và rating chưa có nguồn |
| R04 Bộ sưu tập | Ngoại lệ bắt buộc: giữ nguyên2 hàng ngược chiều thay carousel1 hàng; đổi tiêu đề/nền/khoảng cách bên ngoài, không đổi card/engine |
| R05 Editor | Band Wine, copy/tính năng bên trái, laptop+điện thoại bên phải; screenshot editor thật và liên kết có tương phản rõ |
| R06 Lợi ích | Tiêu đề/CTA bên trái,6 mục trong grid3×2; mobile2 cột |
| R07 Quy trình |4 bước có số/mũi tên, CTA theo luồng cũ; mobile2×2 |
| R08 Sự kiện | Phong bì/dấu sáp/hoa, danh mục; Sinh nhật/Kỷ niệm/Sự kiện khác ghi Sắp ra mắt vì chưa có mẫu |
| R09 Bảng giá |3 card, Basic nổi bật Burgundy; giá thực0/199.000/299.000đ, không giả149.000đ/giảm giá/billing tháng-năm |
| R10 Câu chuyện |3 card thiệp mẫu thật có nhãn Thiệp mẫu thay đánh giá khách hàng chưa xác minh; không quote/star/danh tính giả |
| R11 FAQ |3 cột, native details và poster mở thiệp thật; chữ/nút ở đáy giữ mặt cô dâu chú rể thông thoáng; không player/thời lượng giả |
| R12 CTA cuối | Banner Wine, serif italic,2 CTA, hoa hai góc; căn nền phía dưới để giữ hoa |
| R13 Footer |5 cột với logo, giới thiệu/dịch vụ/hỗ trợ/cẩm nang; dùng link thật thay newsletter/social/theme/language chưa triển khai |

Không tuyên bố pixel-perfect tuyệt đối hoặc gán tỷ lệ phần trăm không đo được. Các sai khác có chủ đích ở trên xuất phát từ yêu cầu giữ marquee và dữ liệu/tài nguyên thực của sản phẩm. Layout/màu/chữ/nhịp các vùng còn lại được đối chiếu trực tiếp với ảnh.

## File và thành phần

Đã sửa `src/pages/HomePage.tsx`, `features/marketing/LoveaHero.tsx`, `LoveaBrand.tsx`, `components/layout/Header.tsx`, `Footer.tsx`. Thêm `features/marketing/home/{HomeReferenceSections,HomeReferenceFooter,useHomeReferenceMotion}` và2 stylesheet `lovea-home-reference*.css`. Cập nhật PRODUCT/DESIGN/sidecar/surface và Spec Kit106.

Header chỉ thêm nhánh class Home và cân logo dùng chung; Footer mới chỉ pathname `/`. Trang khác giữ bố cục và luồng hiện có. Không sửa backend/API/database/auth/catalog/payment/editor hoặc nội dung/chuyển động thiệp.

**19 file bảo toàn nguyên byte**, gồm LoveaCollections, useWallInteraction, ShowcaseVisual, rails CSS, card-preview subtree, InteriorHoverPreview, TemplateInteriorPoster và engine/keyframes/registry animation. Bằng chứng: browser-checks/frozen-source-hashes.json và final-{chrome,edge}.json. Home không còn gọi hook parallax/continuity cũ; hook mới chỉ reveal những phần tử con ngoài marquee, không transform tổ tiên, không reset timeline hay remount theo scroll.

## Tài nguyên

| Asset có sẵn, đã kiểm tra | Vị trí |
|---|---|
| `/images/covers/v5/CL122/photo.webp`,1024×1536 | Hero, ảnh vòm, poster FAQ; sạch, không chữ/logo nhìn thấy; hero eager, ảnh dưới lazy |
| `/media/lovea/about-reference/editor-real.webp`,1600×1000 | Screenshot editor thật, provenance CDP spec098 |
| `/images/covers/v5/CL122/preview.jpg` | Phone xem thiệp CL122 thật |
| `/media/lovea/about-reference/story-envelope.webp`,900×507 | Banner sự kiện |
| `/media/lovea/about-reference/editor-decor.webp`,1800×600 | Chất liệu lụa/hoa dưới thiết bị |
| `/media/lovea/about-reference/final-cta.webp`,1800×600 | CTA kết thúc |
| Thumbnail từ catalog |3 storycase CL122/CL66/CL149; dữ liệu mẫu giữ nguyên |

Không dùng `editor-cl122.jpg` còn watermark AMSTUDIO hoặc lấy toàn bộ ảnh tham chiếu làm nền. Screenshot editor có ngày mẫu16/12/2025, phone CL122 là28/12/2026; đây là2 trạng thái minh họa khác nhau, không sửa dữ liệu gốc để đồng nhất ảnh. Ảnh hero hiện khoảng1,58MB; chưa tạo bản encode nhỏ hơn và chưa khẳng định LCP trên mạng di động. Ảnh tái sử dụng nguồn có sẵn; không tuyên bố xác minh lại quyền ảnh bên ngoài dự án.

Thiếu: video hero cinematic16:9/1920×1080 khoảng30–80s; video hướng dẫn16:9/1920×1080 khoảng1–3 phút; review Lovea xác minh với ảnh/avatar được phép; API newsletter và social URL chính thức. Brief cho phép dùng poster khi thiếu video. Không tự tạo review hay luồng đăng ký nhận tin giả.

## Kiểm tra thực tế

| Phạm vi | Kết quả |
|---|---|
| Build production | `npm.cmd run build`:exit0, TypeScript+Vite đạt |
| Lint | exit0,7 cảnh báo nền ở editor/invitation; không cảnh báo mới trong phần Home |
| Chrome / Edge |22/22 mỗi engine cho Home/marquee,9 viewport320/375/390/430/768/1024/1280/1440/1920 |
| Layout / ảnh / font | Không tràn ngang toàn trang,1 H1, đủ13 vùng, ảnh/font tải, không lỗi JavaScript mới |
| Marquee |2 hướng/tốc độ giữ; hover có chủ đích chỉ pause1 hàng; stationary cursor không kích hoạt dây chuyền; wheel giữ chuyển động ngang; DOM/animation instance không reset |
| Touch | Tap1 preview, vuốt dọc cuộn trang, vuốt ngang đúng hàng, pointercancel giải phóng tương tác; reduced-motion giữ cuộn ngang native |
| Regression shared | Chrome17/17+Edge17/17: logo/menu/mobile/About/catalog/bảng giá/hỗ trợ/đăng nhập, avatar7 mục và Google refresh; chỉ case avatar dùng `/me` fixture QA, không phiên thật |
| Native FAQ / editor link |8/8: Enter/Space/focus tại1440/390, link editor44px |
| Production preview |12/12 trên bundle Vite thật tại1440/390:13 vùng/layout/canonical/FAQ/không player giả; không dùng API fixture; server5184 kiểm thử đã dừng |
| Impeccable | exit0,0 primary finding;23 advisory về màu/geometry thiết bị, khung vòm và type scale đã ghi nhận có phạm vi; không thêm ignore để che lỗi |
| Graphify | Code-only THIEP_CUOI_ONL;2527 nodes/6257 edges/141 communities, đã xuất graph.html |
| Workspace integrity | Vẫn5 lỗi nền đã có: catalog frontend/backend khác nhau; thiếu chungdoi.com.zip, tools/investigation, mehappy_rules.css, baselines/20261111; không nhận là toàn repository xanh |

Các lỗi UI phát hiện và sửa: FAQ button che mặt, link editor màu sáng trên lụa sáng, CTA cắt hoa, mép ghép hero cứng. Đã xem lại ảnh đầy đủ/cận cảnh sau sửa ở desktop/mobile. Harness từng phải sửa chờ decode ảnh ngoài màn ngang và selector readiness trước lazy route; không sửa ứng dụng để bỏ kiểm tra. Chrome headless ban đầu capture đen/timeout với GPU mặc định; profile QA `--disable-gpu` giải quyết, ảnh cuối đã được mở xem là hợp lệ.

## Đo hiệu năng trước/sau

Cùng Chrome1440×1000, profile QA/software rendering,3 giây, không build/Graphify chạy đồng thời. Baseline182 và final181 mẫu rAF; median/p95 cùng≈16,7ms;0 khoảng frame>50ms;0 LayoutCount. TaskDuration≈0,399→0,407s, chênh lệch nhỏ không được diễn giải thành cải thiện hay regression có ý nghĩa.

Trace Chrome Performance riêng2,2s có7451 events;0 Layout/Paint/RunTask>50ms trong khoảng ghi. File trace tại browser-checks/final-chrome.trace.json. Đây là smoke sample cục bộ, không chứng minh GPU dropped frames trên thiết bị thật, nhiều vòng lặp tự nhiên, hoặc Core Web Vitals LCP/INP/CLS thực tế. Không tuyên bố đạt các mục tiêu CWV từ mẫu này.

## Giới hạn và bàn giao

Chưa physical device/Safari iOS/Firefox/Chrome Android thật, consent Google hoặc thanh toán thật; không sửa các luồng này trong đợt Home. Chưa quan sát nhiều vòng marquee tự nhiên do mỗi vòng hiện dài khoảng470 giây. Viewport/touch là mô phỏng CDP; HEAD200 không thay kiểm tra đầy đủ nội dung mọi route SPA.

Ảnh cuối: `/screenshots/lovea-home-reference-desktop.jpg` và `/screenshots/lovea-home-reference-mobile.jpg`, chụp từ nội dung thật sau font/ảnh/reveal ổn định; không dựng screenshot thành website. Báo cáo được cung cấp tại `/screenshots/lovea-home-reference-report.md`. Các link bàn giao đã kiểm tra trước khi kết thúc. Chưa xuất bản, chưa commit/push.

Đã đọc [AI Design Vault](https://github.com/textura-agency/ai-design-vault), tài liệu [design system](https://raw.githubusercontent.com/textura-agency/ai-design-vault/main/obsidian/frontend/design-system.md), [motion](https://raw.githubusercontent.com/textura-agency/ai-design-vault/main/obsidian/frontend/motion-system.md), [semantic HTML](https://raw.githubusercontent.com/textura-agency/ai-design-vault/main/obsidian/frontend/html-semantics.md) và [QA](https://raw.githubusercontent.com/textura-agency/ai-design-vault/main/obsidian/workflows/qa-verification.md). Không nhập hệ thống binding/springs-only vì xung đột yêu cầu bảo toàn engine; giữ kiến trúc và motion hiện có.
