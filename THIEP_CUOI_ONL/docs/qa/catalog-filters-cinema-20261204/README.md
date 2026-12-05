# Bộ lọc phong cách điện ảnh — 04/12/2026

Đã hoàn tất cục bộ tại http://localhost:5183/mau-thiep; chưa xuất bản. Bản này tiếp nối bộ lọc nền giấy theo yêu cầu dùng phong cách điện ảnh của trang chính.

Nền rượu vang #2C1019, chữ kem #FFF6EF, dòng serif nghiêng màu hồng ấm #E4BCAF và màu hover #4E2330 lấy từ `lovea-cinema.css` hiện có. Desktop có tiêu đề lớn bên trái, lưới phong cách bên phải và hàng màu/hiệu ứng/sắp xếp phía dưới. Mobile giữ thanh phong cách cuộn ngang và nhóm tùy chọn thu gọn. Không thay hero, nội dung thiệp, dữ liệu danh mục, logic lựa chọn mẫu hoặc giao diện trang chính.

Nút đang chọn đảo nền kem, thông tin đang lọc vẫn có thể bỏ riêng. Focus kem được kiểm tra trên nền tối, thanh cuộn chừa khoảng trống để không cắt vòng focus. Các chuyển động chỉ là đổi màu 180ms và scale chấm màu trong mục tiêu chạm cố định; reduced motion bỏ transition.

## Kết quả

- `report.json`: **40 kiểm tra đạt**, không có JavaScript exception. Đã kiểm tra các bộ lọc và kết hợp, tìm Enter giữ focus, bỏ từng điều kiện, reset giữ sort, phân trang, query dài, kết quả rỗng, URL không hợp lệ, Space và touch, lựa chọn từ URL, focus trong thanh cuộn và reduced motion.
- Render thực tế tại **320, 390, 768, 1024, 1440px**: không tràn ngang; control hiển thị cao ít nhất 44px. Có 12 ảnh chụp trạng thái. Đã xem ảnh desktop, tablet, mobile mở bộ lọc và focus trên phong cách cuối của thanh ngang.
- `contrast.json`: chữ chính/nền tối **16,47:1**, chữ phụ **10,13:1**, nét control **5,19:1**, chữ trên lựa chọn đang bật **10,19:1**, focus **16,47:1**. Đây là các cặp màu được đo, không phải chứng nhận WCAG toàn trang.
- Detector có phạm vi `CatalogPage.tsx` và `lovea-catalog-filters.css`: `[]`. Build/lint frontend đạt; còn cảnh báo có sẵn của editor/invitation và bundle lớn.
- Native Impeccable shot đã chụp trang chủ để đối chiếu và trang mẫu sau sửa ở desktop/mobile. Graphify được cập nhật sau đợt sửa.

Chạy lại từ workspace root:

```powershell
$env:QA_OUTPUT_DIR = 'THIEP_CUOI_ONL/docs/qa/catalog-filters-cinema-20261204'
node THIEP_CUOI_ONL/docs/qa/catalog-filters-20261204/verify.cjs
```

Giới hạn: Chromium trên máy phát triển, chạm giả lập; chưa xác minh trên Safari/iOS, điện thoại hoặc trình đọc màn hình thật. Kiểm tra 720px tương đương không gian bố cục 1440px khi zoom 200%, chưa thay thế kiểm tra mọi hành vi browser zoom. Không đo FPS. Link localhost chỉ dùng trên máy đang chạy dự án.
