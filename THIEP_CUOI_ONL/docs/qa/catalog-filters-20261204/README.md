# Bộ lọc kho mẫu Lovea — 04/12/2026

Đã hoàn tất cục bộ tại http://127.0.0.1:5183/mau-thiep. Chỉ thay phần lọc của kho mẫu công khai; không sửa dữ liệu, bìa, demo, editor hay backend.

- Phong cách thành các nút gọn kèm số mẫu trong từng nhóm. Đây là tổng số mẫu của phong cách, không phải số kết quả sau khi ghép thêm màu/hiệu ứng.
- Màu dùng palette từ `COLOR_CATEGORY_OPTIONS`, có tên truy cập, tooltip, dấu tick và trạng thái nhấn. Hiệu ứng/sắp xếp giữ select native.
- Điều kiện đang lọc có thể bỏ riêng. Xóa bộ lọc giữ thứ tự sắp xếp, trả focus về nút Tất cả; không làm mất input tìm kiếm sau Enter.
- Mobile dùng thanh phong cách cuộn ngang và nút mở/thu gọn màu, hiệu ứng, sắp xếp. Điều kiện đang chọn vẫn hiện khi thu gọn; URL chọn sẵn một phong cách sẽ đưa nút đó vào vùng nhìn thấy của thanh ngang.
- Bộ lọc là một dải công cụ giấy–mực đỏ, chia nhóm bằng khoảng cách và đường kẻ. Không thêm lớp kính, modal hoặc chuyển động vào kết quả thiệp.

## Bằng chứng kiểm tra

`report.json`: **38 kiểm tra đạt**, không có JavaScript exception trong lượt kiểm tra Chromium. `verify.cjs` có thể chạy lại từ workspace root:

```powershell
node THIEP_CUOI_ONL/docs/qa/catalog-filters-20261204/verify.cjs
```

Kiểm tra lọc phong cách, màu, hiệu ứng và kết hợp màu–hiệu ứng với dữ liệu danh mục; bỏ từng điều kiện; reset giữ sort; đổi bộ lọc trả về trang 1; tìm bằng Enter giữ focus; query dài 120 ký tự không có kết quả và phục hồi; URL không hợp lệ; phân trang cuối; Space và chạm mở/thu gọn; reduced motion. Các control hiện ra có chiều cao ít nhất 44px.

Đã xem bản render thực tế tại 320, 390, 768, 1024 và 1440px; không tràn ngang trang. 720px được dùng để kiểm tra bố cục tương đương desktop 1440px khi zoom 200%; không coi đây là xác nhận mọi hành vi zoom của mọi trình duyệt. Có 10 ảnh chụp trạng thái trong thư mục này.

Build và lint frontend đạt. Lint còn cảnh báo cũ ở editor/invitation; bundle lớn có cảnh báo cũ. Detector chạy đúng ngữ cảnh `frontend/DESIGN.md`: không có finding ở `CatalogPage.tsx` hoặc CSS bộ lọc mới; 40 advisory về token trong các quy tắc có sẵn của `lovea-pages.css` được lưu tại `detector.json`, ngoài phần filter cũ đã loại bỏ. Không thay toàn bộ hệ thiết kế để xử lý advisory ngoài phạm vi.

Một lượt review độc lập đã xem desktop, mobile, tablet, kết quả lọc và kết quả rỗng: **ship**. Góp ý về tên truy cập của hai select đã sửa cho khớp nhãn hiển thị.

Giới hạn: kiểm tra bằng Chromium trên máy phát triển và touch giả lập; chưa kiểm tra Safari/iOS, điện thoại thật hoặc trình đọc màn hình thật. Không tuyên bố đo FPS. Chưa xuất bản; localhost chỉ truy cập trên máy chạy dự án.
