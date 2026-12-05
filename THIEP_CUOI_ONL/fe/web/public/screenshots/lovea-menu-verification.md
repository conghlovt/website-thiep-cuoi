# Đồng bộ menu Về Lovea — kiểm tra trình duyệt

Ngày: 04/12/2026. Bản cục bộ tại `http://localhost:5183`, chưa commit/push hoặc xuất bản.

## Kết quả

Header công khai dùng chung geometry của trang Về Lovea: khung89%/max1280px, chiều cao clamp60–78px trên desktop,64px trên tablet/mobile, logo và chữ menu11px trên desktop, nút pill tương ứng. Popup mobile giữ240px, chữ13px và vùng chạm44px. Nội dung thiệp, editor/admin, Google/email và bố cục nội dung các trang không đổi.

Trước sửa, Chrome1440px đo được About78px/logo37px/nav11px position static; Home/catalog/plans/support72px/logo30px/nav13px position fixed. `Header.tsx` chỉ bật lớp reference cho About/account, nên các trang khác tiếp tục lấy kiểu cũ.

## File thay đổi

- `src/components/layout/Header.tsx`: bật lớp reference cho mọi lần Header công khai được render; chia sẻ đóng popup khi bấm ngoài/đổi focus; biểu tượng hành động dùng cùng cấu trúc.
- `src/styles/lovea-reference-header.css`: giữ geometry About đã có, bổ sung palette giấy cho route sáng và style logout tải sớm để không phụ thuộc thứ tự truy cập các trang.
- `DESIGN.md`, `.impeccable/design.json`, surface tài khoản: cập nhật phạm vi header dùng chung, giữ nguyên palette/token và bằng chứng lịch sử.

## Nghiệm thu

| Kiểm tra | Kết quả |
|---|---|
| Chrome,10 route ×5 chiều rộng320/390/820/1024/1440px | 50/50 khớp geometry About tại cùng kích thước; control trong viewport, không chồng nav/hành động, aria-current đúng |
| Route đã render | Về Lovea, trang chủ, mẫu thiệp, bảng giá, hỗ trợ, đăng nhập, đăng ký, hướng dẫn, pháp lý, Thiệp của tôi |
| Popup390px ở7 route chính | Mở bằng chạm giả lập, Escape trả focus, bấm ngoài, focus ngoài, chọn link đóng popup đều đạt; cùng5 mục khi chưa đăng nhập |
| Trạng thái đã đăng nhập,4 route | UI giả lập profile riêng trong browser QA; logout đọc rõ trên nền tối, đổi Wine khi cuộn/nền sáng, vùng chạm44px và không chồng chữ |
| Microsoft Edge390/1440px | 8 render trên About/Home/catalog/login khớp About; mở popup và Escape đúng |
| Build/lint | Cả hai mã0; lint còn7 cảnh báo cũ ngoài Header |
| Runtime exception ở lượt cuối | Không có trên Chrome hoặc Edge |
| Graphify | Cập nhật code-only đúng phạm vi THIEP_CUOI_ONL và xuất lại HTML |

File bằng chứng: `baseline.json`, `chrome-render-results.json`, `chrome-results.json`, `edge-results.json` và `evidence/`. Đã xem trực tiếp ảnh desktop trang chủ, mobile catalog và popup mobile sau sửa. Font tải qua helper trước khi chụp.

Lượt đầu helper chạm dùng giới hạn y100 dành cho thẻ mẫu nên không chạm được nút header; đã sửa helper QA về đúng tâm control. Một lượt tổng hợp trước bị timeout Runtime.evaluate, không được dùng làm bằng chứng đạt. Lượt cuối lưu đủ50 render và hoàn tất tương tác; không sửa ứng dụng để bỏ qua các kiểm tra đó.

## Giới hạn

Chrome/Edge là browser chạy thật với viewport và touch được giả lập qua CDP; không chứng nhận thao tác trên thiết bị vật lý, Safari iOS/Firefox hoặc toàn bộ accessibility của website. Trạng thái đăng nhập giả lập chỉ kiểm tra header, không phải bằng chứng consent Google hay API tài khoản thật. Không thay đổi chuyển động trang chủ hoặc animation thiệp. Link localhost chỉ mở trên máy đang chạy dự án, không truy cập từ thiết bị khác qua Internet.
