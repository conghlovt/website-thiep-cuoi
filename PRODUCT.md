# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + React Router v7 + Lucide React in standalone `THIEP_CUOI_ONL/fe/admin` (port 5184), matching the sibling `THIEP_CUOI_ONL/fe/web` toolchain.

## Users

Chủ sở hữu và người vận hành trực tiếp nền tảng thiệp cưới online **Chung Đôi × CineLove**, làm việc nhiều giờ mỗi ngày trên trình duyệt desktop (và kiểm tra nhanh trên điện thoại) để duyệt kho mẫu thiệp, đối soát chuyển khoản VietQR, xử lý lỗi xuất bản thiệp khách, chăm sóc khách hàng và theo dõi tài chính dự án.

## Product Purpose

Cổng quản trị tập trung giúp chủ sở hữu điều phối toàn bộ vòng đời sản phẩm thiệp cưới online: từ biên tập mẫu thiệp (bìa, ảnh demo, bố cục, hiệu ứng mở bìa và cuộn), quản lý thiệp khách đang chạy, kiểm soát đơn hàng và hoàn tiền, cấu hình gói giá, đến minh bạch dòng tiền kinh doanh, chi phí vận hành và nguồn vốn chủ sở hữu.

## Positioning

Khác với các bảng điều khiển quản trị chung chung, hệ thống tích hợp trực tiếp **studio cấu hình hiệu ứng mở bìa & cuộn kèm khung xem trước điện thoại tức thời** ngay cạnh sổ sách đối soát VietQR, thiệp khách và kế toán vốn dự án trong cùng một không gian thống nhất.

## Operating Context

- Làm việc tập trung trong giờ hành chính lẫn kiểm tra buổi tối, đòi hỏi chế độ sáng dịu mắt mặc định (**Frosted Daylight Pearl**) kèm nút chuyển nhanh sang **Obsidian Dark Glass**.
- Đơn vị tiền tệ mặc định là VND; mã đơn hàng, nội dung chuyển khoản VietQR, đường dẫn slug và chỉ số lượt xem/RSVP cần hiển thị bằng chữ số thẳng hàng (`tabular-nums`).
- Giai đoạn hiện tại chỉ triển khai frontend độc lập (`chưa làm backend`), sử dụng dữ liệu mẫu tiếng Việt sát thực tế có lưu trạng thái vào `localStorage` và nút khôi phục dữ liệu mẫu.

## Capabilities and Constraints

- Bao phủ đúng 8 nhóm chức năng và 19 đường dẫn con theo sitemap (`/admin`, `/admin/templates*`, `/admin/invitations*`, `/admin/orders*`, `/admin/customers*`, `/admin/plans*`, `/admin/finance*`, `/admin/settings/*`).
- Tách biệt hoàn toàn khỏi `THIEP_CUOI_ONL/fe/web` (port 5183) và `THIEP_CUOI_ONL/be`; không sửa đổi các tệp nguồn hiện có ngoài thư mục `THIEP_CUOI_ONL/fe/admin` khi chỉ làm giao diện quản trị.
- Tài nguyên xem trước mẫu thiệp phải tự chủ hoàn toàn (không phụ thuộc thư mục `public/legacy` vốn không tồn tại trong worktree này).

## Brand Commitments

- Thương hiệu quản trị: **Chung Đôi × CineLove Admin** (hệ sinh thái thiệp cưới & sự kiện online Việt Nam).
- Thẩm mỹ do người dùng chỉ định: **Liquid Glass** ở chế độ **Frosted Daylight Pearl** mặc định kèm nút chuyển **Obsidian Dark Glass**.

## Evidence on Hand

- Các loại mẫu thiệp, phân loại gói (`FREE`, `BASIC`, `PREMIUM`), danh sách 8 hiệu ứng mở bìa (`NONE`, `ENVELOPE`, `PHOTO_FRAME`, `SLIDING_DOOR`, `CURTAIN`, `IPHONE_SCREEN`, `MOTION_INTRO`, `PHOTOBOOTH`), quy trình VietQR và cấu trúc domain được đối chiếu từ `THIEP_CUOI_ONL/fe/web/src/types/domain.ts` và `orderService.ts`.
- Số liệu giao dịch, doanh thu tháng, chi phí vận hành và nguồn vốn là dữ liệu minh họa tổng hợp phục vụ vận hành thử nghiệm FE-only (được gắn nhãn rõ và có nút khôi phục dữ liệu mẫu).

## Product Principles

1. **Tác vụ ưu tiên lên hàng đầu**: Việc cần xử lý (đơn chờ đối soát, lỗi xuất bản thiệp, hoàn tiền) luôn nằm ngay vùng đầu tiên để xử lý trong vài giây.
2. **Xem trước trực tiếp khi biên tập**: Mọi chỉnh sửa bìa, bố cục, hiệu ứng mở bìa và cuộn phải phản hồi ngay trên khung điện thoại tương tác.
3. **Liên thông sổ sách không sai lệch**: Xác nhận thu tiền, hoàn tiền, thêm chi phí và góp vốn phản ánh đồng bộ vào dòng tiền tài chính.
4. **Kính lỏng phục vụ độ rõ**: Hiệu ứng kính mờ khúc xạ phân tách khung điều hướng và tầng nổi, giữ nền đọc bảng số liệu phẳng thoáng và tương phản cao.
