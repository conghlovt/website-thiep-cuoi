# Kết quả kiểm tra cuối: tên dài trên 63 mẫu

Phép dò Playwright đã mở đủ 63 mẫu bằng tài khoản giả lập; các lệnh ghi API bị chặn. 13 mẫu có hit-test ký tự ở phía trên một node ảnh. Ảnh chụp vùng liên quan đã được xem trực quan để phân loại; hit-test có thể nhầm ảnh trong suốt, trang khác trong thiệp nhiều trang hoặc node trang trí.

## Mẫu đã xử lý và kiểm chứng

- C43: hai cột tên bìa được thu về hai vùng hai bên biểu tượng trung tâm; tên dài đọc được và không giao nhau. Playwright C43 đạt.
- C23, C46, C48, C50, C52, C55, C59, C61, C62, C63, C85, C101, C117, C122, C123, C138 và các mẫu ghép tên C60/C69/C72/C99/C114/C118: điều chỉnh vị trí/cỡ chữ/không gian và kiểm tra bằng test theo từng mẫu.

## Hit-test còn lại sau xem ảnh

| Mẫu | Phân loại |
|---|---|
| C26 | Báo động giả: trang nội dung và ảnh ở trang khác trong thiệp; bìa không bị che. |
| C43 | Đã sửa: hai cột tên tách khỏi biểu tượng. |
| C101 | Ảnh vùng liên quan không cho thấy ảnh che chữ; hit-test chạm ảnh trang trí/lớp ảnh. |
| C88 | Tên rõ; vùng chim trang trí không che chữ. |
| C63 | Tên nhỏ nhưng nằm trong khoảng trống giữa hai họa tiết chim; không bị ảnh che. |
| C85 | Tên hiển thị trên ảnh cưới theo thiết kế nền; ảnh vẫn đủ tương phản để đọc. |
| C58 | Tên nằm ở dải sáng cạnh ảnh cô dâu; không bị ảnh che. |
| C59 | Tên nằm trên nền trắng phía trên ảnh; không bị ảnh che. |
| C151 | Tên nằm phía dưới ảnh và hoa; đọc được. |
| C122 | Hai cột tên ở hai phía biểu tượng; không giao nhau hoặc bị ảnh che. |
| C123 | Tên hai dòng nằm giữa vùng trang trí; không bị ảnh che. |
| C150 | Tên nằm dưới cụm ảnh/hoa, không bị che. |
| C118 | Hit ở mép vùng ảnh trang sau; chữ trong vùng đã xem không bị ảnh che. |

## Kiểm tra tự động cuối

- Playwright hồi quy: 21/21 qua trước lần sửa C43; sau lần chỉnh cuối 15/15 ca liên quan qua, gồm C43.
- `npx tsc -b`: qua.
- Security-audit diff review độc lập: không có phát hiện; phiên bản cuối đã được gửi xác nhận.
- Dữ liệu mẫu giả lập, API ghi bị chặn.
