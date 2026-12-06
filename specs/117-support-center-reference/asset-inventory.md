# Kiểm kê tài nguyên trang hỗ trợ Lovea

Ngày kiểm tra: 06/12/2026. Đối chiếu đường dẫn đang dùng trong `SupportHero`, `SupportProcess`, `SupportArticles`, `SupportPage` và CSS riêng của trang. Kích thước, chế độ màu, alpha và dung lượng dưới đây được đọc trực tiếp bằng Pillow; đã xem sáu PNG chụp sản phẩm. Không tạo ảnh giao diện bằng AI, không thay ảnh nguồn của thiệp.

## Sáu ảnh sản phẩm mới

Đường dẫn WebP đều nằm dưới `THIEP_CUOI_ONL/fe/web/public/media/lovea/support/`. PNG gốc được giữ tại `specs/117-support-center-reference/product-sources/`. Cả sáu PNG và WebP đều **RGB, không có alpha**, cùng kích thước theo từng cặp.

| WebP mới | PNG nguồn thực tế | Kích thước | Dung lượng WebP / PNG (byte) | Chức năng và trạng thái được chụp |
|---|---|---:|---:|---|
| `process-catalog.webp` | `product-sources/process-catalog.png` | 1280×820 | 119.448 / 678.099 | Bước 01: kho mẫu `/mau-thiep`, bộ lọc và các thiệp thực tế. Số mẫu trong nội dung HTML lấy động từ catalog, không lấy từ ảnh. |
| `process-editor.webp` | `product-sources/process-editor.png` | 1280×820 | 81.908 / 286.811 | Bước 02 và thumbnail hướng dẫn: editor của thiệp mẫu CL122, trạng thái bản nháp trên thiết bị. |
| `process-preview.webp` | `product-sources/process-preview.png` | 1280×820 | 46.218 / 171.504 | Bước 03: cửa sổ xem trước thực tế của cùng bản nháp; nút mở thiệp trong ảnh chỉ thuộc screenshot. |
| `process-share.webp` | `product-sources/process-share.png` | 1280×820 | 83.814 / 289.228 | Bước 04: màn hình **kiểm tra trước khi xuất bản**; ảnh ghi rõ “Thiệp chưa được xuất bản”. Không thực hiện xuất bản hoặc dựng thông báo thành công. |
| `invitation-mobile.webp` | `product-sources/invitation-mobile.png` | 390×844 | 35.256 / 220.703 | Nội dung CL122 thật sau khi mở bìa bằng bàn phím, dùng trong khung điện thoại CSS. Không phải ảnh của thiệp đã xuất bản. |
| `article-rsvp.webp` | `product-sources/article-rsvp.png` | 414×207 | 8.098 / 10.513 | Thumbnail crop khu vực xác nhận tham dự thực tế; không gửi phản hồi hay tạo khách mời. |

Tổng sáu WebP: **374.742 byte**, so với **1.656.858 byte** của PNG gốc. Đây là dung lượng tệp, không phải số đo tải trang. Bằng chứng chụp nằm trong `browser-checks/product-captures.json`, `detail-captures.json` và các script `capture-product.cjs`, `capture-detail.cjs`, `capture-rsvp.cjs`. Mỗi WebP có tệp `.webp.json` provenance tạo bằng quy trình CLI dự phòng, ghi đường dẫn PNG nguồn, thời điểm và nguồn gốc **screenshot ứng dụng thật, không tạo bằng AI**; metadata này không biến ảnh thành ảnh phát sinh mới.

Laptop/điện thoại là khung HTML/CSS, không phải mockup tạo giả giao diện. Chỉ ảnh của bước đang chọn được gắn vào panel; ảnh các bước phía dưới tải lười. Chú thích bước 04: **“Ảnh minh họa bước kiểm tra trước khi xuất bản”**. Caption đã tách xuống dưới wrapper cụm thiết bị, không còn bị điện thoại che; `verdict-pass.md` xác nhận F2 resolved ở cả bốn trạng thái.

## Tài nguyên tái sử dụng

Các đường dẫn sau tính từ `THIEP_CUOI_ONL/fe/web/public/`; không sao chép hoặc sửa tệp gốc.

| Tệp có sẵn | Kích thước | Alpha | Byte | Vai trò trên trang hỗ trợ |
|---|---:|---|---:|---|
| `media/lovea/catalog-cinema/velvet-backdrop.webp` | 1774×887 | Không | 66.666 | Nền rèm Burgundy và ánh sáng Champagne của Hero. |
| `media/lovea/catalog-cinema/stationery-scene.webp` | 1586×992 | Có, 0–255 | 430.364 | Tổ hợp ảnh cưới, khung giấy, phong thư, dấu sáp, hoa và ruy băng ở bên phải Hero. |
| `media/lovea/catalog-cinema/stationery-scene-mobile.webp` | 900×563 | Có, 0–255 | 173.074 | Biến thể Hero trên mobile; crop trang trí bên trái Final CTA. |
| `media/lovea/about-reference/hero-silk.webp` | 1800×600 | Có, 0–255 | 67.808 | Lớp lụa chuyển từ Hero tối xuống Ivory. |
| `media/lovea/about-reference/editor-decor.webp` | 1800×600 | Không | 62.998 | Hoa Ivory, lụa và nền sạch cho quy trình/Final CTA. Ảnh này không chứa laptop. |
| `media/lovea/ivory-stationery.webp` | 1774×887 | Không | 64.410 | Minh họa phong thư và hoa cạnh FAQ. |
| `images/covers/v5/CL122/photo.webp` | 1024×1536 | Không | 1.578.184 | Thumbnail bài hướng dẫn đổi/cá nhân hóa mẫu; ảnh cưới có sẵn của CL122. |
| `media/lovea/about-reference/audience-couple.webp` | 960×540 | Không | 62.774 | Ảnh bài hướng dẫn chia sẻ/chỉ đường; ảnh cưới mang tính minh họa, không phải ảnh giao diện bản đồ. |
| `media/lovea/about-reference/audience-creator.webp` | 960×540 | Không | 81.876 | Ảnh bài viết nội dung thiệp; giấy và bàn tay viết, không dùng làm bằng chứng tính năng editor. |

`Our Wedding` là chữ trang trí HTML; tiêu đề, tìm kiếm, tab, FAQ và CTA đều là HTML tương tác. Không dùng screenshot toàn trang để thay giao diện.

## Giới hạn được ghi nhận

- Tổ hợp Hero đã được ưu tiên thay cho `about-reference/hero-scene*` vì viền alpha của ảnh cũ dễ lộ quầng. Các ảnh alpha đang tái sử dụng vẫn cần đối chiếu trên nền thực khi thay đổi độ tương phản/crop.
- Ảnh Hero và ảnh CL122 trong editor/điện thoại giữ rõ khuôn mặt của cặp đôi chính. Screenshot kho mẫu vẫn cắt hàng card ở mép viewport như trang thật. Việc crop cuối cùng theo màn hình thuộc báo cáo render, không suy ra chỉ từ metadata.
- `invitation-mobile` giữ một logo studio trắng nhỏ có sẵn gần chân ảnh cưới CL122; không phải logo CineLove/ChungDoi. Không xóa hoặc sửa nội dung thiệp gốc để tạo ảnh minh họa. Không tuyên bố mọi ảnh hoàn toàn không watermark.
- Thumbnail RSVP cắt một phần nút gửi ở mép dưới; nó chỉ là ảnh dẫn vào bài hướng dẫn, không phải form đang hoạt động. `audience-creator` có nét viết nhỏ không dùng làm nội dung cần đọc.
- Ảnh CL122 tái sử dụng vẫn nặng khoảng 1,58 MB, đang tải lười; không tạo derivative hoặc sửa ảnh nguồn để che giới hạn này. Số liệu trên không chứng minh đạt LCP/INP hay ngân sách mạng. Hiệu năng thực tế được bàn giao riêng, không cam kết từ định dạng WebP.
