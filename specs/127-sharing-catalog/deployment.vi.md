# Phục vụ link thiệp có metadata

`npm run build` tạo bản web. `npm start` trong `THIEP_CUOI_ONL/fe/web` phục vụ bản build, chèn Open Graph ngay trong HTML của `/thiep/:slug`, proxy API và phục vụ ảnh/nội dung thiệp. Dùng Node có hỗ trợ chạy TypeScript bằng type stripping (cùng runtime đang dùng để kiểm tra dự án).

Biến môi trường:

- `LOVEA_API_INTERNAL_URL`: địa chỉ backend nội bộ, mặc định `http://127.0.0.1:8093`.
- `LOVEA_PUBLIC_ORIGIN`: origin HTTPS công khai, ví dụ `https://ten-mien-cua-ban.vn`. Đặt đúng khi chạy sau reverse proxy HTTPS để ảnh và canonical URL có địa chỉ công khai đúng.
- `HOST`, `PORT`: giao diện/port lắng nghe, mặc định `0.0.0.0:5183`.

Vite dev và `npm run preview` cũng hỗ trợ metadata. Nếu hạ tầng đang phục vụ riêng thư mục dist bằng static hosting, cần chuyển route thiệp qua server trên hoặc một lớp render HTML tương đương; chỉ sửa thẻ meta bằng JavaScript trong trình duyệt không đáp ứng crawler không chạy JavaScript.

Link công khai cần truy cập được từ Internet để ứng dụng chat lấy ảnh. Metadata lấy từ snapshot xuất bản; lưu nháp không thay preview link. Nền tảng nhận link quyết định kiểu hiển thị và thời gian cache, nên preview cũ có thể cần được làm mới ở nền tảng đó. Không đổi link cá nhân hoặc tiết lộ tên khách vào canonical/metadata.

Tham khảo: [Open Graph](https://ogp.me/), [Vite SSR middleware](https://vite.dev/guide/ssr.html).
