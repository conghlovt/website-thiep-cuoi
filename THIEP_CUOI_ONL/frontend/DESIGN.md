---
name: Lovea — Wedding Invitation Website
description: Hệ thiết kế đề xuất cho website giới thiệu Lovea theo ảnh tham chiếu, chưa áp dụng vào mã giao diện.
colors:
  wine: "#7A1027"
  wine-hover: "#5C0C1D"
  wine-deep: "#420A18"
  ivory: "#FBF7F3"
  paper: "#FFFFFF"
  blush: "#F3E8E4"
  ink: "#2B1C1F"
  muted-wine: "#705C60"
  border-rose: "#DBC9C7"
  focus-wine: "#9B2440"
  decorative-gold: "#B18B57"
typography:
  display:
    fontFamily: "Noto Serif Display, Georgia, serif"
    fontSize: "clamp(2.25rem, 3.4vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Noto Serif Display, Georgia, serif"
    fontSize: "clamp(1.625rem, 2.2vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  small: "8px"
  card: "12px"
  media: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  block: "48px"
  section: "72px"
components:
  button-primary:
    backgroundColor: "{colors.wine}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.wine-hover}"
    textColor: "{colors.paper}"
  button-secondary:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.wine}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
    height: "48px"
  paper-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px"
---

# Lovea Design System

## Overview

**Trạng thái: đề xuất đã định hướng theo ảnh người dùng; chưa triển khai.** Phạm vi là website giới thiệu/public frontend, trước hết route `/` khi bấm logo Lovea. File này không thay thế `DESIGN.md` quản trị ở gốc workspace. Token trên là giá trị đích cho phần marketing, không mô tả rằng CSS hiện tại đã có các giá trị đó.

**Ý tưởng xuyên suốt: “Lời mời bằng giấy, trải nghiệm trên màn hình”.** Nền kem và các mảng đỏ rượu vang gợi thiệp cưới trang trọng; màn hình thiết bị cho thấy một sản phẩm thật có thể dùng ngay. Ảnh người dùng cung cấp khóa phong cách này, nên không đổi sang kính mờ, dashboard hoặc một bảng màu khác chỉ để tạo sự mới lạ.

Người xem đang cân nhắc mẫu thiệp trên điện thoại ở nhà hoặc chia sẻ cùng bạn đời; giao diện sáng, chữ đậm tương phản và hình sản phẩm rõ giúp quyết định trong điều kiện ánh sáng sinh hoạt. Bản sắc đến từ tương quan màu giấy–mực đỏ, chữ serif và ảnh cưới có bố cục; không cần hoa/nhũ trên mọi thành phần.

Nguồn định hướng: ảnh đính kèm ngày 03/12/2026 và `../../specs/085-lovea-introduction/research.md`. Không có tệp comp gốc trong repo; không tuyên bố đã đo màu/font trực tiếp từ tệp ảnh. Các token là đề xuất đã chuẩn hóa để triển khai.

## Colors

- `wine`: tiêu đề chọn lọc, CTA chính, link nổi bật và mảng gói trả phí; tránh chia nhỏ màu này thành vô số chấm trang trí.
- `wine-deep`: nền footer và phần cuối chuyển tiếp; chữ `paper` hoặc `ivory`.
- `ivory`: nền toàn trang; `paper`: mặt giấy/card và vùng chữ trên ảnh.
- `blush`: nhịp nền phụ ở nhóm lợi ích/FAQ; không phủ hồng lên ảnh sản phẩm.
- `ink`: chữ nội dung; `muted-wine`: mô tả/phụ chú trên nền sáng.
- `border-rose`: đường chia nhẹ, không dùng làm màu chữ nhỏ. `decorative-gold` chỉ dùng ở chi tiết vật liệu, không dùng cho chữ nhỏ hoặc biểu tượng chức năng trên nền kem.
- `focus-wine`: viền focus 2px, offset 3px, giữ hiển thị trên nền giấy.

Văn bản thường đạt tối thiểu 4,5:1; chữ lớn 3:1. Văn bản trên ảnh phải có nền/mặt giấy đủ kín, không trông chờ vào một lớp mờ mỏng. Kết quả tính cặp màu được lưu trong hồ sơ đặc tả; ảnh thực vẫn phải được kiểm tra khi triển khai.

## Typography

Tiêu đề dùng **Noto Serif Display 400**, hero/CTA cảm xúc dùng bản italic thật. Đã có các subset latin, latin-ext, vietnamese của normal và italic trong `public/fonts/covers/`; tải đúng cả ba subset bằng `unicode-range`, tránh chữ Việt rơi sang font khác. Có thể tạo alias `Lovea Display` khi cấu hình CSS để không ảnh hưởng font của thiệp.

Nội dung, điều hướng và nút dùng **Inter**, kế thừa font body hiện có. Đây là lựa chọn cho chữ thao tác, không dùng Inter làm chữ trưng bày thay serif. Không đưa thêm Be Vietnam Pro chỉ vì tài liệu admin sử dụng nó; chưa tìm thấy file đó trong `frontend/public/fonts/`.

- H1 tối đa khoảng 20–22ch; để trình duyệt ngắt tự nhiên theo viewport, không xuống dòng cố định cho mọi màn hình.
- Nội dung chính 16px/1,65, khoảng 55–70 ký tự mỗi dòng; phụ chú tối thiểu 14px. Không thu nhỏ văn bản để nhét nguyên trang dài vào ảnh quảng cáo.
- Giá và số lượng dùng chữ số tabular; tên người/địa chỉ kiểm tra bằng tiếng Việt có dấu thật.
- Logo Lovea dùng vector được duyệt, không viết chữ thường rồi coi đó là logo chuẩn. Chưa có file logo Lovea chuẩn trong FE được kiểm chứng ở đợt này.

## Layout

Container đích rộng tối đa 1200px, căn giữa; padding ngang 16px ở mobile, 24px ở tablet, 32px ở desktop. Nhịp section 48px mobile và 72px desktop; khoảng nhỏ trong nhóm 8/16/24px. Phần trang giới thiệu nhiều vùng như ảnh tham chiếu nhưng cần thêm không gian đọc so với bản ảnh thu nhỏ.

- Dưới 768px: một cột; hero đi theo thứ tự tiêu đề → mô tả → CTA → thiết bị. Không đẩy CTA xuống sau hình thiết bị quá dài.
- 768–1023px: bố trí linh hoạt 2 cột ở các nhóm nhỏ, không ép nguyên bố cục desktop; header thu gọn.
- Từ 1024px: hero chữ khoảng 5/12, hình khoảng 7/12; nhóm lợi ích/editor chia đôi; quy trình nằm ngang; phản hồi–cẩm nang–FAQ chia ba cột.
- Kiểm tra tại 320, 390, 768, 1024 và 1440px, thêm zoom 200%. Không đặt chiều cao cố định cho vùng có văn bản dài.
- Header là dải sáng có đường chia mảnh, không còn capsule kính mờ của trang cũ; logo trái, điều hướng giữa và CTA phải. Nếu sticky phải có `scroll-margin-top` cho anchor và tiêu đề không bị che.
- Các bìa gốc là ảnh dọc: thẻ bộ sưu tập có phần nền kem ngang chứa bìa nguyên vẹn, tên/mã ở HTML bên ngoài; không `object-fit:cover` làm mất tên hoặc gương mặt.

Thứ tự 13 vùng và nội dung từng vùng thuộc `research.md`; không coi thứ tự riêng của một landing page là luật cho toàn bộ app/editor.

## Elevation & Depth

Gợi chiều sâu bằng ảnh thiết bị, lớp giấy và tương quan mặt nền. Card thường dùng viền mảnh hoặc bóng nhẹ, không dùng cả viền nổi và bóng lớn trên mọi card.

- Card nổi khi hover, nếu cần: `0 6px 18px rgba(66,10,24,.08)` và dịch lên tối đa 2px.
- Thiết bị hero: bóng có hướng `0 18px 36px rgba(66,10,24,.14)`; không halo đỏ hoặc vòng gradient phát sáng.
- Trình phát media dùng nền che tối đơn giản, không hiệu ứng kính trang trí.
- Chuyển trạng thái 160–220ms; accordion tối đa 240ms. Một nhịp xuất hiện nhẹ cho hero là đủ; nội dung mặc định luôn nhìn thấy khi JS/chuyển động không chạy.
- Giảm chuyển động: bỏ parallax, float, auto-carousel, ảnh tự pan; đổi trạng thái tức thời hoặc không quá 120ms. Không phát video nền để tạo “sang trọng”.

## Shapes

Nút hành động có dạng pill như ảnh tham chiếu; card 12px, khung ảnh 16px. Đường viền 1px màu `border-rose`. Một vài ảnh vật liệu có thể bo vòm theo ảnh mẫu, nhưng không cắt ảnh người thành hình trang trí tùy tiện.

Giữ khoảng an toàn quanh mặt và quanh chữ thật trong thiệp. Hoa, phong bì, rèm và vải là tài nguyên ảnh trang trí độc lập, không dùng chúng làm nền lặp vô hạn hoặc đặt dưới nút khiến chữ khó đọc.

## Components

### Brand navigation

Logo là liên kết có tên truy cập “Lovea — Trang chủ”, về `/` và đầu trang. Điều hướng desktop dự kiến: Trang chủ, Về Lovea (anchor), Mẫu thiệp, Bảng giá, Hỗ trợ. Đích “Thiệp của tôi” giữ `/pages`; chỉ dùng chữ “Đăng nhập” khi có một luồng xác thực thật đã được xác nhận. Menu mobile có `aria-expanded`, đóng sau điều hướng và dùng được bằng Escape.

### Buttons and links

Một CTA chính cho mỗi nhóm quyết định: “Tạo thiệp miễn phí” → kho mẫu. CTA phụ mở thiệp demo khớp mockup. Chiều cao nút 48px, hit area tối thiểu 44×44px. Hover đổi màu, focus có viền; loading/disabled không xóa nhãn. Liên kết trong đoạn văn có gạch chân dễ phân biệt; nút icon có tên truy cập.

### Product media

Thiết bị tạo bằng HTML/CSS hoặc mockup đã được phép dùng; màn hình ghép ảnh chụp sản phẩm thật. Không raster hóa cả tiêu đề, CTA và nội dung trang thành một ảnh hero. Dùng ảnh CL122 đã xem trực quan cho gợi ý hero; các đường dẫn và crop cụ thể ở `media-plan.md`.

Chỉ có nút phát khi có video thật. Video có poster, `preload="none"`, `playsinline`, controls và phụ đề nếu có thoại; chỉ gắn nguồn khi được kích hoạt. Modal đóng được bằng Escape, quản lý focus, có fallback liên kết preview; không phát đồng thời hai media. Nội dung trong video phải giữ chính xác tên/ngày đang có trong mẫu.

### Template collection

Chọn CL122, CL66, CL74 và CL149 cho bản đề xuất ban đầu, không chép bốn ảnh không rõ nguồn từ ảnh tham chiếu. Ở desktop thấy bốn thẻ; mobile dùng cuộn ngang có nút trước/sau và tiêu đề thẻ đọc được. Không auto-rotate. Thẻ/nút preview và nút “Dùng mẫu” có hành vi riêng, không bọc button trong link/button khác.

### Benefits and features

Nhóm sáu lợi ích và tám tính năng dùng icon Lucide nét thống nhất, 20–24px. Chỉ nêu tính năng đã được xác nhận ở mức giao diện/luồng tương ứng; tránh suy từ icon trong ảnh sang cam kết tính năng backend đã hoàn thiện. Không dùng emoji hoặc icon to gây cạnh tranh với sản phẩm.

### Trust and pricing

Chỉ hiện số có nguồn. Số mẫu lấy từ danh mục; chưa có dữ liệu thì thay hai ô đánh giá/số thiệp bằng lợi ích phi số. Giá lấy cùng nguồn trang bảng giá. Ba thẻ vẫn giống cấu trúc ảnh tham chiếu, nhưng dùng ba gói có thật Free/Basic/Premium. Không tự tạo tier Đối tác hoặc giá “Liên hệ”. Nhận xét khách hàng chưa có chứng cứ thì dùng khối trải nghiệm sản phẩm, có nhãn đúng bản chất.

### FAQ, guides and final CTA

FAQ ưu tiên disclosure native hoặc control có `aria-expanded`; tiêu đề câu hỏi dùng font body. Ba bài cẩm nang lấy nội dung có thật và ảnh đúng đề tài. CTA cuối dùng ảnh ngang có safe zone hoặc một mảng giấy đỏ khi chưa có ảnh phù hợp; không phóng/cắt ảnh dọc thành banner làm mất mặt. Footer chỉ hiển thị liên hệ/social có đích được xác nhận; không thay `hello@cinelove.me` bằng một email Lovea tự suy ra.

## Do's and Don'ts

### Do

- Dùng bố cục và chất liệu từ ảnh tham chiếu, nhưng lấy dữ liệu sản phẩm từ dự án.
- Giữ DOM đọc được cho tên thương hiệu, tiêu đề, CTA, tên mẫu và giá.
- Xem ảnh/video ở kích thước thật, crop mobile/desktop và kiểm tra watermark trước khi duyệt.
- Tách `marketing` khỏi canvas/editor; scope CSS để các thay đổi không lan vào nội dung thiệp.
- Ghi rõ “có sẵn”, “cần chụp/quay”, “đề xuất” trong bàn giao tài nguyên.

### Don't

- Không đưa `hero-phones-clean.png` lên trang Lovea mới: kiểm tra trực quan vẫn thấy chữ CineLove và mockup không khớp mẫu CL42 được gắn khi click.
- Không chép “200+”, “50.000+ thiệp đã tạo”, “4,9/5”, giá/gói hoặc lời chứng thực từ ảnh tham chiếu.
- Không dùng ảnh ghép AI có chữ sai, UI giả, blur che logo, watermark, mặt méo hoặc nút đè lên mặt.
- Không sửa thông tin mẫu, dữ liệu người dùng, backend, admin hoặc hệ thiết kế admin để phục vụ trang giới thiệu.
- Không nhân bản nhiều nguồn giá, số mẫu, thông tin liên hệ hoặc nội dung bài viết.
