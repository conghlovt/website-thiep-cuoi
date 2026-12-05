# Kế hoạch ảnh và video cụ thể cho Lovea

**Đã triển khai nhánh ảnh tĩnh cục bộ.** Hero ivory-stationery.webp và editor-cl122.jpg đã có trong public/media/lovea; manifest là nguồn trạng thái hiện tại. Video V01/V02 vẫn chưa sản xuất. Các bảng dưới giữ hồ sơ đề xuất ban đầu. Đường dẫn bắt đầu `/images/` hoặc `/legacy/` bên dưới là URL hiện có trong `frontend/public`. Đường dẫn bắt đầu `/media/lovea/` có thể là tên đề nghị; kiểm tra manifest trước khi dùng; không gắn chúng vào nút phát cho đến khi được sản xuất và nghiệm thu.

## A. Tài nguyên đã xem và lựa chọn

| ID | Vị trí / quyết định | Tài nguyên cụ thể | Cách dùng và trạng thái |
|---|---|---|---|
| IMG-01 | Hero, thay mockup điện thoại cũ | `/images/covers/v5/CL122/preview.jpg` + `/template/thiep-cuoi-122/preview` | Đã xem: bìa phong bì đỏ, ảnh đôi dưới vòm hoa trắng, Hà Nhi & Mạnh Đạt, 28/12/2026. Chụp lại màn hình tablet/điện thoại từ cùng mẫu; không vẽ lại chữ/nút bằng AI |
| IMG-02 | Giới thiệu Lovea / gợi ý màu vật liệu | `/images/covers/v5/CL122/photo.webp` | 1024×1536, ảnh đôi/vòm hoa đã xem. Có thể dùng crop 4:5 giữ cả hai mặt ở khoảng giữa, object-position khởi điểm 48% 38%; phải thử crop thật trước duyệt |
| IMG-03 | Bộ sưu tập hiện đại | `/images/covers/v5/CL66/preview.jpg` | Bìa đỏ–kem, Thu Phương & Minh Hải, 28/11/2026; link `/template/thiep-cuoi-66/preview`. Giữ toàn bìa dọc, tên/mã ở HTML ngoài ảnh |
| IMG-04 | Bộ sưu tập vintage | `/images/covers/v5/CL74/preview.jpg` | Bìa serif màu giấy, Lê Yến Kim & Nguyễn Hoàng Minh, 28/11/2026; link `/template/thiep-cuoi-74/preview` |
| IMG-05 | Bộ sưu tập lãng mạn | `/images/covers/v5/CL149/preview.jpg` | Bìa đôi/vạt đỏ, Ngọc Nhi & Quang Hải, 29/12/2026; link `/template/thiep-cuoi-149/preview` |
| IMG-06 | Ảnh editor | Chụp mới từ `/editor-template/` với **ID thật** của mẫu CL122 lấy qua luồng chọn mẫu | Chưa có screenshot editor Lovea được kiểm chứng. Đề nghị `/media/lovea/editor-cl122-1600.webp` 1600×1000 và bản PNG gốc; không tự ghép URL bằng số 122 nếu ID khác |
| IMG-07 | CTA cuối | Đề nghị ảnh ngang mới `/media/lovea/couple-sunset-wide.webp` 2400×800 | Chưa có. Brief: đôi chụp từ sau/trái, hoàng hôn ấm, khoảng trống giữa 45–70%, hoa ở mép phải; tránh chữ/nhãn trong ảnh. Fallback nền giấy đỏ + nội dung HTML, không ép ảnh dọc IMG-02 thành banner |
| IMG-08 | Cẩm nang “Cách ghi nội dung” | Dùng ảnh tĩnh bìa IMG-03 như minh họa hoặc chụp bàn giấy/thiệp thật | Tên/ngày giữ đúng mẫu; không coi là ảnh lời chứng thực. Alt: “Mẫu bố cục thông tin và lời mời trên thiệp cưới” |
| IMG-09 | Cẩm nang “Danh sách khách mời” | Chụp màn hình quản lý khách mời bằng dữ liệu demo rõ nhãn | Chưa có ảnh mới. Fallback ảnh thiệp có lời mời; không dùng bảng tính có dữ liệu cá nhân thật |
| IMG-10 | Cẩm nang “Đổi mẫu giữ thông tin” | Chụp hai trạng thái cùng một bản nháp trước/sau đổi mẫu | Chưa có; phải thực sự chứng minh giữ nội dung. Fallback dùng poster mẫu + đích hướng dẫn chung, không hứa đã có video chứng minh |
| BRAND-01 | Logo header/footer | Đề nghị `/media/lovea/lovea-wordmark.svg` và biến thể đảo màu | Chưa tìm thấy file chuẩn trong FE. Dựng vector theo logo Lovea được duyệt, giữ khoảng an toàn 0,5 chiều cao wordmark; không đổi CineLove bằng cách xóa mờ trên PNG |

Đây là lựa chọn kỹ thuật từ tài nguyên dự án, chưa phải kết luận quyền dùng ảnh trong quảng bá. Khi sản xuất tài nguyên marketing mới cần ghi chủ nguồn và quyền dùng vào manifest. Hiện có thể trỏ đến preview đang tồn tại để đánh giá trước.

## B. Tài nguyên không chọn cho trang Lovea mới

| Tài nguyên | Lý do và thay thế |
|---|---|
| `/images/hero-phones-clean.png` | Còn chữ CineLove trên nền, ảnh màn hình không cùng mẫu CL42 được mở khi click; thay bằng IMG-01 và màn hình thật |
| Ảnh nền hero `.../7e275458-268a-4dad-b147-1af6ad9abb46/3704682f-7302-4bc3-a129-e54716e3dc29.webp` | Có chữ trang trí chen sau tiêu đề khi nhìn mobile; không dùng cho lớp nền chữ của Lovea |
| `https://www.youtube.com/embed/svtC0rXU5Do?rel=0` | Title hiện gắn CineLove, chưa xác minh là nội dung Lovea phù hợp; thay bằng V02 hoặc ảnh editor |
| `/legacy/cinelove/_external/assets.cinelove.me/assets/video-bg/rose-floral-frame.mp4` | Có sẵn nhưng là nền thiệp, không phải demo phần mềm; không dùng làm video hero/ảnh editor |
| Hai clip cùng thư mục `wedding-arch-seaside.mp4`, `daynight.mp4` | Tương tự: chỉ là nguyên liệu nội dung thiệp. Có thể cân nhắc ở preview mẫu thích hợp sau khi kiểm tra riêng, không đưa tự động vào landing |
| Ảnh nhân vật/hoa lấy trực tiếp từ ảnh tham chiếu | Chưa có file gốc hoặc nguồn; dùng ảnh chỉ để đối chiếu bố cục, không cắt một phần ảnh chụp toàn trang đem làm asset |

## C. Video đề xuất sản xuất

### V01 — “Một lời mời mở ra câu chuyện”

- Nguồn: preview thật CL122, không thay tên/ngày. Vị trí: thẻ “Trải nghiệm hiệu ứng mở thiệp” trong vùng tính năng.
- Tệp đề nghị: `/media/lovea/opening-cl122.mp4`, poster `/media/lovea/opening-cl122-poster.webp`; bản gốc lưu cùng hồ sơ sản xuất.
- Khung 1080×1350 (4:5), 30fps, 10–12 giây, H.264; ngân sách tối đa 2,5MB cho bản web. Nếu không đạt độ nét ở mức này, giảm thời lượng trước khi tăng dung lượng.
- 0–2s: bìa đã tải xong ảnh/font, tên khách mời rõ; 2–5s: thao tác mở thật và chuyển cảnh đúng runtime; 5–9s: thông tin buổi lễ; 9–12s: khung album/lời mời. Dừng ở một hình đầy đủ, không nối vòng đột ngột.
- Không con trỏ đồ họa giả, tay/cú click mô phỏng, tự mở bìa trong code hoặc dựng hiệu ứng khác với sản phẩm. Quay thao tác thật; video chỉ là bản ghi minh chứng, không đổi logic mở thiệp.
- Không nhạc tự phát; bản không thoại là mặc định. Nếu thêm thoại cần phụ đề tiếng Việt và transcript.
- **Fallback hiện có**: nút “Xem hiệu ứng mở thiệp” mở `/template/thiep-cuoi-122/preview`, không gắn icon play vào ảnh không có video.

### V02 — “Tự thiết kế thiệp trong Lovea”

- Nguồn: editor thật mở từ thao tác chọn CL122; chỉ quay sau khi header/editor ở phạm vi video có thương hiệu phù hợp. Không quay một UI AI giả lập.
- Tệp đề nghị: `/media/lovea/editor-cl122.mp4`, poster `/media/lovea/editor-cl122-poster.webp`; khung 1920×1080, 24–30 giây, 30fps, ngân sách bản web 5MB.
- 0–5s: chọn mẫu từ kho; 5–12s: thay một nội dung demo bằng thao tác thật; 12–19s: đặt ảnh đã có quyền sử dụng; 19–25s: xem trước desktop/mobile; 25–30s: cho thấy vị trí hành động chia sẻ khi chức năng thực đã được xác nhận.
- Không gõ dữ liệu cá nhân thật, không hiển thị token/API key, không quay xuất bản thật chỉ để làm phim. Dùng bản nháp demo; phần chức năng chưa kiểm chứng thì kết thúc ở preview thay vì dựng bước “đã xuất bản”.
- Poster cần thể hiện editor + thiệp xem trước, không có ảnh cưới ngoại lai. CTA ngoài video vẫn là HTML.
- **Fallback hiện có**: ảnh editor IMG-06 sau khi chụp + nút “Chọn mẫu để thử thiết kế” đến `/mau-thiep`. Chưa có IMG-06 thì dùng ảnh bìa CL122 với nhãn “Xem mẫu trước khi thiết kế”.

## D. Brief ảnh vật liệu nếu cần tạo mới sau này

Không tạo ảnh bằng AI trong đợt phân tích. Nếu muốn một background cho hero, chỉ tạo phần vật liệu, không tạo người/UI/text:

> Chụp tĩnh vật thiệp cưới cao cấp: giấy ivory ấm, phong bì đỏ rượu vang #7A1027 với con dấu không có logo, vài cánh hoa trắng và vải lụa kem mềm. Ánh sáng tự nhiên từ phía trên bên trái, bóng có hướng nhẹ. Bố cục landscape 2400×1500; 45% bên trái sạch, nền đồng nhất để đặt chữ HTML. Đồ vật tập trung mép phải và dưới, chừa vùng giữa phải để lắp thiết bị bằng HTML. Không chữ, không tên người, không số, không logo, không watermark, không màn hình điện thoại/laptop, không người, không bàn tay. Không làm cánh hoa/đồ vật che vùng tiêu đề.

Tệp đích đề nghị `/media/lovea/ivory-stationery-background.webp`, PNG gốc giữ riêng. Asset này chỉ được dùng sau khi xem thật; fallback nền CSS màu ivory đã đủ để triển khai.

## E. Quy chuẩn sản xuất và nghiệm thu

1. Manifest phân biệt `available`/`needs-capture`/`needs-production`/`rejected`; file chưa có không được tham gia render như URL hợp lệ.
2. Hero dùng hai bản crop chủ động: desktop ưu tiên toàn cảnh thiết bị; mobile chỉ giữ một điện thoại và đủ tên/ngày, không thu nhỏ tất cả thiết bị đến mức không đọc được.
3. Ảnh bìa collection dùng `contain` trong nền giấy, giữ tên và nút trên bìa; phần tên/mã HTML cung cấp bản đọc rõ ngoài ảnh.
4. Chụp sau `document.fonts.ready` và decode ảnh; xem 100% ở mobile/desktop, kiểm tra watermark, chữ cũ, rìa ghép và gương mặt.
5. LCP hero mục tiêu ≤300KB cho biến thể được chọn; ảnh dưới fold mục tiêu 80–180KB/ảnh. Đây là ngân sách đề xuất, chưa phải kích thước các file có sẵn hoặc số đo hiệu năng.
6. Chỉ hero có `fetchpriority="high"`; dưới fold lazy-load; mọi ảnh có width/height hoặc aspect-ratio. Không tải byte video khi người xem chưa kích hoạt; `preload="none"` kết hợp chỉ gắn source sau thao tác.
7. Dùng button HTML cho media; Escape đóng, trả focus; không auto-play ở reduced-motion. Có thể dùng preview thật thay toàn bộ video mà vẫn đủ nội dung giới thiệu.
