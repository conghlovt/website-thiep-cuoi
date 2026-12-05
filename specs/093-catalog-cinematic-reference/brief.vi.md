# I. VAI TRÒ VÀ MỤC TIÊU

Bạn là Senior UI/UX Designer, Creative Director, Frontend Architect và Creative Developer chuyên xây dựng website SaaS cao cấp, Cinematic Website, Interactive Website và 3D Web Experience.

Hãy thiết kế lại phần đầu trang thư viện mẫu thiệp cưới online của thương hiệu **Lovea**, dựa trực tiếp trên hình ảnh tham chiếu được cung cấp.

## Yêu cầu bắt buộc

- Sử dụng ảnh tham chiếu làm nguồn thiết kế chính.
- Mục tiêu tái hiện giao diện pixel-perfect, gần nhất có thể với ảnh gốc.
- Không tự ý thay đổi bố cục, phong cách, màu sắc hoặc vị trí các thành phần.
- Không thiết kế lại theo phong cách dashboard SaaS thông thường.
- Không chỉ sử dụng màu sắc tương tự mà phải tái hiện cả chiều sâu không gian, vật liệu, ánh sáng, bóng đổ và cảm xúc điện ảnh.
- Không sử dụng toàn bộ ảnh tham chiếu làm một background duy nhất chứa cả chữ và nút bấm.
- Tách riêng các tài nguyên đồ họa, nội dung văn bản và thành phần tương tác.
- Tất cả chức năng tìm kiếm, phân loại, lọc và điều hướng phải hoạt động thực tế.
- Giữ nguyên các chức năng, API, dữ liệu mẫu thiệp và logic nghiệp vụ hiện có.
- Chỉ thay đổi khu vực giao diện tương ứng với ảnh tham chiếu, không làm ảnh hưởng các khu vực khác.

# II. ĐỊNH HƯỚNG NGHỆ THUẬT

Kết hợp các phong cách:

- Luxury Romantic.
- Dark Cinematic.
- Wedding Film Editorial.
- Photorealistic 3D Composition.
- Layered Visual Storytelling.
- Premium Wedding Stationery.
- Elegant Glassmorphism.
- Immersive Web Experience.

Giao diện phải mang cảm giác như đang xem poster mở đầu của một bộ phim tình yêu cao cấp.

Không gian có sự chuyển tiếp từ nền tối Burgundy ở phía trên sang nền Ivory sáng ở phía dưới.

Các yếu tố đặc trưng bao gồm:

- Vải nhung đỏ rượu vang.
- Phong thư cưới Burgundy.
- Dấu niêm phong bằng sáp vàng.
- Ảnh cưới in trên giấy mỹ thuật.
- Ruy băng Champagne.
- Hoa hồng đỏ.
- Hoa baby trắng.
- Dải phim điện ảnh.
- Ánh sáng vàng ấm chiếu chéo từ góc trên bên phải.
- Hiệu ứng bokeh và chiều sâu trường ảnh.
- Các vật thể được sắp xếp thành nhiều lớp không gian.

# III. DESIGN SYSTEM

## 1. Bảng màu

Sử dụng bảng màu gần nhất với hình ảnh tham chiếu:

| Token | Màu sắc đề xuất | Vai trò |
|---|---|---|
| Burgundy Deep | #490B15 | Nền tối |
| Burgundy Primary | #790C24 | Màu thương hiệu |
| Burgundy Accent | #A21C35 | Trạng thái tương tác |
| Wine Shadow | #260B10 | Vùng bóng tối |
| Champagne Gold | #D8B88A | Ánh sáng, chi tiết trang trí |
| Soft Gold | #F2D9AC | Tiêu đề nhấn mạnh |
| Ivory | #FFF8EF | Văn bản và nền sáng |
| Warm Cream | #F5E8DC | Nền danh mục |
| Blush Beige | #EAD5C6 | Màu chuyển tiếp |
| Dark Brown | #38221C | Văn bản trên nền sáng |

Các màu trên là giá trị khởi tạo. Khi triển khai, cần đối chiếu với ảnh tham chiếu và hiệu chỉnh để đạt độ tương đồng cao nhất.

Không sử dụng màu trắng lạnh, xanh dương, tím neon hoặc gradient công nghệ.

## 2. Typography

### Logo

- Logo Lovea sử dụng kiểu chữ Serif cao cấp.
- Màu Ivory.
- Biểu tượng trái tim nét mảnh đặt bên trái chữ Lovea.
- Giữ nguyên nhận diện thương hiệu hiện có.

### Tiêu đề Hero

Font đề xuất:

- Playfair Display Italic.
- Cormorant Garamond Italic.
- Hoặc font Serif tương đương có hỗ trợ đầy đủ tiếng Việt.

Đặc điểm:

- Chữ nghiêng thanh lịch.
- Tương phản nét thanh và nét đậm.
- Kích thước lớn.
- Khoảng cách dòng tương đối sát.
- Không sử dụng chữ đậm nặng.

Desktop tại kích thước ảnh tham chiếu:

- Font size: 64–72px.
- Font weight: 400–500.
- Line height: 1.02–1.12.
- Letter spacing: -1px đến -2px.

### Nội dung và thành phần UI

Sử dụng Be Vietnam Pro, Inter hoặc font Sans-serif tương đương.

- Navigation: 15–16px.
- Nội dung mô tả: 17–19px.
- Button: 15–16px.
- Danh mục: 14–16px.
- Bộ lọc: 14–15px.

Bảo đảm hiển thị chính xác toàn bộ dấu tiếng Việt.

# IV. KIẾN TRÚC BỐ CỤC TỔNG THỂ

Thiết kế dựa trên ảnh tham chiếu có tỷ lệ 2:1, kích thước 1728 × 864px.

Chia giao diện thành bốn khu vực:

1. Header trong suốt.
2. Cinematic Hero.
3. Thanh danh mục mẫu thiệp.
4. Thanh bộ lọc và số lượng kết quả.

Tất cả các khu vực phải có sự liên kết về hình ảnh.

Không tạo đường phân cách đột ngột giữa Hero và phần danh mục bên dưới.

Sử dụng container nội dung có chiều rộng khoảng 85–87% màn hình, căn giữa.

Tại desktop 1728px:

- Container chính: khoảng 1460–1500px.
- Header: khoảng 78–80px.
- Khu vực Hero: kết thúc khoảng tọa độ Y = 610px.
- Thanh danh mục: Y = 620–715px.
- Thanh bộ lọc: Y = 742–785px.
- Vùng chuyển tiếp trang trí: đến cuối màn hình tham chiếu.

Các thông số được phép hiệu chỉnh nhỏ khi cần để khớp ảnh gốc.

# V. HEADER

## 1. Bố cục

Header nằm chồng trên không gian Hero, không có nền trắng độc lập.

Chia thành ba khu vực:

### Bên trái

- Logo trái tim Lovea.
- Logo dạng SVG hoặc vector.
- Màu Ivory.
- Chiều cao logo khoảng 36–42px.

### Chính giữa

Menu gồm:

- Về Lovea.
- Mẫu thiệp.
- Bảng giá.
- Hỗ trợ.

Menu đang được chọn là “Mẫu thiệp”.

Trạng thái active:

- Nền Burgundy trong suốt.
- Bo góc dạng pill.
- Viền đỏ nhẹ.
- Ánh sáng viền mềm.
- Không sử dụng hiệu ứng phát sáng quá mạnh.

### Bên phải

Hai nút:

- Đăng nhập.
- Tạo thiệp ngay.

Nút Đăng nhập:

- Icon người dùng.
- Nền trong suốt hoặc Ivory mờ.
- Viền Burgundy mảnh.
- Bo góc 14–16px.

Nút Tạo thiệp ngay:

- Nền Burgundy gradient.
- Chữ Ivory.
- Icon ngôi sao lấp lánh bên trái.
- Icon mũi tên bên phải.
- Bóng đổ nhẹ.
- Bo góc 14–16px.

## 2. Hiệu ứng

- Header ở trạng thái đầu trang có nền trong suốt.
- Có đường viền ngang rất mảnh phía dưới.
- Khi cuộn xuống danh sách mẫu thiệp, có thể chuyển thành sticky header nền Ivory mờ để bảo đảm khả năng đọc.
- Không làm thay đổi chiều cao Header khi chuyển trạng thái gây layout shift.

# VI. CINEMATIC HERO SECTION

## 1. Bố cục chính

Sử dụng bố cục hai cột:

- Bên trái: khoảng 43–45%.
- Bên phải: khoảng 55–57%.

Bên trái chứa nội dung và chức năng tìm kiếm.

Bên phải chứa tổ hợp hình ảnh 3D điện ảnh.

Phần hình ảnh phải có khả năng tràn ra khỏi container thông thường, nhưng không được gây cuộn ngang.

## 2. Nội dung bên trái

### Eyebrow text

Hiển thị chính xác:

“THƯ VIỆN THIỆP CƯỚI LOVEA”

Đặc điểm:

- Viết hoa.
- Kích thước khoảng 13–14px.
- Letter spacing 3px.
- Màu Ivory.
- Có hai đường kẻ Champagne mảnh hai bên.

### Tiêu đề chính H1

Hiển thị chính xác hai dòng:

Khám phá mẫu  
thiệp cưới online

Dòng thứ nhất:

- Serif Italic.
- Màu Ivory.
- Kích thước lớn.

Dòng thứ hai:

- Serif Italic.
- Màu Champagne Gold sáng.
- Kích thước tương đương dòng thứ nhất.

Phía dưới tiêu đề có một nét uốn cong màu Champagne chạy từ trái sang phải, kết thúc bằng biểu tượng trái tim vẽ tay.

Sử dụng SVG riêng cho nét trang trí này.

Không đưa nét trang trí vào hình ảnh chứa tiêu đề.

### Nội dung mô tả

Hiển thị chính xác:

“Từ lãng mạn đến tối giản, tìm một thiết kế kể đúng câu chuyện tình yêu của hai bạn. Xem thiệp thật trước khi bắt đầu.”

Yêu cầu:

- Màu Ivory.
- Tối đa khoảng hai dòng ở desktop.
- Line height 1.5–1.6.
- Khoảng cách với tiêu đề 20–28px.
- Không đổ bóng chữ quá mạnh.

# VII. THANH TÌM KIẾM

Tái hiện chính xác thanh tìm kiếm lớn dạng pill trong ảnh.

## Cấu trúc

- Nền Ivory hoặc Champagne sáng.
- Viền sáng 1–2px.
- Bo góc hoàn toàn.
- Chiều cao khoảng 62–66px.
- Chiều rộng khoảng 620–640px tại viewport tham chiếu.
- Bóng đổ mềm.
- Có lớp ánh sáng nhẹ ở viền ngoài.

### Bên trái

Icon Search dạng outline, màu Burgundy.

### Input

Placeholder:

“Tên mẫu, phong cách, mã thiệp...”

Hỗ trợ tìm kiếm theo:

- Tên mẫu thiệp.
- Mã mẫu thiệp.
- Phong cách.
- Danh mục.
- Từ khóa có dấu và không dấu.

### Bên phải

Nút “Tìm kiếm”.

- Nền gradient Burgundy.
- Icon ngôi sao lấp lánh dạng outline.
- Chữ Ivory.
- Bo góc pill.
- Nằm bên trong thanh tìm kiếm.
- Chiều rộng khoảng 150–160px.
- Chiều cao khoảng 50–54px.

## Hành vi

- Nhấn Enter để tìm kiếm.
- Nhấn nút Tìm kiếm để thực hiện truy vấn.
- Có nút xóa nội dung khi input không rỗng.
- Có trạng thái focus rõ ràng.
- Không làm mất focus khi người dùng nhập.
- Không tải lại toàn bộ trang.
- Kết quả cập nhật đồng bộ với danh sách mẫu thiệp.
- Đồng bộ với các bộ lọc đang được chọn.
- Có thể sử dụng debounce cho tìm kiếm trực tiếp.
- Khi thực hiện tìm kiếm, cuộn đến danh sách kết quả một cách nhẹ nhàng nếu cần thiết.

# VIII. TÌM KIẾM NHANH

Đặt bên dưới thanh tìm kiếm.

Hiển thị:

“Tìm nhanh:”

Ba Quick Filter Chips:

1. Lãng mạn — icon trái tim.
2. Hoa — icon bông hoa.
3. Tối giản — icon các lớp hình học.

Phong cách:

- Nền nâu Champagne bán trong suốt.
- Viền Ivory mờ.
- Bo góc pill.
- Chữ trắng.
- Icon nét mảnh.
- Chiều cao khoảng 36–40px.
- Khoảng cách 12–16px.

Khi chọn một chip:

- Cập nhật bộ lọc tương ứng.
- Hiển thị trạng thái active.
- Cập nhật kết quả mẫu thiệp.
- Không tạo hiệu ứng làm giật bố cục.

# IX. TỔ HỢP HÌNH ẢNH CINEMATIC 3D BÊN PHẢI

Đây là khu vực quan trọng nhất về mặt thẩm mỹ.

Không sử dụng một hình ảnh cưới hình chữ nhật đơn giản.

Phải xây dựng một tổ hợp hình ảnh có nhiều lớp vật thể tương tự ảnh tham chiếu.

## Layer 01 — Background

- Nền Burgundy đậm và nâu ấm.
- Chuyển dần sang Champagne ở phía phải.
- Ánh sáng chiếu từ góc trên bên phải.
- Không gian tối ở bên trái để bảo đảm chữ dễ đọc.

## Layer 02 — Rèm nhung đỏ

- Rèm nhung Burgundy lớn ở phía trái.
- Có nếp gấp mềm mại.
- Có vùng tối tự nhiên.
- Tạo cảm giác như sân khấu mở đầu của một bộ phim.

## Layer 03 — Ánh sáng điện ảnh

- Tia sáng Champagne chiếu chéo từ góc trên bên phải.
- Ánh sáng có độ khuếch tán.
- Có bokeh nhẹ.
- Có một lượng nhỏ hạt bụi ánh sáng.
- Không sử dụng lens flare quá mạnh.

## Layer 04 — Thiệp giấy Ivory phía sau

- Một tấm thiệp cưới màu Ivory.
- Có texture giấy mỹ thuật.
- Chữ viết tay màu vàng Champagne.
- Hiển thị nội dung trang trí “Our Wedding”.
- Đặt phía sau ảnh cưới và lệch về bên phải.
- Góc nghiêng nhẹ theo phối cảnh.

## Layer 05 — Ảnh cưới chính

Ảnh cưới gồm:

- Cô dâu và chú rể người châu Á.
- Chú rể mặc vest màu Beige hoặc Ivory.
- Cô dâu mặc váy cưới trắng.
- Hai người nhìn nhau.
- Bối cảnh lễ cưới ngoài trời.
- Hoa trắng và cây xanh.
- Ánh sáng tự nhiên vàng ấm.
- Phong cách Wedding Photography cao cấp.

Ảnh được in trên giấy mỹ thuật:

- Khung giấy Ivory.
- Mép giấy có texture nhẹ.
- Không sử dụng khung ảnh nhựa.
- Nghiêng nhẹ theo chiều kim đồng hồ.
- Bóng đổ chân thực.
- Đặt ở trung tâm tổ hợp hình ảnh bên phải.

Sử dụng ảnh tham chiếu hoặc tài nguyên ảnh gốc nếu có sẵn.

## Layer 06 — Phong thư Burgundy

Phong thư chiếm phần trước và phía dưới ảnh cưới.

Yêu cầu:

- Giấy Burgundy cao cấp.
- Texture giấy thực tế.
- Nếp gấp phong thư rõ ràng.
- Ảnh cưới nhô ra khỏi phong thư.
- Có chiều sâu giữa ảnh và phong thư.
- Phong thư không che các khuôn mặt trong ảnh.

## Layer 07 — Dấu sáp vàng

Đặt ở giữa phần trước phong thư.

- Hình tròn.
- Màu vàng Champagne.
- Có biểu tượng trái tim dập nổi.
- Chất liệu sáp ánh kim.
- Ánh sáng và bóng đổ tự nhiên.
- Không biến thành huy hiệu kim loại quá bóng.

## Layer 08 — Ruy băng Champagne

- Ruy băng lụa mềm.
- Uốn lượn qua phần trước của phong thư.
- Có một phần ruy băng đi sang bên trái.
- Một phần kéo dài sang bên phải.
- Chất liệu satin có độ phản chiếu ánh sáng nhẹ.
- Không che nội dung tìm kiếm.

## Layer 09 — Hoa trang trí

Sử dụng:

- Hoa baby trắng phía sau ảnh.
- Hoa hồng đỏ ở cạnh phải.
- Hoa trắng và cành lá ở tiền cảnh.
- Một vài cánh hoa đỏ ở phía trái.

Các lớp hoa phải có độ sắc nét khác nhau để tạo chiều sâu trường ảnh.

## Layer 10 — Foreground Blur

- Hoa và vật thể mờ nhẹ ở sát các cạnh màn hình.
- Tạo cảm giác camera đang quan sát một cảnh vật thật.
- Không làm mờ chữ hoặc nút bấm.

## Layer 11 — Dải phim điện ảnh

Đặt ở góc dưới bên trái.

- Filmstrip màu nâu Champagne.
- Có các khung hình nhỏ chứa ảnh cưới.
- Dải phim cong nhẹ.
- Một phần nằm ngoài vùng hiển thị.
- Kéo dài hướng vào khu vực nội dung dưới Hero.
- Không cản trở thao tác bộ lọc.

## Layer 12 — Chuyển tiếp nền

Phía dưới Hero phải có lớp chuyển tiếp từ Burgundy tối sang Ivory sáng.

Sử dụng:

- Gradient mềm.
- Lớp vải hoặc giấy lụa màu Champagne.
- Các đường cong nhẹ.
- Lớp ánh sáng trắng ấm.

Không tạo điểm cắt ngang đột ngột.

# X. SƠ ĐỒ Z-INDEX

Thiết lập thứ tự hiển thị rõ ràng.

| Layer | Z-index đề xuất |
|---|---:|
| Cinematic Background | 0 |
| Velvet Curtain | 1 |
| Ambient Light | 2 |
| Background Flowers | 3 |
| Rear Invitation Card | 4 |
| Wedding Photograph | 5 |
| Burgundy Envelope | 6 |
| Wax Seal | 7 |
| Foreground Flowers | 8 |
| Silk Ribbon | 9 |
| Foreground Blur | 10 |
| Filmstrip | 11 |
| Hero Content | 20 |
| Search Controls | 25 |
| Category Navigation | 30 |
| Header | 40 |
| Dropdown Overlay | 50 |

Các lớp trang trí phải sử dụng pointer-events: none để không chặn tương tác.

Không áp dụng transform lên container của dropdown nếu làm sai vị trí popup.

# XI. THANH DANH MỤC MẪU THIỆP

Tái hiện thanh danh mục dạng floating glass panel như ảnh tham chiếu.

## 1. Container

- Chiều rộng gần bằng container chính.
- Nền Ivory bán trong suốt.
- Backdrop blur nhẹ.
- Viền trắng mảnh.
- Border radius: 26–30px.
- Padding: khoảng 10–12px.
- Chiều cao: khoảng 92–96px.
- Bóng đổ mềm.
- Đặt tại khu vực chuyển tiếp giữa Hero và nền sáng.

## 2. Danh mục

Giữ nguyên 8 danh mục:

| Danh mục | Icon |
|---|---|
| Tất cả | Grid 2 × 2 |
| Lãng mạn & Thanh lịch | Heart |
| Hoa lá & Thiên nhiên | Flower |
| Minh họa & Chibi | Sparkles |
| Hiện đại & Tạp chí | Layers |
| Sang trọng & Hoàng gia | Crown |
| Truyền thống & Á Đông | Oriental Fan |
| Tối giản & Đen trắng | Moon |

Mỗi danh mục có:

- Icon phía trên.
- Tên danh mục phía dưới.
- Căn giữa.
- Có thể xuống hai dòng giống ảnh tham chiếu.
- Đường phân cách dọc mảnh giữa các mục.

## 3. Trạng thái active

Danh mục “Tất cả” được chọn mặc định.

- Nền gradient Burgundy đậm.
- Icon và chữ Ivory.
- Bo góc 16–20px.
- Chiều cao khoảng 74–76px.
- Bóng đổ nhẹ.

## 4. Trạng thái hover

- Nền Burgundy có opacity thấp.
- Icon chuyển màu nhẹ.
- Có hiệu ứng nâng nhẹ tối đa 2px.
- Không thay đổi kích thước làm ảnh hưởng các mục xung quanh.

## 5. Hành vi

- Click danh mục để lọc mẫu thiệp.
- Active state cập nhật đồng bộ.
- Giữ nguyên các bộ lọc hợp lệ khác.
- Khi thay đổi danh mục, đưa phân trang về trang đầu.
- Đồng bộ trạng thái với URL query parameters nếu kiến trúc dự án hỗ trợ.
- Không tạo một thanh danh mục khác trùng lặp phía dưới.

# XII. THANH BỘ LỌC

Nằm ngay bên dưới thanh danh mục.

Bố cục ngang trên desktop, gồm:

- Icon bộ lọc.
- Màu sắc.
- Hiệu ứng.
- Sắp xếp.
- Tổng số mẫu thiệp.

## 1. Bộ lọc màu sắc

Label: “Màu sắc”.

Giá trị mặc định: “Tất cả”.

Danh sách tùy chọn phải lấy từ dữ liệu màu sắc hoặc metadata thực tế của mẫu thiệp.

## 2. Bộ lọc hiệu ứng

Label: “Hiệu ứng”.

Giá trị mặc định: “Tất cả”.

Có thể hỗ trợ các loại hiệu ứng sau nếu dữ liệu hiện có cho phép:

- Mở phong thư.
- Lật trang.
- 3D.
- Cinematic.
- Parallax.
- Scroll Reveal.
- Zoom.
- Auto Scroll.
- Hiệu ứng chuyển cảnh.

Không tạo giá trị bộ lọc không tương ứng với mẫu thiệp thực tế.

## 3. Sắp xếp

Label: “Sắp xếp”.

Giá trị mặc định: “Phổ biến nhất”.

Các lựa chọn có thể bao gồm:

- Phổ biến nhất.
- Mới nhất.
- Giá thấp đến cao.
- Giá cao đến thấp.
- Tên A–Z.

Chỉ hiển thị các tùy chọn có dữ liệu và logic xử lý tương ứng.

## 4. Tổng số mẫu thiệp

Hiển thị:

“Có 157 mẫu thiệp”

Trong đó:

- Icon Layers nằm bên trái.
- Số 157 sử dụng font weight 600–700.
- Màu Burgundy.

157 là số lượng xuất hiện trong ảnh tham chiếu. Khi triển khai, phải lấy số lượng thực tế từ dữ liệu hoặc API, không hard-code.

## 5. Phong cách Dropdown

- Nền Ivory sáng.
- Viền Champagne nhẹ.
- Bo góc 12–14px.
- Chiều cao khoảng 42–44px.
- Icon Chevron Down nhỏ.
- Không có shadow quá lớn.
- Focus state rõ ràng.
- Dropdown không bị che bởi các lớp hình ảnh Hero.

# XIII. HỆ THỐNG ANIMATION

Mục tiêu là bổ sung cảm giác điện ảnh cho thiết kế tĩnh mà không thay đổi bố cục gốc.

## 1. Entrance Animation

Khi trang được mở:

| Thành phần | Hiệu ứng | Thời lượng đề xuất |
|---|---|---:|
| Background | Fade In | 800ms |
| Logo và Header | Fade Down nhẹ | 450ms |
| Eyebrow | Fade Up | 450ms |
| H1 dòng 1 | Mask Reveal | 700ms |
| H1 dòng 2 | Mask Reveal | 800ms |
| Nét trái tim | SVG Draw | 900ms |
| Nội dung mô tả | Fade Up | 500ms |
| Search Bar | Fade Up | 500ms |
| Quick Chips | Stagger Reveal | 400ms |
| Ảnh cưới | Fade + Scale nhẹ | 1000ms |
| Phong thư | Fade + Translate nhẹ | 900ms |
| Hoa và ruy băng | Soft Reveal | 1000ms |
| Thanh danh mục | Fade Up | 500ms |
| Bộ lọc | Fade In | 400ms |

Không bắt người dùng chờ animation kết thúc mới được thao tác.

## 2. Parallax nhiều lớp

Áp dụng cho các lớp trang trí bên phải:

- Background: chuyển động rất nhẹ.
- Thiệp phía sau: chuyển động nhẹ.
- Ảnh cưới: chuyển động trung bình.
- Phong thư: chuyển động nhẹ.
- Hoa tiền cảnh: chuyển động lớn hơn.
- Ruy băng: chuyển động mềm mại.

Biên độ desktop đề xuất:

- Translate X: 2–12px.
- Translate Y: 2–10px.
- Rotate: tối đa 1–2 độ.

Không áp dụng parallax lên text, search bar, button và dropdown.

## 3. Ánh sáng

- Ánh sáng góc phải có hiệu ứng thay đổi độ sáng rất nhẹ.
- Bokeh di chuyển chậm.
- Không nhấp nháy.
- Không sử dụng ánh sáng chạy liên tục quá mạnh.

## 4. Hiệu ứng khi cuộn

Khi người dùng cuộn xuống:

- Các lớp hình ảnh Hero có thể dịch chuyển ở tốc độ khác nhau.
- Không gian chuyển dần từ tối sang sáng.
- Dải phim và hoa tiền cảnh tạo cảm giác chiều sâu.
- Thanh danh mục và bộ lọc tiếp tục xuất hiện tự nhiên.
- Không khóa cuộn trang.
- Không sử dụng scroll hijacking.
- Không ép người dùng xem hết animation.
- Không tạo hiệu ứng khiến cuộn trang bị khựng hoặc giật.

## 5. Motion Accessibility

- Hỗ trợ prefers-reduced-motion.
- Tắt parallax và chuyển động liên tục nếu người dùng yêu cầu giảm chuyển động.
- Tạm dừng animation trang trí khi Hero ra khỏi viewport.
- Giữ nguyên nội dung và chức năng khi animation bị vô hiệu hóa.

# XIV. RESPONSIVE DESIGN

## Desktop — từ 1440px

- Giữ nguyên bố cục hai cột theo ảnh.
- Hero dạng full-width cinematic.
- Hiển thị đủ tám danh mục trên một hàng.
- Bộ lọc nằm ngang.
- Giữ đầy đủ các lớp trang trí chính.

## Laptop — 1024px đến 1439px

- Giảm kích thước tiêu đề và hình ảnh theo tỷ lệ.
- Thu gọn khoảng cách Header.
- Giữ nguyên cấu trúc hai cột nếu đủ không gian.
- Không để ảnh chồng lên ô tìm kiếm.
- Có thể cho thanh danh mục cuộn ngang khi thiếu chiều rộng.

## Tablet — 768px đến 1023px

- Điều chỉnh tỷ lệ hai cột hoặc chuyển bố cục dọc khi cần.
- Giảm số lượng vật thể trang trí.
- Thanh danh mục cuộn ngang.
- Bộ lọc được chia thành các nhóm vừa màn hình.

## Mobile — dưới 768px

Thiết kế phiên bản riêng, không chỉ thu nhỏ toàn bộ desktop.

Thứ tự:

1. Header mobile.
2. Eyebrow.
3. Tiêu đề.
4. Mô tả.
5. Thanh tìm kiếm.
6. Tìm kiếm nhanh.
7. Tổ hợp ảnh cưới cinematic.
8. Danh mục cuộn ngang.
9. Bộ lọc.
10. Danh sách mẫu thiệp.

Yêu cầu:

- Header có logo và menu hamburger.
- Giữ nút Tạo thiệp ngay nếu đủ không gian.
- H1 khoảng 34–42px.
- Nội dung căn giữa hoặc căn trái phù hợp.
- Tất cả thành phần tương tác có vùng chạm tối thiểu 44px.
- Không có horizontal overflow ngoài vùng carousel danh mục.
- Bộ lọc có thể mở dưới dạng Bottom Sheet.
- Giảm số lớp animation.
- Không phụ thuộc vào hover.
- Không sử dụng hiệu ứng chuyển động theo con trỏ chuột trên điện thoại.

# XV. DANH SÁCH TÀI NGUYÊN HÌNH ẢNH

Ưu tiên sử dụng tài nguyên có sẵn hoặc tách từ ảnh tham chiếu nếu bảo đảm chất lượng.

Tài nguyên cần có:

| File | Nội dung |
|---|---|
| cinematic-background.webp | Nền điện ảnh Burgundy và Champagne |
| velvet-curtain.webp | Rèm nhung đỏ |
| wedding-couple.webp | Ảnh cô dâu chú rể |
| wedding-photo-frame.webp | Khung giấy ảnh cưới |
| rear-invitation.webp | Thiệp giấy Ivory |
| burgundy-envelope.webp | Phong thư đỏ |
| golden-wax-seal.webp | Dấu sáp vàng |
| champagne-ribbon.webp | Ruy băng lụa |
| red-rose.webp | Hoa hồng đỏ |
| babys-breath.webp | Hoa baby trắng |
| foreground-flowers.webp | Hoa tiền cảnh |
| cinematic-filmstrip.webp | Dải phim ảnh cưới |
| floating-petals.webp | Cánh hoa |
| heart-flourish.svg | Nét trang trí trái tim |
| champagne-light.webp | Ánh sáng trang trí |

Các vật thể cần tách lớp sử dụng WebP hoặc PNG hỗ trợ nền trong suốt.

Không tạo ảnh chứa sẵn các nội dung sau:

- Logo.
- Navigation.
- Tiêu đề.
- Nội dung mô tả.
- Thanh tìm kiếm.
- Button.
- Danh mục.
- Bộ lọc.

Những thành phần này phải được dựng bằng HTML, CSS hoặc SVG thích hợp.

Nếu không có đầy đủ tài nguyên tách lớp chất lượng cao, có thể dùng một ảnh tổ hợp cinematic riêng cho các vật thể bên phải, đồng thời giữ toàn bộ UI dưới dạng thành phần tương tác độc lập.

# XVI. PROMPT TẠO TÀI NGUYÊN CINEMATIC HERO

Create a photorealistic luxury romantic wedding stationery composition for a premium Vietnamese wedding invitation website.

Ultra-wide cinematic composition, 2:1 aspect ratio, dark burgundy velvet curtains on the left, warm champagne golden sunlight entering diagonally from the upper right, realistic Asian bride and groom wedding photograph printed on elegant ivory textured paper with deckled edges, groom wearing a beige formal wedding suit, bride wearing a beautiful white wedding gown, romantic outdoor wedding ceremony with white flowers and greenery.

The photograph emerges from a luxurious deep burgundy paper envelope with realistic folded edges and a golden heart-shaped embossed wax seal. Behind the photograph is an elegant ivory wedding invitation card with subtle handwritten gold calligraphy.

Champagne silk ribbons flowing naturally around the envelope, deep red roses on the right, delicate white baby's breath flowers, softly blurred foreground flowers, romantic cinematic depth of field, delicate floating petals, soft bokeh, subtle film grain, realistic volumetric lighting, physically believable materials, premium wedding photography, elegant luxury stationery art direction.

Add a curved vintage wedding filmstrip at the lower-left edge. Create a smooth transition from the dark wine-colored cinematic upper background to soft luminous ivory and champagne tones at the bottom.

Keep the left 43 percent of the composition visually quiet, dark and spacious for HTML typography and interactive controls.

Place the main wedding stationery composition on the right 57 percent of the canvas.

High-end cinematic art direction, elegant emotional storytelling, realistic paper textures, realistic silk, atmospheric lighting, sophisticated composition, warm natural colors, highly detailed, premium editorial advertising photography.

No interface elements, no buttons, no navigation, no search bar, no website headline, no watermark, no extra logos, no artificial plastic materials, no oversaturated colors, no excessive glitter, no cartoon rendering.

# XVII. KIẾN TRÚC FRONTEND

Sử dụng công nghệ hiện có của dự án. Nếu dự án sử dụng ReactJS và TypeScript, tổ chức component theo hướng sau:

TemplateGalleryPage
- CinematicHeader
  - BrandLogo
  - DesktopNavigation
  - MobileNavigation
  - AuthActions
- CinematicHero
  - CinematicBackground
  - AmbientLighting
  - DecorativeLayers
  - HeroContent
    - HeroEyebrow
    - HeroHeading
    - HeartFlourish
    - HeroDescription
    - TemplateSearch
    - QuickFilters
  - WeddingScene
    - RearInvitation
    - WeddingPhoto
    - BurgundyEnvelope
    - WaxSeal
    - SilkRibbon
    - FloralLayers
  - CinematicFilmstrip
  - HeroTransition
- TemplateCategoryNavigation
  - CategoryItem
- TemplateFilterBar
  - ColorFilter
  - AnimationFilter
  - SortSelector
  - ResultCount
- ExistingTemplateGrid
- ExistingPagination

Tách riêng:

- UI Components.
- Design Tokens.
- Animation Configuration.
- Filter State.
- Search State.
- Template Data.
- Responsive Styles.

Không viết toàn bộ giao diện và logic vào một component duy nhất.

Không thay đổi framework hoặc tái cấu trúc toàn bộ dự án chỉ để triển khai phần giao diện này.

# XVIII. TỐI ƯU HIỆU NĂNG

Ưu tiên CSS Transform, Opacity, SVG và các lớp ảnh được tối ưu.

Không bắt buộc sử dụng Three.js hoặc WebGL vì hiệu ứng chiều sâu trong ảnh có thể tái hiện bằng CSS 2.5D.

Yêu cầu:

- Tối ưu ảnh WebP hoặc AVIF.
- Cung cấp responsive image sizes.
- Ưu tiên tải tài nguyên Hero quan trọng.
- Không lazy load hình ảnh chính nếu đó là phần tử LCP.
- Lazy load ảnh mẫu thiệp nằm ngoài viewport.
- Khai báo kích thước ảnh để tránh layout shift.
- Không sử dụng nhiều thư viện animation trùng chức năng.
- Không cập nhật React State theo từng frame animation.
- Sử dụng requestAnimationFrame khi cần thiết.
- Hạn chế backdrop-filter diện tích lớn.
- Không animate liên tục box-shadow, width, height, top hoặc left.
- Tạm dừng chuyển động ngoài viewport.
- Không làm ảnh hưởng đến hiệu ứng của từng mẫu thiệp hiện có.

Mục tiêu hiệu năng:

- LCP ≤ 2.5 giây.
- CLS ≤ 0.1.
- INP ≤ 200ms.
- Hướng tới 60 FPS trên thiết bị phù hợp.
- Không có hiện tượng giật khi chuyển từ Hero xuống danh sách mẫu thiệp.

# XIX. SEO VÀ ACCESSIBILITY

- Chỉ sử dụng một H1 chính: “Khám phá mẫu thiệp cưới online”.
- Nội dung tiêu đề và mô tả phải tồn tại dưới dạng văn bản HTML.
- Sử dụng semantic HTML.
- Logo có accessible name.
- Search input có label phù hợp.
- Các danh mục có active state dễ nhận biết.
- Dropdown sử dụng được bằng bàn phím.
- Focus state rõ ràng.
- Icon trang trí sử dụng aria-hidden.
- Hình ảnh có alt phù hợp hoặc alt rỗng nếu chỉ mang tính trang trí.
- Bảo đảm độ tương phản chữ trên nền tối và nền sáng.
- Không đánh đổi khả năng sử dụng để lấy hiệu ứng hình ảnh.

# XX. QUY TRÌNH TRIỂN KHAI

Bước 1: Kiểm tra cấu trúc source code hiện tại.

Bước 2: Xác định component Header, Hero, Search, Category, Filter và Template Grid hiện có.

Bước 3: Kiểm tra design tokens và tài nguyên hình ảnh đang được sử dụng.

Bước 4: Kiểm tra tài liệu ai-design-vault nếu đã được tích hợp vào dự án, áp dụng hướng dẫn phù hợp mà không làm thay đổi thiết kế tham chiếu.

Bước 5: Đối chiếu ảnh tham chiếu theo từng khu vực và từng layer.

Bước 6: Chuẩn bị tài nguyên hình ảnh còn thiếu.

Bước 7: Dựng bố cục desktop tĩnh trước.

Bước 8: Hiệu chỉnh typography, màu sắc, kích thước, tỷ lệ và vị trí.

Bước 9: Kết nối lại chức năng tìm kiếm, danh mục và bộ lọc hiện có.

Bước 10: Triển khai responsive tablet và mobile.

Bước 11: Bổ sung animation theo từng layer.

Bước 12: Kiểm tra hiệu năng, accessibility và chức năng.

Bước 13: Chụp screenshot tại kích thước 1728 × 864px.

Bước 14: So sánh screenshot với ảnh tham chiếu, sử dụng overlay hoặc visual diff nếu có công cụ hỗ trợ.

Bước 15: Tiếp tục hiệu chỉnh các điểm khác biệt trước khi hoàn thành.

# XXI. NHỮNG ĐIỀU TUYỆT ĐỐI KHÔNG ĐƯỢC LÀM

- Không đổi sang Hero nền trắng đơn giản.
- Không thay ảnh cưới thành mockup điện thoại.
- Không thay phong thư bằng các card SaaS.
- Không bỏ dấu sáp vàng.
- Không bỏ ruy băng Champagne.
- Không bỏ dải phim điện ảnh.
- Không bỏ ánh sáng cinematic.
- Không bỏ chiều sâu nhiều lớp.
- Không thay đổi thứ tự danh mục.
- Không tự ý thêm các section không có trong ảnh.
- Không tạo gradient neon.
- Không sử dụng quá nhiều hiệu ứng phát sáng.
- Không làm chữ bị che khuất bởi vật thể trang trí.
- Không hard-code số lượng mẫu thiệp.
- Không tạo UI giả không có chức năng.
- Không làm mất animation của các mẫu thiệp hiện tại.
- Không sử dụng screenshot toàn bộ giao diện để giả lập một website.
- Không thay đổi các trang khác ngoài phạm vi yêu cầu.

# XXII. TIÊU CHÍ NGHIỆM THU

Chỉ hoàn thành khi bảo đảm:

- Bố cục desktop tái hiện sát ảnh tham chiếu.
- Header trong suốt hòa vào Hero.
- Tiêu đề hai dòng đúng typography.
- Màu sắc Burgundy, Ivory và Champagne đúng tinh thần hình ảnh.
- Ánh sáng từ góc trên bên phải.
- Ảnh cưới nằm trong tổ hợp phong thư Burgundy.
- Thiệp phía sau, dấu sáp, hoa và ruy băng đầy đủ.
- Dải phim xuất hiện ở góc dưới bên trái.
- Nền chuyển từ tối sang sáng tự nhiên.
- Thanh danh mục có đầy đủ tám lựa chọn.
- Bộ lọc và số lượng mẫu hiển thị đúng.
- Các chức năng thực sự hoạt động.
- Desktop, Tablet, Mobile đều sử dụng tốt.
- Animation mượt mà, không gây xung đột với cuộn trang.
- Không có lỗi console.
- Không phát sinh lỗi trong các chức năng hiện có.

Kết quả cuối cùng phải là một giao diện thư viện thiệp cưới mang phong cách điện ảnh cao cấp, lãng mạn, có chiều sâu không gian và tái hiện trung thực nhất hình ảnh tham chiếu, đồng thời đủ chất lượng để triển khai trên website Lovea thực tế.