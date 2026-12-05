# Đồng bộ cấu trúc giao diện public từ catalog —096

Đã mở rộng chuẩn catalog sang bố cục đầu trang và cách tổ chức nội dung của11 route public. Đây là đợt tiếp theo sau chuẩn màu/chữ/control095.

Preview cục bộ: [Trang chủ](http://localhost:5183/) · [Giới thiệu](http://localhost:5183/ve-lovea) · [Hướng dẫn](http://localhost:5183/huong-dan) · [Thiệp của tôi](http://localhost:5183/pages). Link localhost chỉ dùng trên máy chạy dự án; chưa xuất bản/chưa xác minh truy cập từ thiết bị khác.

## Giao diện đã triển khai

| Nhóm | Thay đổi |
|---|---|
| Home |Header trong suốt theo catalog, chữ serif italic, cùng vật liệu Burgundy–Champagne; giữ khung xem thiệp và hai hàng marquee |
| Giới thiệu/Giá/Hỗ trợ |Phần mở đầu dưới header trong suốt, tiêu đề Champagne, ảnh có khung giấy, dải phim ở góc và chuyển nền xuống Ivory |
| Hướng dẫn/Pháp lý/Thiệp của tôi |`PublicDocumentHero` đặt tiêu đề/mô tả/điều khiển hiện có trên masthead nhung tràn ngang; phần bài viết/dữ liệu nằm trong body-container giấy bên dưới |
| Bộ sưu tập |Breadcrumb, tên bộ sưu tập và số lượng thật chuyển vào cùng masthead; bộ lọc/Card giữ bên dưới |
| Đăng nhập/đăng ký |Khung ảnh và form giấy trong cảnh nhung, cùng màu/chữ/control; giữ header giấy để tương phản với ảnh sáng |

Menu và sidebar đã thu gọn từ095 giữ nguyên: sidebar200/192px, menu điện thoại240px, chữ navigation13px và vùng chạm44px. Menu trên hero có nền Burgundy riêng để không chìm trên hoa sáng; chuyển trang qua header sẽ đóng menu. CTA chỉ cuộn đến kho mẫu khi đang ở đúng `/mau-thiep`; các trang khác vẫn điều hướng bình thường.

Không nhân đôi H1 hoặc vẽ chữ/nút trong bitmap; không dùng100vw/margin âm để giả tràn ngang. Mọi tiêu đề, nội dung bài, giá, số mẫu, form, URL, callback và dữ liệu thiệp hiện có được giữ. Không sửa nguồn ảnh, bìa, mở thiệp, animation gốc hoặc admin/editor.

## Mã và tài liệu

Trong `THIEP_CUOI_ONL/frontend/src/`:

- `styles/lovea-public-world.css` mới: khung bố cục chung, clearance header, vật liệu, type, ảnh, mobile và nút menu có tương phản ổn định.
- `features/marketing/pages/PublicPageParts.tsx`: wrapper `PublicDocumentHero` dùng chung.
- `components/layout/Header.tsx`: `hasDarkHero` và `isCatalog` riêng; reuse trạng thái header theo cuộn; đóng menu khi chuyển trang.
- `app/router/AppRouter.tsx`: bỏ top-padding cũ ở main, dành chiều cao tải route; masthead tự chừa khoảng trống cho header.
- `pages/GuidePage.tsx`, `LegalPage.tsx`, `MyPagesPage.tsx`, `TemplatesPage.tsx`: đưa khối tiêu đề sẵn có ra ngoài body-container và dùng wrapper chung.

DESIGN.md và sidecar ghi các vai trò chữ/masthead và giới hạn phạm vi mới. Graphify đã cập nhật. Không commit/push trong đợt này.

## Kiểm tra thực tế

- **166/166 kiểm tra Chrome đạt**,11 route ×1440/820/390px; catalog thêm1728/1280/820/360px. Mỗi trang đúng một H1, không tràn ngang, header đúng biến thể, palette thống nhất; lựa chọn/filter/reset thật hoạt động; controls mobile44px; menu240px/13px và Escape trả focus; không có ngoại lệ JavaScript trong bộ kiểm tra.
- **11/11 kiểm tra bổ sung đạt:** header vẫn đọc được khi cuộn ở8 route được mở rộng; CTA đưa về catalog và đóng menu; Home vẫn chỉ dừng đúng hàng có preview, cuộn dọc giải phóng hai hàng.
- Build/TypeScript và lint đạt;7 warning lint có sẵn ngoài phạm vi. Workspace gate vẫn có lỗi nền đã biết: catalog FE/BE khác nhau, thiếu archive/investigation; không sửa dữ liệu ngoài yêu cầu.
- Detector có một advisory về đầu mút clamp40–68px. Vai trò chữ này đã được ghi vào DESIGN.md từ mã thực tế; không chạy detector lần hai, không coi scan là chứng nhận toàn giao diện.
- Review mã/ảnh độc lập đã chỉ ra menu Ivory trên ảnh hoa sáng tại Home820. Đã sửa bằng nền Burgundy riêng, chụp lại và reviewer xác nhận **resolved/ship cho finding này**. Đây là review ảnh/mã được cung cấp, không phải chứng nhận browser độc lập toàn ứng dụng.

## Bằng chứng

[Tổng hợp desktop](evidence/overview-1440.jpg) · [Tổng hợp mobile](evidence/overview-390.jpg) · [Home tablet sau sửa menu](evidence/home-820.png) · [166 kiểm tra](verification.json) · [11 kiểm tra bổ sung](extended.json) · [Verdict finding menu](peer-review.md).

Giới hạn: kiểm tra mới dùng Chrome headless/emulation, chưa kiểm tra thiết bị iOS/Android thật hoặc mọi browser. Không phát sinh tài khoản hay sửa/xuất bản thiệp thật để kiểm tra CSS; không khẳng định thành công luồng xác thực backend. Các ảnh tổng hợp là bản thu nhỏ của screenshot đã render; không phải ảnh mockup hay pixel-diff với tham chiếu ban đầu.
