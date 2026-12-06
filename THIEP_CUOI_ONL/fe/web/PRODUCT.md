# Lovea — public frontend

Lovea là thương hiệu thống nhất của website và trang quản trị theo yêu cầu chủ dự án ngày 06/12/2026. Tài liệu này mô tả website giới thiệu và trải nghiệm thiệp cưới trong ứng dụng `fe/web`; ngữ cảnh quản trị nằm tại PRODUCT.md ở gốc workspace.

## Platform

web

React + TypeScript + Vite, dùng thanh điều hướng và bộ định tuyến hiện có. Khách truy cập từ máy tính hoặc điện thoại, thường qua một đường dẫn chia sẻ.

## Users

Cặp đôi đang chuẩn bị cưới, muốn xem mẫu trước khi lựa chọn, cá nhân hóa nội dung và gửi thiệp cho khách. Người dùng có thể chưa quen công cụ thiết kế và cần nhìn thấy kết quả thật trước khi quyết định.

## Product Purpose

Giúp người dùng khám phá mẫu thiệp cưới, chỉnh sửa thiệp, xem trước và chia sẻ kết quả. Trang chủ thuyết phục bằng sản phẩm có thật, sau đó đưa khách vào kho mẫu hiện có.

## Product Truth

- Logo Lovea dẫn về `/`, đồng thời về đầu trang khi đang ở trang chủ. Các route di sản bên ngoài landing giữ nguyên phạm vi.
- Kho đang có 157 mẫu cưới; số này phải lấy từ danh mục, không giữ cứng trong nội dung quảng cáo.
- Giá cấu hình hiện tại: Free 0đ, Basic 199.000đ, Premium 299.000đ. Đây là dữ liệu cấu hình được đọc ngày 03/12/2026, không phải xác nhận giao dịch đang vận hành.
- Các luồng lựa chọn mẫu, bản nháp, editor và preview đã có mã nguồn. Hiệu quả backend, số khách, số thiệp đã tạo và mức đánh giá chưa được kiểm chứng trong đợt này.
- Mã nguồn, nhãn nguồn mẫu và đường dẫn demo hiện hành dùng Lovea. Identity mẫu/thiệp, tài nguyên gốc và alias di sản được giữ để dữ liệu đã lưu tiếp tục hoạt động.

## Brand Commitments

Theo ảnh người dùng cung cấp: màu kem ấm, đỏ rượu vang, serif có dấu tiếng Việt đẹp, chất liệu giấy/vải và hoa cưới tiết chế. Chứng minh giá trị bằng ảnh thiệp và editor thật. Không dùng chữ AI trong màn hình mockup, số liệu giả hoặc nút phát không có nội dung.

## Scope of Current Work

Spec105 bổ sung avatar Google/initials và khu vực tài khoản `/dashboard/*` theo ảnh người dùng: tổng quan, thiệp, hồ sơ cưới, website, lời chúc, RSVP, gói, yêu thích và hỗ trợ. Loại Video dạm ngõ, LED, quà tặng và credit AI; không dựng ví hoặc thông báo giả. Data cloud và nháp thiết bị có nhãn nguồn; Google/email thành công vào dashboard, các trang public/editor/thiệp giữ riêng. Đã kiểm tra API cục bộ và browser fixture; chưa thực hiện consent Google thay người dùng. Hồ sơ ở `../../specs/105-account-dashboard/`.

Đã triển khai trang giới thiệu theo DESIGN.md và kiểm tra render thực tế; chưa xuất bản. Đặc tả, nguồn bằng chứng và kế hoạch media nằm tại `../../specs/085-lovea-introduction/`.

Đợt tiếp theo086 tách sáu trang công khai/tài khoản, bỏ mục Trang chủ khỏi menu. Email login/register nối authService hiện có; Google/Facebook chưa kết nối theo quyết định người dùng. Không bổ sung OAuth, gói Studio, thông tin liên hệ hoặc mốc lịch sử không có bằng chứng. Không thay đổi be/admin hoặc dữ liệu thiệp.

Đợt087 làm mới trang chính theo phong cách điện ảnh trong nhận diện Lovea: cảnh ảnh/bìa đổi sau thao tác, bộ sưu tập có chiều sâu và phần nhập thử tên khách mời được ghi rõ chưa lưu. Không tạo video giả, không tự mở thiệp hoặc sửa thông tin mẫu. Sáu route công khai và luồng tài khoản086 giữ nguyên.

Đợt088 thay ảnh đại diện thẻ mẫu bằng nội dung bên trong, giữ bìa cho demo/chi tiết; gallery phản hồi cuộn bằng parallax có giảm chuyển động. Canonical cover assets và dữ liệu mẫu vẫn giữ nguyên, chỉ lớp trình bày chọn nguồn ảnh theo ngữ cảnh.

## Homepage reference106 — 04/12/2026

Home triển khai13regiontheoảnhngườidùngvàprompt, logo/menuđượccângiữLovea; bộsưu tập haihànggiữnguyênDOM/engine/preview. Dùngposterảnhsạch vàlinkhướngdẫn/demo vìkhôngcóvideo; dùngcaseThiệpmẫu thayreviewchưaxácminh,157mẫu vàgiáthật0/199k/299k. Sựkiệnchưacómẫu ghiSắpra mắt. Khôngnewsletter/social/billinggiả; auth/account/editor/thiệp khôngđổinghiệpvụ.

## Unified brand — 06/12/2026
Lovea là thương hiệu duy nhất trên toàn website và quản trị theo yêu cầu chủ dự án. Namespace editor/nguồn mẫu mới dùng Lovea; adapter dữ liệu cũ và tài nguyên gốc giữ tương thích để bảo toàn thiệp đã tạo. Mã CL là identity ổn định, không đổi tên hoặc nhân bản mẫu.
