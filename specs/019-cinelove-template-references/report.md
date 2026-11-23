# Mã tham chiếu cho 188 mẫu CineLove

Đã thêm mã ổn định CL-001 đến CL-188 cho toàn bộ kho CineLove. Các mẫu có mã C số giữ cùng phần số, chẳng hạn C42 được hiển thị CL-042. Những mẫu dùng mã tên hoặc mã sự kiện nhận các số còn trống. Bảng ánh xạ lưu cố định theo ID trong `frontend/src/services/cineLoveTemplateReferences.json`, vì vậy lọc và sắp xếp không làm đổi mã.

Mã xuất hiện trên ô mẫu kể cả VIP/miễn phí, tiêu đề cửa sổ chi tiết, tiêu đề Video demo và bộ chọn đổi mẫu trong editor. Có thể tìm theo CL-042 hoặc CL042, các mã cũ vẫn nằm trong dữ liệu tìm kiếm. Tùy chọn Mã mẫu tăng dần giúp duyệt theo thứ tự.

![Danh sách đánh số](catalog-numbered.png)
![Chi tiết C42](detail-numbered.png)

## Kiểm tra

- 188 ID đều có ánh xạ, 188 mã duy nhất và đủ dải CL-001–CL-188. Toàn bộ mã C số hiện có giữ đúng phần số.
- Development và production đều render đủ 188 nhãn qua đường vào danh sách mẫu.
- Tìm CL-042 trả đúng `cl-thiep-cuoi-42`, cửa sổ chi tiết hiển thị CL-042 và sắp xếp tăng dần bắt đầu CL-001.
- Kho Chung Đôi hiển thị riêng với các mã hiện có.
- Build production và lint thành công, 8 cảnh báo lint có sẵn.

Bằng chứng có trong [development.json](development.json) và [production.json](production.json). Đã tắt các máy chủ và Chrome kiểm thử sau nghiệm thu.
