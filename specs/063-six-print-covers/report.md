# Báo cáo kiểm tra bìa thiệp CL24, CL54, CL101, CL79, CL92 và CL91

| Mẫu | Bố cục bìa | Ngày hiển thị |
| --- | --- | --- |
| CL24 | Bìa tạp chí hai cột, nền kem, chữ đỏ gạch | 20/09/2025 |
| CL54 | Nền lam đậm, góc hoa hồng cắt từ họa tiết thiệp gốc | 28/02/2026 |
| CL101 | Giấy ngà, chỉ viền xanh và ảnh studio ở giữa | 29/11/2026 |
| CL79 | Ảnh vườn tràn mép, tên đặt trên ảnh, thông tin trên dải giấy kem | 29/11/2026 |
| CL92 | Nền than, khung ảnh studio và đường đục lỗ gợi dải phim | 28/11/2026 |
| CL91 | Bố cục bưu thiếp, ảnh vườn ngang và dấu đỏ | 28/11/2026 |

CL24 và CL91 lấy ngày từ phần thông tin buổi lễ vì ngày ở phần đầu của hai thiệp gốc khác với thông tin chi tiết.

Hiệu ứng vén bìa dùng bốn hướng theo bố cục. Trang demo chỉ bắt đầu cuộn sau khi người xem kích hoạt nút mở và bìa đã mở xong. Kho mẫu dùng ảnh đại diện chụp từ bìa mới.

Kiểm tra Chrome cục bộ bằng màn hình mô phỏng. Lượt điện thoại dùng độ phân giải 390 × 844 với chuột và thao tác chạm. Lượt desktop dùng độ phân giải 1440 × 900 và bật chế độ giảm chuyển động. Tệp `verify.cjs` kiểm tra bìa chờ thao tác, mở đúng một lần, không hiện con trỏ mô phỏng và chỉ cuộn sau khi mở.

Nguồn tham khảo xem được trong phiên thực hiện là [Trao Thiệp](https://traothiep.vn/mau-thiep/thiep-cuoi). Hai trang Invella và Happy Wedding Day không tải được qua trình duyệt tham chiếu.
