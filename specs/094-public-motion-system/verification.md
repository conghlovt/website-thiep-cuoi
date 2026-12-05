# Bàn giao: marquee ổn định và hệ giao diện public gọn hơn

Ngày kiểm tra: 04/12/2026. Trạng thái **cục bộ, chưa xuất bản**.

Preview đã kiểm tra HTTP200: [Trang chủ](http://localhost:5183/) · [Mẫu thiệp](http://localhost:5183/mau-thiep) · [Bộ sưu tập](http://localhost:5183/mau-thiep/cinelove). Localhost chỉ dùng trên máy chạy dự án; chưa xác minh truy cập từ thiết bị khác.

## Nguyên nhân thực tế

Ba selector trong `lovea-template-rails.css` dùng `:has()` ở cấp toàn bộ section: hover bất kỳ card, focus bên trong hàng hoặc preview khác idle đều dừng **cả hai track**. Preview trước đây được yêu cầu ngay từ pointerenter, nên card chạy ngang qua con trỏ đứng yên có thể kích hoạt/hủy lease và làm cả vùng dừng–chạy.

Không tìm thấy GSAP hoặc timeline thư viện điều khiển marquee. Không có bằng chứng React khởi tạo lại CSS animation vì mỗi lần render thông thường. Mobile cũ còn tắt hoàn toàn animation ngang.

## Logic trước và sau

| Tình huống | Trước | Sau |
|---|---|---|
| Card qua con trỏ đứng yên | Có thể kích hoạt preview, dừng cả vùng | Không có chuyển động con trỏ thực thì không tạo hover intent |
| Hover chủ động | Preview tức thì, hai hàng dừng | Chờ400ms; xác minh hit target còn hợp lệ; chỉ hàng chứa preview dừng |
| Rời card | CSS section đổi trạng thái cả hai hàng | Preview trả về; tiếp tục track cũ, không thay animation instance/time |
| Cuộn dọc | Có thể xung đột preview/hover của card di chuyển | Hủy timer/preview; cooldown200ms và yêu cầu di chuột lại; không pause marquee từ trạng thái cuộn |
| Chạm/vuốt | Mobile tắt chuyển động ngang | Hai hàng vẫn chạy; chỉ hàng đang chạm/vuốt ngang giữ lại; vuốt dọc native; tap bật preview; cancel/swipe không mở nhầm |
| Vuốt tới cuối hàng | Native offset có thể cộng với transform vòng lặp | Giới hạn offset trong một nhóm trừ bề rộng viewport để không lộ khoảng trống |
| Giảm chuyển động | Cuộn thủ công | Giữ cuộn thủ công một bản sao; preview có nút cuộn từng đoạn |

Giữ CSS linear `translate3d`, hai hướng ngược nhau, kích thước/tỷ lệ/ảnh/nội dung Card và hiệu ứng mở thiệp gốc. Không cập nhật vị trí bằng React state mỗi frame. Catalog vẫn hover tức thì như trước; độ trễ400ms chỉ áp dụng Home có các card đang chạy.

## Bộ lọc, menu và đồng bộ

- `/mau-thiep`: sidebar224px desktop,210px laptop; chữ12–14px và vùng bấm44px. Dưới1100px dùng disclosure native thu gọn, chỉ một bộ điều khiển trong DOM. Giữ8 phong cách, màu, hiệu ứng, URL, đếm thật, sắp xếp và reset.
- `/mau-thiep/:collection`: giữ logic bộ lọc hiện có, thu gọn spacing/chữ, đồng bộ trạng thái chọn Burgundy và mobile44px.
- Header/menu dùng chữ14px, chiều cao72px desktop/66px nhỏ; popup điện thoại tối đa280px, vùng chạm44px, Escape trả focus.
- Hệ public lấy Burgundy/Ivory/Champagne và serif Lovea Display của catalog làm nền chung cho Home, giới thiệu, giá, hỗ trợ, đăng nhập/đăng ký, hướng dẫn, pháp lý và thiệp của tôi. Giữ nội dung, dữ liệu giá, điều hướng và form hiện có. Không áp dụng vào admin/editor/tài liệu thiệp gốc.

## File triển khai

Trong `THIEP_CUOI_ONL/frontend/src/`:

- `features/marketing/LoveaCollections.tsx`, `useWallInteraction.ts` mới; `components/common/ShowcaseVisual.tsx`, `components/common/card-preview/useCardPreview.ts`; `styles/lovea-template-rails.css`.
- `features/marketing/pages/CatalogPage.tsx`, `features/marketing/catalog/CatalogDiscoveryControls.tsx`, `CatalogCinematicHero.tsx`; `styles/lovea-catalog-compact.css` mới.
- `pages/TemplatesPage.tsx`; `styles/lovea-collection-compact.css` mới.
- `app/router/AppRouter.tsx`; `styles/lovea-public-system.css` mới; `pages/GuidePage.tsx`, `LegalPage.tsx`, `MyPagesPage.tsx`.

Tài liệu: `frontend/DESIGN.md`, `frontend/.impeccable/design.json`, thư mục spec094; Graphify đã cập nhật. Không commit/push trong đợt này.

## Kiểm thử thực tế

| Kiểm tra | Kết quả |
|---|---|
| Chrome desktop/mobile emulation |52/52 đạt |
| Microsoft Edge desktop/mobile emulation |52/52 đạt |
| Kiểm tra bổ sung Chrome |19/19 đạt: cuộn dọc liên tục, vuốt dọc native, tap/cancel, pan cuối hàng, menu Escape và fallback header |
| Test điều khiển input bằng clock xác định |6/6 đạt |
| Viewport catalog |1728×864,1280×900,820×1100,390×1000,360×1000; thêm1440×1000 |
| Các trang public |10 route ×1440/390px, không tràn ngang, không có ngoại lệ JavaScript trong bộ52 kiểm tra |
| Continuity |Chỉ một preview; row còn lại tăng animation time; row pause giữ time; resume dùng lại animation object; kiểm tra vượt hai vòng bằng tua currentTime |
| Native header fallback |Bỏ các supports-rule timeline trong tài liệu QA; nền Ivory khi cuộn vẫn rõ. Đây không phải kiểm tra Firefox thật |
| Build/TypeScript |Đạt |
| Lint |Đạt, còn7 warning cũ ngoài phạm vi |
| Detector scoped |0 finding; không coi đây là chứng nhận chất lượng toàn trang |
| Workspace gate |Vẫn lỗi có sẵn: catalog FE/BE khác nhau, thiếu archive/investigation; không sửa ngoài phạm vi |

## Trace hiệu năng

Đã thu `before-css.trace.json` và `after.trace.json` bằng Chrome DevTools Protocol. Mẫu trước tái áp dụng đúng các selector pause toàn section lên bản hiện tại để cô lập nguyên nhân; **không phải benchmark hai bản build lịch sử**. Lượt baseline ban đầu bị HMR/thời điểm observer ảnh hưởng và không dùng làm số đo chuẩn.

| Số đo trong lượt trace ngắn | CSS trước | Sau |
|---|---:|---:|
| DroppedFrame events |32 |7 |
| Long task >50ms |0 |0 |
| LayoutCount delta |5 |4 |
| LayoutDuration delta |4,27ms |2,47ms |
| ScriptDuration delta |24,98ms |21,71ms |
| TaskDuration delta |763,94ms |867,63ms |

TaskDuration không giảm trong lượt này; preview sau sửa và hàng còn lại thực sự chạy nên khối lượng công việc khác nhau. Đây là quan sát ngắn trên headless cục bộ, không phải FPS phần cứng, số liệu sản xuất hay cam kết hết mọi dropped frame. Trace có các event Paint/Layout để mở và xem lại trong DevTools. Chưa ghi profile bằng React DevTools Profiler; kết luận không có state cập nhật vị trí mỗi frame dựa vào mã nguồn.

## Bằng chứng và giới hạn

[Ảnh tổng hợp](evidence/overview.jpg) · [Mobile các trang](evidence/phones.jpg) · [Bộ lọc mobile mở](evidence/catalog-phone-open.png) · [Menu gọn](evidence/compact-menu.png) · [Chuỗi chuyển động thường](motion/normal/filmstrip.jpg) · [Giảm chuyển động](motion/reduced/filmstrip.jpg).

[52 kiểm tra Chrome](verification.json) · [52 kiểm tra Edge](verification-edge.json) · [19 kiểm tra bổ sung](extended.json) · [Trace tổng hợp](performance.json) · [Review mã](code-review.md) · [Review thủ công](finish-review.md).

Không có Firefox/Safari trong môi trường kiểm tra. Chưa kiểm tra Safari iOS hoặc Chrome Android trên thiết bị thật; emulation không thay thế các kiểm tra này. Tua animation xác minh nối vòng nhanh, chưa soak test nhiều giờ. Không phát sinh đăng ký tài khoản, sửa hay xuất bản thiệp thật để kiểm tra CSS.

Review độc lập cuối cùng và documenter bị giới hạn lượt dùng của dịch vụ. Documenter đã ghi phần lớn tài liệu trước khi bị dừng; parent đối chiếu lại và hoàn tất ghi chú. Parent thay review cuối bằng kiểm tra thủ công theo playbook; **không có verdict độc lập toàn giao diện**. Đã sửa lỗi mới phát hiện khi đổi hero: nhãn “Tìm nhanh” trên trang Hỗ trợ phải có màu Ivory để đọc được trên nền tối; recapture1440/390 xác nhận màu thực tế.
