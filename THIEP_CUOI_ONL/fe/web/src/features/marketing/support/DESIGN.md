---
name: Lovea Support Center
description: Biến thể trang hỗ trợ trong nhận diện public Lovea, theo ảnh tham chiếu của người dùng.
colors:
  support-dark: "#2f060b"
  support-wine: "#80051f"
  support-accent: "#980c2b"
  support-heading: "#790b22"
  support-champagne: "#f3d8ad"
  support-gold: "#c6a06a"
  support-ivory: "#fdf6ed"
  support-card: "#fef6f0"
  support-border: "#ddc8b9"
  support-ink: "#382923"
  support-muted: "#75645d"
---

# Phạm vi

Chỉ `/ho-tro`; kế thừa logo, font, header/footer và các route hiện có. Đây là biến thể cục bộ, không thay hệ thiết kế public/admin/editor. Nguồn quyết định là ảnh tham chiếu và master prompt support117; đối chiếu bố cục trong `specs/117-support-center-reference/composition-review.md`.

# Hình thức và nhịp

Chín vùng: header overlay, hero nhung Burgundy, năm chủ đề, bốn bước, năm bài, FAQ, policy, CTA Ivory có hoa/lụa, footer Burgundy. Container86%, tối đa1280px; tablet24px/mobile20px mỗi bên. Ảnh trang trí tách khỏi chữ/điều khiển HTML. Hero dùng cutout stationery thực có sẵn; bốn màn hình quy trình là ảnh chụp sản phẩm thật.

Lovea Display serif nghiêng cho H1/H2; Inter cho văn bản và điều khiển, giữ đủ dấu tiếng Việt. H1 desktop44–65px, mobile40–52px; H2 chính29–39px; intro quy trình desktop25–34px. Văn bản12–16px, input mobile16px. Card radius13px, panel16px, search16px, button10px; chip pill. Token khai báo một lần tại `.lovea-support-page`.

Desktop giữ năm chủ đề/năm bài;901–1100px dùng nhịp laptop gọn, header48px, H142px, H226px và body12px;≤900px chuyển ba cột và xếp quy trình/FAQ;≤767px hero đặt ảnh dưới chữ, chủ đề hai cột, tab cuộn ngang;≤479px bài một cột. Nút chính mobile tối thiểu44px. Không scale toàn trang để giả khớp thiết kế. Bản1024 cao1734px so mốc tham chiếu1536px: khác198px, không tuyên bố pixel-perfect.

# Tương tác và chuyển động

Search không phân biệt dấu/hoa thường, kết hợp q/topic trên URL; kết quả đếm và có skeleton/error/retry/empty/reset. Mỗi bài đi đúng query article. Tab thủ công hỗ trợ ArrowLeft/Right/Home/End; panel chồng grid để không đổi chiều cao, panel ẩn dùng inert/aria-hidden. Chỉ mount ảnh của panel đang chọn. Phone nằm trong wrapper thiết bị; caption bên ngoài để không bị che.

Parallax chỉ nền/ảnh hero, biên độ6px/4px; dừng khi offscreen/ẩn tab. One-shot reveal650ms từ trạng thái vẫn nhìn thấy; chuyển bước350ms; FAQ240ms; hover card−3px, ảnh tối đa1.03. Không cập nhật React state mỗi frame, không scroll hijacking. Reduced motion bỏ parallax/reveal/biến đổi không gian và giữ phản hồi màu ngắn. Focus Burgundy/Champagne theo nền.

# Nội dung và bằng chứng

Không hứa nhập Excel, xếp bàn tự động, nhận diện người mở thiệp, bảo mật tuyệt đối hoặc thay đổi nháp tự cập nhật bản công khai. Đổi mẫu giữ thông tin chung nhưng cần kiểm tra bố cục; phải xuất bản lại để cập nhật thiệp đã chia sẻ. Bước4 là ảnh kiểm tra trước xuất bản, không giả trạng thái thành công. Giữ nội dung gốc của thiệp trong ảnh chụp, bao gồm credit studio nhỏ ở CL122.

Bằng chứng desktop/tablet/mobile, bốn bước, chức năng, performance và giới hạn ở `specs/117-support-center-reference/`. Không suy ra chứng nhận thiết bị thật/Core Web Vitals từ ảnh chụp.
