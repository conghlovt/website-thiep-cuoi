# Hero folio và bộ sưu tập chuyển động

03/12/2026 — triển khai cục bộ theo yêu cầu thiết kế lại hai vùng trong ảnh người dùng.

- Hero thay toàn bộ tablet/phone đen bằng ảnh cưới dạng bản in và bìa thiệp gốc CL122 đặt lệch trên nền stationery. Không sửa ảnh hay dữ liệu thiệp. Hai gương mặt trong ảnh chính giữ rõ; nút mở nằm trên mặt giấy sáng riêng.
- Bộ sưu tập thay lưới bốn ô bằng chồng thiệp xòe có chiều sâu. Mẫu đang chọn ở giữa, hiện trọn bìa. Các mẫu bên cạnh là gợi ý được xếp nghiêng; có thể chọn bằng mã mẫu bên dưới để xem trọn.
- Sau thao tác, các tấm thiệp đổi vị trí trong620ms, không crossfade, không làm mờ chữ và không autoplay. Tên mẫu, bộ đếm, “Xem thiệp” và “Dùng mẫu này” nằm ngoài vùng chuyển động.
- Hỗ trợ vuốt ngang, bấm mẫu, nút trước/sau, phím trái/phải và Home/End. Trả focus về vùng trưng bày khi dùng phím để tránh giữ focus ở thiệp vừa chuyển ra bên cạnh. Reduced motion đổi vị trí ngay.

## Bằng chứng

- [Hero desktop](implementation/home-1440-top.jpg), [hero mobile](implementation/home-390-top.jpg).
- [Bộ sưu tập desktop](implementation/gallery-1440.jpg), [bộ sưu tập mobile](implementation/gallery-390.jpg).
- Render320/390/768/1024/1440 không tràn ngang, ảnh/font tải đủ. Build và lint qua (cảnh báo cũ ngoài marketing còn nguyên).
- 11E2E qua: gồm vuốt ngang thật qua CDP, không tự đổi mẫu sau chờ, phím chọn mẫu, nút biên và chọnCL149 → đúng preview; luồng draft/editorCL122, FAQ/menu/fallback ảnh vẫn qua.
- Hero có2animation hữu hạn sau ảnh/font, không lặp; reduced có0animation.
- Impeccable motion review: **ship** cho chuyển mẫu ở viewport1000px, normal và reduced. 11 detector findings về paint-order-flip là việc chủ động đưa tấm được chọn lên trước; reviewer xác nhận không đổi danh tính ảnh hoặc nhảy ở khung hình kết thúc. Không suy rộng verdict này thành benchmark frame-rate trên thiết bị thật.

## Giới hạn và trạng thái

Chưa kiểm tra Safari/iOS hoặc FPS thiết bị thật. Các giới hạn backend/video/workspace trong [verification.md](verification.md) vẫn áp dụng. Graphify cập nhật sau mã nguồn. Chưa xuất bản/push đợt này.

Preview: http://127.0.0.1:5173/#bo-suu-tap — chỉ trên máy chạy dự án.
