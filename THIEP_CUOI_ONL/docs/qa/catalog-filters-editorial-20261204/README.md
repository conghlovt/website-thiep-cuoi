# Bộ lọc Lovea — thiết kế biên tập điện ảnh

Hoàn tất cục bộ ngày 04/12/2026: http://localhost:5183/mau-thiep. Chưa xuất bản.

Thiết kế thay cấu trúc lưới ô chọn của bản trước bằng chữ serif lớn, tên phong cách như mục lục biên tập, số lượng nhỏ đặt cao và nét gạch phản hồi lựa chọn. Tiêu đề “Gu thiệp. Chất riêng.” dùng tương quan chữ đứng–nghiêng của trang chính. Hai ảnh đại diện lấy từ danh mục thật của phong cách đang chọn, xếp nghiêng như ảnh giấy; ưu tiên lượt dùng, loại đường dẫn `/covers/`, giữ tỷ lệ và không cắt ảnh. Không thêm nội dung thiệp hoặc demo tự mở.

Chuyển động chỉ ở nét gạch khi hover/chọn, màu control và độ nghiêng của ảnh giấy khi hover tiêu đề; vùng bấm không di chuyển. Reduced motion giữ ảnh tĩnh và bỏ transition. Mobile giữ thanh phong cách cuộn ngang, bộ lọc bổ sung thu gọn, focus và nút chạm rõ.

## Đã kiểm tra

- **48 kiểm tra đạt**, không có JavaScript exception: lọc kết hợp, tìm bằng Enter giữ focus, bỏ từng điều kiện, reset giữ sort, phân trang, URL không hợp lệ, query dài và kết quả rỗng, Space/chạm, reduced motion, vùng chạm và vòng focus trong thanh cuộn.
- Render tại **320, 390, 768, 1024, 1440px**, không tràn ngang. Đã xem desktop, tablet, mobile mở/thu gọn và trạng thái focus. Có 12 ảnh chụp thật trong thư mục này.
- Hai ảnh của cả 8 lựa chọn phong cách đều tải được, `object-fit: contain`, không dùng URL bìa. Danh sách URL có trong `report.json`; nguồn ảnh dùng lại các tài nguyên của kho mẫu. Đã xem hai ảnh mặc định ở desktop/mobile, không tuyên bố đã rà pixel từng tài nguyên của toàn bộ kho.
- Build/lint frontend đạt; còn cảnh báo có sẵn ở editor/invitation và kích thước bundle.
- Detector có ba lưu ý được giữ ở `detector.json`: Inter bị báo phổ biến nhưng là font Lovea đã xác định, bóng đen 24% phục vụ ảnh giấy, cỡ chữ phong cách mobile 24px đã được ghi thêm vào DESIGN.md. Không bỏ font thương hiệu để chạy theo detector; không tắt quy tắc toàn dự án.
- Giữ các cặp màu đã đo ở bản điện ảnh trước: chữ chính/nền tối 16,47:1, chữ phụ 10,13:1, focus 16,47:1; phong cách chưa chọn có cả nhãn chữ, phong cách đã chọn có nét gạch.

Chạy lại từ workspace root:

```powershell
$env:QA_OUTPUT_DIR = 'THIEP_CUOI_ONL/docs/qa/catalog-filters-editorial-20261204'
node THIEP_CUOI_ONL/docs/qa/catalog-filters-20261204/verify.cjs
```

Phạm vi chỉ bộ lọc và tài liệu/QA tương ứng; không sửa trang chính, dữ liệu danh mục, thiệp, editor hoặc backend. Kiểm tra bằng Chromium, chạm giả lập; chưa xác minh Safari/iOS, điện thoại hoặc trình đọc màn hình thật. Link localhost chỉ dùng trên máy chạy dự án.
