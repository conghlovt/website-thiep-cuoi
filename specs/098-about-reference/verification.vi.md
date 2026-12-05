# Bàn giao trang Về Lovea — 04/12/2026

Đã triển khai trực tiếp `/ve-lovea` theo bố cục và nội dung tham chiếu. Trạng thái: **cục bộ, chưa xuất bản**. Server hiện tại: `http://localhost:5183`.

## Thiết kế và phạm vi

Đủ tám vùng: header, hero nhung đỏ với ảnh cưới/phong bì/dải lụa, câu chuyện thương hiệu, ba giá trị không đóng hộp, bốn nhóm người dùng có ảnh riêng, editor thật trong khung laptop, CTA đỏ và footer kem năm 2026. Chữ và nút là HTML, ảnh WebP có kích thước khai báo; font Việt được phục vụ tại dự án.

Header/Footer nhận biến thể About chỉ tại route chính xác `/ve-lovea`. Giữ mặc định ở trang khác. Không sửa dữ liệu, chức năng hoặc animation bên trong thiệp, catalog, bộ lọc hay marquee. Footer dùng liên kết thật; chưa có URL mạng xã hội và tính năng đổi ngôn ngữ nên không thêm nút giả.

Ảnh editor là capture UI thật CL122 trong profile QA riêng, không lưu/xuất bản hay sửa dữ liệu mẫu. Ngày mẫu trong capture giữ nguyên 16/12/2025. Các ảnh không gian cưới được tạo theo tham chiếu và kiểm tra khuôn mặt, bàn tay, vùng cắt, chữ thừa và watermark. 11 ảnh WebP, tổng 1.206.292 byte, đủ 11 sidecar nguồn/prompt; xem `assets/shipping-manifest.json`.

## File triển khai

| Nhóm | File |
|---|---|
| Trang | `frontend/src/features/marketing/pages/AboutPage.tsx` |
| Các phần và chuyển động | `frontend/src/features/marketing/about/`: `AboutCinematicHero`, `AboutBrandSections`, `AboutEditorShowcase`, `AboutFinalCta`, `AboutFooter`, `useAboutMotion` |
| Biến thể route | `frontend/src/components/layout/Header.tsx`, `Footer.tsx`, `frontend/src/app/router/AppRouter.tsx` |
| CSS riêng | `frontend/src/styles/lovea-about-reference.css`, `lovea-about-footer.css` |
| Ảnh | `frontend/public/media/lovea/about-reference/` |
| Thiết kế | `frontend/DESIGN.md`, `frontend/.impeccable/design.json`, surface brief About |
| Đặc tả/bằng chứng | `specs/098-about-reference/` |

## Chuyển động

Hero có một lần đến vị trí của chữ (850ms), ảnh/phong bì (1000ms) và nét tim (1100ms). Ảnh có chiều sâu giới hạn ±5px ngang/±3px dọc; RAF chỉ chạy khi cần, dừng khi ra ngoài màn hình hoặc ẩn tài liệu. Không cập nhật React state theo frame. Phần sau có reveal một lần, giữ hộp bố cục ổn định. Hover chỉ nâng lớp con của card tối đa 4px và phóng ảnh 1,03 lần; nút có phản hồi màu và mũi tên.

`prefers-reduced-motion` bỏ chuyển động không gian và reveal; phản hồi màu nút vẫn hoạt động, gần như tức thời theo quy tắc giảm chuyển động chung (computed transition duration: 0s). Nút Khám phá cuộn tới câu chuyện và chuyển focus hợp lý; Enter, Space và chạm đã được kiểm tra. Không tự cuộn khi tải trang, không video hoặc cuộn cưỡng bức.

## Kiểm tra render và tương tác

| Viewport | Chiều cao trang | Kết quả |
|---|---:|---|
| 1024×1536 | 1545px | Đủ tám vùng, tỷ lệ gần tham chiếu |
| 1440×1000 | 2055px | Desktop, bốn card cùng hàng |
| 1280×1000 | 1936px | Desktop, font và ảnh đầy đủ |
| 820×1100 | 2137px | Tablet, card 2×2, quote chuyển hàng |
| 390×1000 | 3638px | Mobile, vùng chạm 44px, ảnh không mất mặt |
| 360×1000 | 3636px | Mobile hẹp, nội dung xuống dòng đúng |

Chrome headless thực tế, có mô phỏng touch/mobile: không tràn ngang, không ảnh lỗi, font đã tải, một H1 đúng “Câu chuyện của Lovea”, không nội dung bị giữ mờ sau cuộn, không exception runtime. Menu mở/đóng, Escape trả focus; anchor Enter/Space/touch hoạt động; CTA bàn phím đi đúng `/mau-thiep` và `/dang-ky`. Giảm chuyển động: không class kích hoạt, không animation About đang chạy, không nội dung ẩn. Header sau cuộn có nền kem và chữ Wine; xác minh cả sau các khoảng giữ 200/500/1200ms trong reduced motion.

Các cặp màu tĩnh đại diện: body/ivory 7,43:1; chữ/nút Wine 10,54:1; tiêu đề card 7,97:1; Champagne/nhung 12,35:1; footer 10,86:1. Đây không phải chứng nhận toàn bộ ảnh nền hoặc toàn bộ WCAG.

Lượt đánh giá hình ảnh độc lập: **ship**, đủ sáu kích thước, không yêu cầu sửa hình ảnh còn lại. Lượt đánh giá chuyển động độc lập: **ship** trong phạm vi hero replay, anchor, phản hồi màu nút và hover card đã ghi. Bằng chứng dùng khung compositor và ảnh trước/sau có mốc thời gian; phạm vi và kết luận chi tiết ở `motion/`, `visual-review.md`, `motion-review.md`.

## Hiệu năng và kiểm tra mã

Đã sửa CLS khi About tải chậm: fallback riêng giữ chiều cao viewport, footer không xuất hiện sớm rồi bị đẩy xuống; trang đã tải dùng chiều cao nội dung thật. CLS cục bộ từ khoảng 0,127 xuống 0,0064. LCP mẫu warm 476ms; một lượt cache-disabled 1072ms, CLS khoảng 0,0054. Cold load có hai long task 54/52ms; warm sample không ghi nhận long task. Đây là số đo dev server trên máy QA, không phải INP sản xuất hoặc cam kết FPS thiết bị.

- TypeScript, build cuối: đạt, mã thoát build 0. Có cảnh báo chunk lớn sẵn có.
- Oxlint các file thay đổi: đạt; lint toàn frontend không lỗi, còn 7 cảnh báo có sẵn ngoài phạm vi About.
- Diff whitespace các file liên quan: đạt.
- Impeccable: 7 file nguồn, 0 anti-pattern regex; 53 gợi ý token so với DESIGN gốc admin. Kiểm tra nguồn không thay thế kiểm tra DOM/contrast. Đã ghi bộ token About có phạm vi trong tài liệu frontend.
- Bảng giá đối chiếu ảnh trước/sau trùng pixel. Catalog giữ bố cục và biến thể mặc định; khác pixel ở hero đang có animation gốc, không tuyên bố trùng pixel tuyệt đối.
- Graphify đã cập nhật đúng phạm vi `THIEP_CUOI_ONL`: 2160 node, 5190 cạnh, 122 cộng đồng; đã xuất lại HTML.

Workspace gate vẫn báo năm vấn đề có sẵn: frontend/backend catalog khác nhau; thiếu `reference-assets/archives/chungdoi.com.zip`, `tools/investigation`, `tools/investigation/reference/mehappy_rules.css`, `tools/investigation/baselines/20261111`. Không sửa các vấn đề ngoài phạm vi này.

## Giới hạn

Ảnh tham chiếu chỉ có trong hội thoại, không có raster gốc ở attachment để chạy pixel diff. Đối chiếu trực quan và các mốc bố cục không đồng nghĩa chứng nhận pixel-perfect. Tại 1024px các vùng chính bắt đầu ở y0/390/590/765/1025/1265; footer y1406, tổng cao 1545px thay vì 1536px tham chiếu.

Công cụ `impeccable motion-capture` không vượt qua bước chờ trang đứng yên ở cả thường/reduced. Đã thay bằng Chrome CDP screencast, giữ bằng chứng trước/giữa/sau, timestamp và ảnh trạng thái ổn định. Arrival được replay bằng chính CSS sau khi ảnh/font tải xong để tách khỏi chuyển tài liệu; không dùng lượt replay để khẳng định thời gian tải lạnh. Chưa kiểm thử thiết bị vật lý, Safari iOS, Firefox, Android thật hay mạng production.

Các link localhost chỉ dùng trên máy chạy dự án. Chưa xuất bản ra Internet và chưa xác minh truy cập từ thiết bị khác. Không tạo commit/push trong đợt này.
