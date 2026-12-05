# MASTER PROMPT — LOVEA ABOUT PAGE
## PIXEL-PERFECT DESIGN & FRONTEND IMPLEMENTATION

# 1. Vai trò và nhiệm vụ

Bạn là Senior UI/UX Designer, Creative Director, Frontend Architect và Creative Developer chuyên thiết kế website SaaS, Luxury Website, Cinematic Website và Interactive Website.

Nhiệm vụ của bạn là thiết kế lại trang giới thiệu thương hiệu Lovea tại đường dẫn `/ve-lovea`, dựa trực tiếp trên ảnh tham chiếu được cung cấp.

Mục tiêu là tái hiện giao diện giống ảnh tham chiếu ở mức cao nhất có thể, hướng đến Pixel Perfect Design.

## Yêu cầu bắt buộc

- Giữ nguyên bố cục tổng thể trong ảnh.
- Giữ nguyên thứ tự tất cả các section.
- Giữ nguyên nội dung tiếng Việt.
- Tái hiện chính xác tỷ lệ, kích thước, khoảng cách và vị trí các thành phần.
- Tái hiện màu sắc, chất liệu, ánh sáng, hình ảnh và chiều sâu không gian.
- Không tự ý thêm, xóa hoặc thay đổi nội dung.
- Không thiết kế thành một landing page SaaS thông thường.
- Không thay đổi phong cách thiết kế.
- Không sử dụng toàn bộ screenshot làm ảnh nền website.
- Các thành phần chữ, nút bấm, menu và đường dẫn phải được triển khai bằng HTML, CSS và component thực tế.
- Sử dụng lại hệ thống routing, authentication, component và logic hiện có của dự án.
- Không làm ảnh hưởng đến những trang khác.

# 2. Phong cách thiết kế tổng thể

Kết hợp các phong cách sau:

- Luxury Romantic.
- Dark Cinematic.
- Wedding Editorial.
- Premium Wedding Stationery.
- Photorealistic 2.5D.
- Layered Visual Storytelling.
- Elegant Minimalism.
- Soft Organic Design.

Toàn bộ website phải tạo cảm giác như một cuốn tạp chí cưới cao cấp kết hợp với không gian mở đầu của một bộ phim tình yêu.

Khu vực đầu trang sử dụng nền Burgundy đậm, rèm nhung, ánh sáng Champagne và tổ hợp phong thư cưới nhiều lớp.

Các khu vực nội dung bên dưới sử dụng nền Ivory ấm, khoảng trắng hợp lý, typography thanh lịch và các hình ảnh chân thực.

Khu vực CTA cuối trang trở lại nền Burgundy để tạo sự kết nối với Hero đầu trang.

# 3. Kích thước và cấu trúc ảnh tham chiếu

Ảnh tham chiếu có kích thước 1024 × 1536px.

Sử dụng kích thước này làm chuẩn kiểm tra thiết kế ban đầu, sau đó mở rộng responsive cho màn hình Desktop, Laptop, Tablet và Mobile.

| Section | Vị trí Y tham chiếu | Chiều cao tương đối |
|---|---:|---:|
| Header | 0–60px | 60px |
| Cinematic Hero | 60–390px | 330px |
| Giới thiệu Lovea | 390–590px | 200px |
| Điều Lovea hướng đến | 590–765px | 175px |
| Lovea đồng hành cùng ai | 765–1025px | 260px |
| Giới thiệu trình tạo thiệp | 1025–1265px | 240px |
| Final CTA | 1265–1404px | 139px |
| Footer | 1404–1536px | 132px |

Các tọa độ là số đo gần đúng từ ảnh tham chiếu, không phải kích thước cố định bắt buộc cho mọi thiết bị.

Container nội dung chiếm khoảng 89–90% chiều rộng màn hình.

Không kéo giãn giao diện bằng CSS scale toàn bộ trang.

# 4. Design System

## 4.1. Bảng màu

| Design Token | Mã màu | Vai trò |
|---|---|---|
| Burgundy Dark | #3B050E | Nền Hero |
| Burgundy Deep | #43090F | Nền điện ảnh |
| Burgundy Primary | #78041E | Nút bấm chính |
| Burgundy CTA | #640616 | CTA cuối trang |
| Wine Red | #8C1230 | Tiêu đề và icon |
| Champagne | #F2D6AC | Tiêu đề trên nền tối |
| Gold | #C5A16E | Chi tiết trang trí |
| Ivory | #FCF0E6 | Nền chính |
| Warm Ivory | #FFF0E5 | Nền section |
| Soft Blush | #F5E4D9 | Nền card |
| Warm Beige | #EACEBA | Chuyển tiếp và đường viền |
| Dark Brown | #382722 | Văn bản |
| Muted Brown | #69544C | Văn bản phụ |
| White Cream | #FFF9F2 | Chữ trên nền tối |

Các giá trị được lấy mẫu hoặc ước lượng từ ảnh tham chiếu. Cần hiệu chỉnh sau khi đối chiếu screenshot thực tế.

Không sử dụng màu trắng lạnh, màu hồng neon, màu xanh công nghệ hoặc gradient tím.

## 4.2. Typography

### Logo Lovea

- Sử dụng logo thương hiệu hiện có.
- Biểu tượng trái tim nét mảnh bên trái.
- Wordmark Serif thanh lịch.
- Màu Champagne trên nền tối.
- Màu Burgundy trên nền sáng.

### Tiêu đề Hero

Ưu tiên font:

- Playfair Display Italic.
- Cormorant Garamond Italic.
- Hoặc font Serif có đặc điểm tương đương và hỗ trợ tiếng Việt đầy đủ.

Thông số tại viewport tham chiếu 1024px:

- Font size: 54–60px.
- Font weight: 400–500.
- Font style: italic.
- Line height: 1.02–1.10.
- Letter spacing: -0.8px đến -1.5px.

### Tiêu đề Section

- Serif thanh lịch.
- Màu Burgundy.
- Font size tại viewport tham chiếu: 26–32px.
- Font weight: 500–600.
- Line height: 1.2–1.35.

### Nội dung mô tả

Sử dụng Inter hoặc Be Vietnam Pro với đầy đủ dấu tiếng Việt.

- Font size tại viewport tham chiếu: 12–14px.
- Line height: 1.55–1.7.
- Font weight: 400.
- Màu nâu đậm hoặc nâu xám.

Khi triển khai desktop lớn và mobile, điều chỉnh kích thước chữ để đảm bảo dễ đọc.

### Button

- Sans-serif.
- Font weight: 500–600.
- Bo góc pill.
- Không sử dụng chữ in hoa toàn bộ.
- Chiều cao nút trên website thực tế tối thiểu khoảng 40–44px.

# 5. Section 01 — Header

## 5.1. Bố cục

Header nằm trên cùng và hòa vào nền Hero.

Không tạo một thanh Header màu trắng độc lập.

Chia thành ba nhóm:

### Bên trái

Logo trái tim và chữ Lovea.

Vị trí trong ảnh tham chiếu:

- X khoảng 64px.
- Y khoảng 20px.
- Chiều rộng khoảng 103px.

### Chính giữa

Menu điều hướng:

- Về Lovea.
- Mẫu thiệp.
- Bảng giá.
- Hỗ trợ.

Trạng thái active là “Về Lovea”.

Menu active sử dụng:

- Nền Burgundy sáng hơn nền chính.
- Bo góc pill.
- Viền Champagne mờ.
- Chữ màu Ivory.
- Bóng đổ nhẹ.

Các menu còn lại chỉ hiển thị chữ, không có nền riêng.

### Bên phải

Hai nút:

- Đăng nhập.
- Tạo thiệp ngay →.

Nút Đăng nhập:

- Icon người dùng.
- Nền trong suốt.
- Viền Champagne sáng.
- Chữ Ivory.

Nút Tạo thiệp ngay:

- Icon Sparkles.
- Nền Burgundy.
- Chữ Ivory.
- Mũi tên sang phải.

Header có đường phân cách ngang rất mảnh phía dưới.

## 5.2. Hành vi

- Logo điều hướng về trang chủ.
- Menu sử dụng routing thực tế của dự án.
- Trạng thái active dựa trên URL.
- Đăng nhập mở luồng xác thực hiện có.
- Tạo thiệp ngay điều hướng vào luồng tạo thiệp hiện có.
- Không thay thế toàn bộ Header dùng chung của website nếu chỉ cần thay đổi biến thể giao diện dành cho trang giới thiệu.

# 6. Section 02 — Cinematic Hero

Đây là khu vực quan trọng nhất của trang.

## 6.1. Bố cục chính

Hero dạng full-width, chia thành hai khu vực:

- Bên trái: khoảng 43–45%.
- Bên phải: khoảng 55–57%.

Chiều cao tổng thể Header và Hero khoảng 390px tại viewport 1024px.

Tại desktop lớn, tăng kích thước theo tỷ lệ để giữ đúng bố cục.

Không sử dụng Hero cao toàn màn hình 100vh nếu làm sai tỷ lệ ảnh tham chiếu.

## 6.2. Nội dung bên trái

Căn trái, vị trí X khoảng 84px.

Tiêu đề hiển thị chính xác thành hai dòng:

“Câu chuyện
của Lovea”

Yêu cầu:

- Serif Italic.
- Màu Champagne sáng.
- Kích thước lớn.
- Tương phản rõ trên nền Burgundy tối.
- Không dùng font sans-serif cho tiêu đề này.

Phía bên phải dòng chữ thứ hai có nét trang trí hình trái tim vẽ tay bằng Champagne Gold.

Nét trái tim phải là SVG độc lập, có đường cong mềm mại giống ảnh tham chiếu.

Nội dung mô tả:

“Mỗi lời mời không chỉ là một tấm thiệp, mà còn là một câu chuyện tình yêu được kể bằng sự tinh tế.”

Nút CTA:

“Khám phá Lovea →”

Nút có:

- Nền Burgundy.
- Bo góc pill.
- Chữ Ivory.
- Mũi tên nhỏ.
- Bóng đổ rất nhẹ.

Khi bấm, cuộn mượt đến Section giới thiệu Lovea.

## 6.3. Tổ hợp hình ảnh bên phải

Không được sử dụng một ảnh cưới đơn giản đặt cạnh văn bản.

Phải tái tạo tổ hợp hình ảnh điện ảnh nhiều lớp giống ảnh tham chiếu.

### Layer 01 — Cinematic Background

- Nền màu Burgundy rất đậm.
- Phía trái tối hơn để nổi bật nội dung.
- Phía phải sáng dần với ánh sáng Champagne.
- Gradient tự nhiên như ánh sáng nhiếp ảnh.

### Layer 02 — Rèm nhung

- Rèm nhung đỏ Burgundy.
- Có nếp gấp mềm theo chiều dọc và đường chéo.
- Chất liệu nhung chân thực.
- Bóng tối tự nhiên.
- Không sử dụng texture nhựa hoặc kim loại.

### Layer 03 — Ánh sáng điện ảnh

- Nguồn sáng từ góc trên bên phải.
- Ánh vàng Champagne ấm.
- Tạo hiệu ứng ánh sáng xuyên qua không gian.
- Bokeh mềm.
- Không sử dụng hiệu ứng phát sáng neon.

### Layer 04 — Thiệp giấy phía sau

- Tấm thiệp Ivory đặt phía sau ảnh cưới.
- Góc nghiêng theo chiều kim đồng hồ.
- Chữ calligraphy “Our Wedding”.
- Chất liệu giấy mỹ thuật.
- Có độ dày và bóng đổ chân thực.

### Layer 05 — Ảnh cưới chính

- Cặp đôi người châu Á.
- Chú rể mặc vest Beige.
- Cô dâu mặc váy cưới trắng.
- Cô dâu cầm bó hoa trắng.
- Hai người nhìn nhau đầy cảm xúc.
- Bối cảnh lễ cưới ngoài trời, hoa trắng và cây xanh.
- Ánh sáng tự nhiên ấm áp.
- Khung ảnh giấy Ivory.
- Góc nghiêng khoảng 5–7 độ theo ảnh tham chiếu.

Ảnh cưới phải được đặt bên trong phong thư, không phải nằm tách rời.

### Layer 06 — Phong thư Burgundy

- Phong thư đỏ rượu vang kích thước lớn.
- Nằm phía trước phần dưới ảnh cưới.
- Có các nếp gấp giấy rõ ràng.
- Chất liệu giấy mỹ thuật cao cấp.
- Không thêm dấu sáp lớn vào Hero nếu ảnh tham chiếu không có.

### Layer 07 — Hoa Baby

- Hoa trắng nhỏ.
- Đặt hai bên tổ hợp ảnh.
- Một phần phía sau và một phần phía trước.
- Có sự khác biệt về độ nét để tạo chiều sâu.

### Layer 08 — Hoa hồng đỏ

- Một bông hoa hồng đỏ lớn ở cạnh phải.
- Chất liệu chân thực.
- Có thể tràn nhẹ khỏi viewport.
- Không che ảnh cưới.

### Layer 09 — Ruy băng Champagne

- Dải ruy băng lụa màu Champagne.
- Uốn cong mềm mại.
- Chạy qua phần dưới Hero.
- Một phần nằm trước phong thư.
- Tạo cảm giác chuyển tiếp giữa nền Burgundy và Ivory.

### Layer 10 — Organic Section Transition

- Đường chuyển tiếp dạng sóng mềm.
- Nền lụa Ivory nối liền Hero với Section kế tiếp.
- Không tạo đường cắt ngang cứng.
- Không sử dụng hình dạng sóng SVG quá cơ học.

# 7. Section 03 — Giới thiệu Lovea

## 7.1. Bố cục

Nền Ivory ấm.

Chia thành ba cột tương tự ảnh tham chiếu:

- Cột hình ảnh: khoảng 32%.
- Cột nội dung: khoảng 44%.
- Cột trích dẫn: khoảng 21%.
- Phần còn lại là khoảng cách giữa các cột.

Tại viewport 1024px:

- Hình ảnh: X khoảng 60px, rộng 293px, cao 171px.
- Nội dung: X khoảng 384px.
- Trích dẫn: X khoảng 794px, rộng 192px.

## 7.2. Hình ảnh

Tạo ảnh phong thư Burgundy đặt trên nền vải lụa Champagne.

Các thành phần:

- Phong thư đóng kín.
- Dấu niêm phong sáp vàng hình trái tim.
- Hoa Baby trắng.
- Vải lụa Ivory.
- Ánh sáng tự nhiên ấm áp.

Ảnh có tỷ lệ gần 16:9, bo góc 12–16px.

Không thêm nút hoặc chữ lên ảnh.

## 7.3. Nội dung chính

Tiêu đề:

“Một nơi dành cho lời mời thật riêng.”

Sử dụng Serif màu Burgundy.

Bên dưới tiêu đề có một đường kẻ Champagne ngắn.

Nội dung:

“Lovea được tạo nên từ niềm tin rằng, mỗi đám cưới đều xứng đáng có một lời mời thật đặc biệt — mang dấu ấn riêng của hai bạn, và chạm đến trái tim người nhận.”

## 7.4. Thẻ trích dẫn

Nền Blush Beige rất nhẹ.

Bo góc 10–14px.

Nội dung:

“Kể câu chuyện tình yêu bằng một lời mời mang dấu ấn của hai bạn.”

— Lovea

Trích dẫn sử dụng Serif Italic, màu Burgundy.

Không thêm avatar, đánh giá sao hoặc nội dung testimonial giả.

# 8. Section 04 — Điều Lovea hướng đến

## 8.1. Tiêu đề

Hiển thị căn giữa:

“Điều Lovea hướng đến”

Hai bên tiêu đề có đường kẻ Champagne mảnh với hiệu ứng mờ dần ở đầu ngoài.

## 8.2. Bố cục

Chia thành ba cột bằng nhau.

Không sử dụng ba card lớn có nền riêng.

Không sử dụng shadow dày.

Giữa các cột có đường phân cách dọc màu Champagne mảnh.

Mỗi cột gồm:

- Icon nét mảnh phía trên.
- Tiêu đề Serif.
- Mô tả ngắn hai dòng.
- Căn giữa toàn bộ nội dung.

### Cột 1

Icon: Heart.

Tiêu đề: “Lời mời có cảm xúc”

Mô tả:

“Truyền tải trọn vẹn tình cảm qua từng chi tiết nhỏ.”

### Cột 2

Icon: Diamond hoặc Gem.

Tiêu đề: “Thiết kế dễ tiếp cận”

Mô tả:

“Để bất kỳ ai cũng có thể tạo nên một tấm thiệp đẹp và ý nghĩa.”

### Cột 3

Icon: Crown.

Tiêu đề: “Dấu ấn của riêng bạn”

Mô tả:

“Tạo nên sự khác biệt với những thiết kế độc đáo, mang đậm cá tính.”

## 8.3. Icon

- Sử dụng SVG outline.
- Màu Burgundy.
- Stroke khoảng 1.5–2px.
- Kích thước đồng nhất.
- Không sử dụng emoji.
- Không sử dụng icon 3D nhiều màu.

# 9. Section 05 — Lovea đồng hành cùng ai?

## 9.1. Tiêu đề

“Lovea đồng hành cùng ai?”

Căn giữa, Serif màu Burgundy.

Có đường kẻ trang trí Champagne hai bên.

## 9.2. Bố cục card

Hiển thị bốn card trên một hàng tại Desktop.

Tại viewport tham chiếu:

- Chiều rộng mỗi card khoảng 213px.
- Chiều cao khoảng 206px.
- Khoảng cách giữa các card khoảng 20px.
- Border radius khoảng 8–12px.

Mỗi card gồm hai phần:

**Phần trên:**

- Ảnh minh họa chiếm khoảng 50–52% chiều cao.
- Ảnh tràn toàn bộ chiều rộng.
- Bo góc hai cạnh trên.
- Tone ảnh Wedding Editorial ấm áp.

**Phần dưới:**

- Nền Ivory hoặc Blush.
- Icon Burgundy.
- Tiêu đề Serif.
- Nội dung mô tả ngắn.
- Căn giữa.
- Viền Champagne rất nhẹ.
- Shadow mềm.

## 9.3. Card 01 — Các cặp đôi

Hình ảnh:

- Cặp đôi trong lễ cưới.
- Chú rể mặc vest đen.
- Cô dâu mặc váy trắng, cầm hoa.
- Bối cảnh lễ cưới hoa trắng.

Icon: Wedding Rings.

Tiêu đề:

“Các cặp đôi”

Nội dung:

“Tạo thiệp cưới mang dấu ấn câu chuyện tình yêu của bạn.”

## 9.4. Card 02 — Studio cưới

Hình ảnh:

- Không gian studio cưới cao cấp.
- Hoa trắng.
- Background chụp ảnh màu Beige.
- Không gian tinh tế, chuyên nghiệp.

Icon: Camera.

Tiêu đề:

“Studio cưới”

Nội dung:

“Nâng tầm dịch vụ với những thiết kế chuyên nghiệp.”

## 9.5. Card 03 — Wedding Planner

Hình ảnh:

- Bàn tiệc cưới cao cấp.
- Ly thủy tinh.
- Hoa và khăn trải bàn Ivory.
- Người tổ chức đang chuẩn bị không gian tiệc.

Icon: Calendar.

Tiêu đề:

“Wedding Planner”

Nội dung:

“Tối ưu công việc với công cụ thiệp cưới hiện đại.”

## 9.6. Card 04 — Người dùng sáng tạo

Hình ảnh:

- Cận cảnh bàn tay đang viết hoặc phác thảo thiệp cưới.
- Giấy mỹ thuật.
- Bút.
- Vải lụa và ánh sáng mềm.

Icon: Pencil.

Tiêu đề:

“Người dùng sáng tạo”

Nội dung:

“Thỏa sức sáng tạo, hiện thực hóa mọi ý tưởng độc đáo.”

# 10. Section 06 — Từ một ý tưởng đến lời mời

## 10.1. Bố cục

Section dạng hai cột:

- Bên trái: khoảng 35–38%.
- Bên phải: khoảng 62–65%.

Nền Ivory chuyển nhẹ sang Champagne.

Phần hình ảnh bên phải có thể tràn ra sát mép màn hình.

Không đóng khung toàn bộ section bằng card.

## 10.2. Nội dung bên trái

Tiêu đề:

“Từ một ý tưởng,
đến lời mời của hai bạn.”

Font Serif Italic.

Màu Burgundy.

Nội dung:

“Chỉ vài thao tác đơn giản, bạn đã có thể tạo nên một tấm thiệp cưới mang đậm dấu ấn cá nhân, từ thiết kế, phong cách đến từng chi tiết nhỏ.”

Nút:

“Bắt đầu tạo thiệp →”

Nền Burgundy, chữ Ivory, bo góc pill.

## 10.3. Tổ hợp hình ảnh bên phải

Tái tạo không gian trưng bày sản phẩm thực tế.

### Layer 01 — Background

- Nền lụa Ivory.
- Ánh sáng Champagne ấm.
- Gradient tự nhiên.

### Layer 02 — Hoa trang trí phía sau

- Hoa trắng.
- Hoa hồng Ivory.
- Cành lá màu Olive nhạt.

### Layer 03 — Laptop Mockup

- Laptop màu đen hoặc xám đậm.
- Góc nhìn phối cảnh nhẹ.
- Màn hình mở khoảng 105–115 độ.
- Hiển thị trình chỉnh sửa thiệp Lovea.
- Giao diện trình chỉnh sửa có thanh công cụ và nội dung thiệp.
- Ưu tiên sử dụng screenshot thật của trình chỉnh sửa hiện có.

Không sử dụng ảnh giao diện sản phẩm khác hoặc một dashboard không liên quan.

### Layer 04 — Floating UI Panel

Phía bên phải laptop có hai bảng công cụ nổi.

Bảng thứ nhất:

- Bảng màu.
- Các ô màu tròn.
- Các màu xanh, hồng, đỏ, Beige đại diện cho khả năng tùy chỉnh.

Bảng thứ hai:

- Các thumbnail bố cục hoặc công cụ chỉnh sửa.

Các panel có:

- Nền Ivory.
- Viền mảnh.
- Bóng đổ nhẹ.
- Góc nghiêng phối cảnh.

Đây là các hình minh họa chức năng, không phải các component điều khiển giả.

### Layer 05 — Thiệp trang trí

- Một tấm thiệp giấy màu Ivory phía bên trái laptop.
- Có chữ viết tay tinh tế.
- Không che màn hình.

### Layer 06 — Foreground

- Ruy băng Champagne.
- Một vài cánh hoa.
- Hoa hồng Ivory phía phải.
- Bóng đổ tiếp xúc giữa laptop và mặt nền.

Tổ hợp phải có cảm giác như một sản phẩm cao cấp đang được chụp trong studio.

# 11. Section 07 — Final CTA

## 11.1. Background

Chiều rộng toàn màn hình.

Nền Burgundy đậm.

Sử dụng:

- Rèm nhung.
- Ánh sáng đỏ rượu vang.
- Hoa hồng và hoa Baby.
- Cánh hoa đỏ.
- Ruy băng Champagne ở hai cạnh dưới.

Giữ khu vực chính giữa sạch và dễ đọc.

Không để vật thể trang trí chồng lên nút CTA.

## 11.2. Nội dung

Tiêu đề căn giữa:

“Tạo thiệp cưới online của bạn hôm nay.”

Font Serif Italic, màu Champagne.

Nội dung phụ:

“Mỗi lời mời là một khởi đầu cho hạnh phúc.”

Màu Ivory.

Hai nút đặt ngang:

**Nút chính:**

“Khám phá mẫu thiệp →”

- Nền Ivory.
- Chữ Burgundy.
- Bo góc pill.

**Nút phụ:**

“Tạo tài khoản”

- Nền trong suốt.
- Viền Ivory.
- Chữ Ivory.
- Bo góc pill.

Các nút điều hướng đến chức năng tương ứng đang tồn tại trong dự án.

# 12. Section 08 — Footer

Nền Ivory đồng nhất với nội dung chính.

Không sử dụng Footer nền đen.

Chia thành năm cột.

## Cột 01 — Thương hiệu

- Logo Lovea màu Burgundy.
- Nội dung:

“Nền tảng tạo thiệp cưới online hiện đại, đơn giản và đầy cảm xúc.”

- Copyright Lovea.

Sử dụng năm hiện tại trong sản phẩm thực tế thay vì hard-code năm 2025 trong ảnh tham chiếu.

## Cột 02 — Về Lovea

- Giới thiệu.
- Tính năng.
- Bảng giá.

## Cột 03 — Hỗ trợ

- Hướng dẫn sử dụng.
- Câu hỏi thường gặp.
- Liên hệ.

## Cột 04 — Chính sách

- Điều khoản sử dụng.
- Chính sách bảo mật.
- Chính sách thanh toán.

## Cột 05 — Kết nối với Lovea

Hiển thị các icon:

- Facebook.
- YouTube.
- TikTok.
- Zalo.

Bên dưới có bộ chọn ngôn ngữ:

- Icon Globe.
- Tiếng Việt.
- Chevron Down.

Chỉ sử dụng liên kết mạng xã hội và ngôn ngữ thực tế được cấu hình. Không tạo URL giả.

# 13. Hệ thống Layer và Z-index

| Thành phần | Z-index đề xuất |
|---|---:|
| Background | 0 |
| Rèm nhung | 1 |
| Ambient Lighting | 2 |
| Hoa phía sau | 3 |
| Thiệp phía sau | 4 |
| Ảnh cưới | 5 |
| Phong thư | 6 |
| Hoa tiền cảnh | 7 |
| Ruy băng | 8 |
| Section Transition | 9 |
| Nội dung HTML | 20 |
| Nút CTA | 25 |
| Header | 40 |
| Dropdown | 50 |
| Modal | 100 |

Mỗi section có stacking context riêng nếu cần.

Toàn bộ layer trang trí phải sử dụng pointer-events: none.

Không để hình ảnh trang trí che các thành phần tương tác.

# 14. Hệ thống Animation

Ảnh tham chiếu là thiết kế tĩnh. Các animation dưới đây là hướng triển khai bổ sung, không được làm thay đổi bố cục khi đứng yên.

## 14.1. Entrance Animation

| Thành phần | Hiệu ứng | Thời lượng |
|---|---|---:|
| Header | Fade In | 500ms |
| Hero Background | Soft Fade | 800ms |
| Hero Heading | Mask Reveal | 850ms |
| Hero Description | Fade Up | 500ms |
| CTA | Fade Up | 500ms |
| Wedding Photo | Scale 96% → 100% | 1000ms |
| Rear Invitation | Slide Reveal | 850ms |
| Envelope | Fade Up | 900ms |
| Heart Flourish | SVG Draw | 1100ms |
| Silk Ribbon | Soft Reveal | 1200ms |
| Flowers | Fade In | 800ms |

Animation phải diễn ra mềm mại và có stagger hợp lý.

Không bắt người dùng chờ animation hoàn thành mới được thao tác.

## 14.2. Hiệu ứng chiều sâu Hero

Sử dụng Layered Parallax:

- Rèm nhung: chuyển động rất nhẹ.
- Thiệp phía sau: dịch chuyển 2–4px.
- Ảnh cưới: dịch chuyển 4–8px.
- Hoa tiền cảnh: dịch chuyển 6–12px.
- Ruy băng: dịch chuyển 3–6px.

Biên độ nhỏ, tạo chiều sâu nhưng không làm lệch bố cục gốc.

Không áp dụng parallax lên text và button.

## 14.3. Scroll Reveal

Khi cuộn đến từng section:

- Section giới thiệu: ảnh từ trái xuất hiện, nội dung fade up.
- Section giá trị: ba cột xuất hiện lần lượt.
- Section đối tượng khách hàng: stagger reveal bốn card.
- Section laptop: ảnh từ phải xuất hiện, scale nhẹ.
- Final CTA: fade in nhẹ.

Mỗi section chỉ chạy entrance animation một lần trong phiên hiển thị trang, trừ khi thiết kế hiện có yêu cầu khác.

## 14.4. Hover

Card đối tượng khách hàng:

- Translate Y tối đa -4px.
- Ảnh zoom nhẹ từ 100% đến 103%.
- Shadow tăng rất nhẹ.

Button:

- Thay đổi độ sáng nhẹ.
- Icon mũi tên dịch sang phải 3px.

Menu:

- Màu chữ chuyển nhẹ.
- Không thay đổi kích thước.

## 14.5. Kiểm soát animation

- Không scroll hijacking.
- Không khóa cuộn trang.
- Không tạo hiện tượng khựng khi cuộn.
- Không bắt buộc người dùng xem hết hiệu ứng.
- Tạm dừng chuyển động liên tục khi ra ngoài viewport.
- Hỗ trợ prefers-reduced-motion.
- Mobile giảm hoặc tắt mouse parallax.

# 15. Danh sách tài nguyên hình ảnh

Tạo đầy đủ hoặc sử dụng tài nguyên sẵn có theo danh sách sau.

| Tên file | Nội dung | Định dạng |
|---|---|---|
| about-hero-background | Nền Burgundy điện ảnh | WebP |
| velvet-curtain | Rèm nhung đỏ | WebP |
| wedding-couple | Ảnh cưới chính | WebP |
| wedding-photo-frame | Khung giấy ảnh cưới | PNG/WebP alpha |
| rear-wedding-card | Thiệp Our Wedding | PNG/WebP alpha |
| burgundy-envelope-open | Phong thư mở | PNG/WebP alpha |
| burgundy-envelope-closed | Phong thư đóng có dấu sáp | WebP |
| champagne-ribbon | Ruy băng lụa | PNG/WebP alpha |
| red-rose | Hoa hồng đỏ | PNG/WebP alpha |
| babys-breath | Hoa Baby trắng | PNG/WebP alpha |
| hero-transition | Nền lụa chuyển tiếp | WebP/SVG |
| heart-flourish | Nét trái tim | SVG |
| audience-couple | Ảnh cặp đôi | WebP |
| audience-studio | Ảnh studio cưới | WebP |
| audience-planner | Ảnh bàn tiệc cưới | WebP |
| audience-creator | Ảnh sáng tạo thiệp | WebP |
| editor-laptop | Laptop mockup | PNG/WebP alpha |
| editor-screenshot | Giao diện trình chỉnh sửa thật | WebP |
| floating-color-panel | Bảng màu | SVG/PNG |
| floating-layout-panel | Bảng bố cục | SVG/PNG |
| editor-scene-background | Nền trang trí laptop | WebP |
| ivory-rose | Hoa hồng Ivory | PNG/WebP alpha |
| final-cta-background | Nền Burgundy cuối trang | WebP |
| final-cta-flowers | Hoa trang trí CTA | PNG/WebP alpha |

Nếu không có tài nguyên tách lớp đủ chất lượng, sử dụng ảnh tổ hợp hoàn chỉnh cho khu vực minh họa, kết hợp một số layer tiền cảnh riêng.

Ưu tiên độ tương đồng hình ảnh hơn việc cố tình tách quá nhiều layer làm mất chất lượng thị giác.

# 16. Prompt tạo ảnh Hero

Create an ultra-wide luxury romantic cinematic wedding stationery composition for the About page of Lovea, a premium Vietnamese digital wedding invitation website.

The left 43 percent of the composition is dark burgundy velvet with elegant soft fabric folds, visually quiet and spacious, reserved for HTML typography and call-to-action buttons.

On the right 57 percent, create a photorealistic layered wedding stationery arrangement.

An elegant Asian bride and groom look lovingly at each other in a romantic outdoor wedding ceremony surrounded by white flowers and greenery. The groom wears a light beige formal wedding suit. The bride wears a beautiful white wedding dress and holds a white floral bouquet.

Their wedding photograph is printed on premium ivory paper with a thin white border, slightly rotated clockwise, emerging from a large open deep burgundy paper envelope.

Behind the photograph, place an ivory wedding invitation card with elegant handwritten gold calligraphy reading “Our Wedding”.

Add delicate white baby's breath flowers, a realistic deep red rose at the far right, and flowing champagne satin ribbons crossing the lower foreground.

Use dramatic warm champagne sunlight from the upper right, realistic shadows, soft cinematic lighting, luxurious velvet fabric, natural paper textures, premium wedding photography and elegant depth of field.

The lower edge transitions organically from burgundy velvet into warm ivory silk fabric.

Luxury romantic editorial art direction, photorealistic, elegant, restrained, warm color grading, physically believable materials.

Match the supplied reference composition, proportions, placement, lighting and color palette as closely as possible.

No navigation bar, no website headline, no buttons, no interface, no watermark, no additional logos, no neon lighting, no artificial plastic appearance, no unnecessary decorative elements.

# 17. Prompt tạo ảnh giới thiệu Lovea

Photorealistic luxury wedding stationery photography, a closed deep burgundy paper envelope with realistic folded edges, a round champagne gold wax seal embossed with a delicate heart, placed on softly folded ivory and champagne satin fabric.

Decorate with delicate white baby's breath flowers at the right edge. Warm natural sunlight, subtle shadows, soft cream background, elegant editorial composition, premium paper texture, romantic and minimal.

Landscape aspect ratio approximately 16:9. Match the envelope placement and composition of the supplied reference image.

No text overlays, no logo, no watermark, no interface elements.

# 18. Prompt tạo bốn ảnh đối tượng khách hàng

## 18.1. Các cặp đôi

Premium romantic editorial wedding photograph, elegant Asian bride in a white gown and groom in a black tuxedo looking lovingly at each other, white flower wedding ceremony, warm ivory and beige tones, natural emotional expression, refined cinematic lighting, landscape crop, photorealistic wedding photography.

## 18.2. Studio cưới

Elegant high-end wedding photography studio interior, ivory draped fabric, white floral arrangements, warm beige architectural background, sophisticated romantic atmosphere, natural soft light, premium editorial photography, landscape composition.

## 18.3. Wedding Planner

Luxury wedding reception table being prepared by a professional wedding planner, elegant white flower centerpieces, champagne glasses, ivory tablecloth, sophisticated table settings, soft warm sunlight, authentic lifestyle wedding editorial photography, landscape composition.

## 18.4. Người dùng sáng tạo

Close-up of a person's hands carefully writing and designing a luxury wedding invitation on ivory textured paper, elegant pen, premium stationery, soft champagne fabric, natural sunlight, warm cream and beige palette, creative editorial photography, landscape composition.

Tất cả bốn ảnh phải đồng nhất về nhiệt độ màu, độ tương phản và phong cách nhiếp ảnh.

# 19. Prompt tạo tổ hợp laptop

Photorealistic premium wedding stationery product showcase for Lovea, a luxury digital wedding invitation editor.

An elegant dark metallic laptop viewed from a subtle front three-quarter perspective, placed on a warm ivory surface with soft champagne silk ribbons and delicate ivory roses.

The laptop display contains the actual Lovea wedding invitation editor screenshot supplied as a reference. Preserve the real application layout and wedding invitation design.

Place a small ivory wedding stationery card on the left side of the laptop, delicate white flowers behind it, and two subtle floating editor panels to the right.

One floating panel displays color swatches, the other displays layout thumbnails.

Warm champagne studio lighting, soft contact shadows, realistic laptop materials, luxurious romantic wedding editorial composition, warm cream background, delicate floral decorations.

Objects concentrated in the right side, left area visually quiet.

No additional marketing text, no fake brand logos, no watermark, no cartoon style, no excessive glow.

# 20. Kiến trúc Frontend

Sử dụng framework và thư viện hiện có của dự án.

Nếu dự án sử dụng ReactJS và TypeScript, đề xuất cấu trúc:

AboutPage
- AboutHeader
- AboutCinematicHero
  - HeroBackground
  - HeroContent
  - HeartFlourish
  - WeddingStationeryScene
  - HeroTransition
- BrandStorySection
  - StoryImage
  - StoryContent
  - StoryQuote
- BrandValuesSection
  - SectionHeading
  - ValueItem
- AudienceSection
  - SectionHeading
  - AudienceCard
- EditorShowcaseSection
  - ShowcaseContent
  - LaptopScene
  - FloatingEditorPanels
- AboutFinalCTA
- SharedFooter

Tách riêng:

- Components.
- Design Tokens.
- Responsive Styles.
- Animation Config.
- Image Assets.
- Static Content.
- Existing Routing.

Không viết toàn bộ UI và animation trong một component duy nhất.

Không thay đổi cấu trúc ứng dụng hiện tại nếu không cần thiết.

# 21. Responsive Design

## Desktop lớn — từ 1440px

- Giữ nguyên tỷ lệ hai cột Hero.
- Bốn card khách hàng trên cùng một hàng.
- Ba cột giá trị thương hiệu.
- Footer năm cột.
- Giới hạn chiều rộng nội dung để tránh kéo giãn quá mức.
- Tăng tỷ lệ typography và khoảng cách theo ảnh tham chiếu.

## Laptop — 1024–1439px

- Bám sát bố cục ảnh tham chiếu.
- Giữ hình ảnh và nội dung đúng tỷ lệ.
- Không để tiêu đề bị xuống dòng ngoài thiết kế mong muốn.

## Tablet — 768–1023px

- Hero có thể giữ hai cột nếu đủ không gian.
- Brand Story có thể chuyển sang hai cột.
- Quote chuyển xuống dưới nếu cần.
- Audience Cards chuyển thành lưới 2 × 2.
- Footer chia thành các nhóm phù hợp.

## Mobile — dưới 768px

Thiết kế bố cục riêng:

1. Header mobile.
2. Tiêu đề Hero.
3. Nội dung mô tả.
4. CTA.
5. Tổ hợp ảnh cưới.
6. Giới thiệu Lovea.
7. Trích dẫn.
8. Ba giá trị thương hiệu.
9. Bốn nhóm khách hàng.
10. Giới thiệu trình chỉnh sửa.
11. Laptop mockup.
12. Final CTA.
13. Footer.

Yêu cầu:

- Không thu nhỏ nguyên screenshot desktop.
- Không có cuộn ngang ngoài ý muốn.
- Tiêu đề Hero khoảng 38–46px.
- Nội dung khoảng 14–16px.
- Vùng chạm tối thiểu 44px.
- Ảnh không bị cắt mất khuôn mặt.
- CTA dễ bấm.
- Mobile không phụ thuộc hover.
- Giảm số lượng layer chuyển động.

# 22. Tối ưu hiệu năng

Ưu tiên CSS 2.5D, CSS Transform, Opacity, SVG và thư viện animation hiện có.

Không bắt buộc sử dụng Three.js hoặc WebGL.

Yêu cầu:

- WebP hoặc AVIF cho hình ảnh lớn.
- SVG cho icon và họa tiết vector.
- Responsive images bằng srcset hoặc giải pháp tương đương.
- Tải ưu tiên ảnh Hero quan trọng.
- Lazy load hình ảnh nằm ngoài viewport.
- Khai báo kích thước ảnh tránh layout shift.
- Không cập nhật React State trên từng frame animation.
- Không animate width, height, top, left liên tục.
- Không lạm dụng backdrop-filter.
- Không tải video tự động nếu không có yêu cầu.
- Không sử dụng nhiều animation engine cùng một nhiệm vụ.
- Tạm dừng animation ngoài viewport.

Mục tiêu:

- LCP ≤ 2.5s.
- CLS ≤ 0.1.
- INP ≤ 200ms.
- Hướng tới 60 FPS trên thiết bị phù hợp.

Phải đo hiệu năng thực tế trước khi xác nhận đạt các mục tiêu.

# 23. SEO và Accessibility

- H1 duy nhất: “Câu chuyện của Lovea”.
- H2 cho các section chính.
- H3 cho các giá trị và đối tượng khách hàng.
- Nội dung chữ phải tồn tại trong DOM.
- Hình ảnh có alt phù hợp.
- Hình ảnh trang trí có alt rỗng khi cần.
- Icon trang trí sử dụng aria-hidden.
- Các CTA có accessible name.
- Điều hướng hỗ trợ bàn phím.
- Độ tương phản chữ đáp ứng yêu cầu accessibility.
- Không để animation làm mất khả năng đọc nội dung.

Giữ nguyên hoặc cập nhật metadata phù hợp với trang giới thiệu Lovea, không nhồi nhét từ khóa.

# 24. Quy trình triển khai bắt buộc

Bước 1: Đọc source code hiện tại và xác định route `/ve-lovea`.

Bước 2: Kiểm tra Header, Footer, Design System và các component dùng chung.

Bước 3: Phân tích ảnh tham chiếu theo từng section.

Bước 4: Xác định các tài nguyên hình ảnh có thể tái sử dụng và những tài nguyên còn thiếu.

Bước 5: Chuẩn bị ảnh, mockup, icon và layer cần thiết.

Bước 6: Dựng bố cục tĩnh tại viewport 1024 × 1536px.

Bước 7: Hiệu chỉnh màu sắc, typography, khoảng cách, hình ảnh và tỷ lệ.

Bước 8: Kết nối toàn bộ CTA và routing hiện có.

Bước 9: Triển khai responsive desktop, tablet và mobile.

Bước 10: Bổ sung animation.

Bước 11: Kiểm tra hiệu năng và accessibility.

Bước 12: Chụp screenshot giao diện tại cùng viewport với ảnh tham chiếu.

Bước 13: Sử dụng image overlay hoặc visual diff để so sánh.

Bước 14: Hiệu chỉnh các sai lệch về màu sắc, vị trí, kích thước và hình ảnh.

Bước 15: Kiểm tra regression để đảm bảo các trang khác không bị ảnh hưởng.

Không được kết thúc nhiệm vụ chỉ sau khi viết code. Cần kiểm tra giao diện đã render nếu môi trường triển khai cho phép.

# 25. Những điều tuyệt đối không được làm

- Không thay đổi phong cách Luxury Romantic.
- Không thay nền Burgundy bằng nền trắng.
- Không bỏ rèm nhung.
- Không bỏ ruy băng Champagne.
- Không bỏ hình ảnh phong thư.
- Không thay Hero bằng ảnh mockup điện thoại.
- Không thay đổi nội dung tiêu đề.
- Không thêm thanh tìm kiếm mẫu thiệp vào trang giới thiệu.
- Không thêm bộ lọc mẫu thiệp.
- Không thêm bảng giá trực tiếp vào trang này.
- Không thêm testimonial không có thật.
- Không thêm số liệu người dùng chưa được xác minh.
- Không thay ba giá trị thương hiệu thành dashboard card thông thường.
- Không bỏ ảnh của bốn nhóm khách hàng.
- Không thay laptop mockup bằng ảnh ngẫu nhiên.
- Không sử dụng giao diện giả thay thế trình chỉnh sửa hiện có.
- Không sử dụng quá nhiều glassmorphism.
- Không lạm dụng gradient hoặc hiệu ứng phát sáng.
- Không dùng toàn bộ screenshot làm background website.
- Không thay đổi những chức năng ngoài phạm vi yêu cầu.

# 26. Tiêu chí nghiệm thu cuối cùng

Giao diện chỉ được xem là hoàn thành khi:

- Đủ tám khu vực như ảnh tham chiếu.
- Bố cục và tỷ lệ gần nhất với ảnh.
- Header hòa vào Hero.
- Tiêu đề Serif Italic hiển thị đúng.
- Hero có đầy đủ ảnh cưới, rèm nhung, phong thư, hoa và ruy băng.
- Chuyển tiếp giữa nền Burgundy và Ivory tự nhiên.
- Nội dung giới thiệu có đúng ba cột.
- Ba giá trị thương hiệu có icon và đường phân cách đúng kiểu.
- Bốn đối tượng khách hàng có hình ảnh minh họa riêng.
- Section trình chỉnh sửa có laptop và các panel công cụ.
- CTA cuối trang có nền Burgundy và hai nút.
- Footer đúng cấu trúc.
- Tất cả CTA hoạt động.
- Responsive hoàn chỉnh.
- Animation không gây giật lag.
- Không có lỗi console.
- Không ảnh hưởng đến trang khác.

# 27. Yêu cầu bàn giao

Sau khi hoàn thành, cung cấp:

- Source code giao diện đã triển khai.
- Danh sách file đã tạo mới.
- Danh sách file đã chỉnh sửa.
- Danh sách tài nguyên hình ảnh.
- Danh sách animation đã triển khai.
- Screenshot Desktop.
- Screenshot Tablet.
- Screenshot Mobile.
- Kết quả so sánh với ảnh tham chiếu.
- Danh sách các điểm chưa thể tái hiện chính xác và nguyên nhân.
- Kết quả kiểm thử chức năng và hiệu năng.

Mục tiêu cuối cùng là xây dựng trang “Về Lovea” giống sát nhất ảnh tham chiếu, có chất lượng hình ảnh cao cấp, chiều sâu điện ảnh, khả năng sử dụng thực tế và không phá vỡ kiến trúc hiện có của website.