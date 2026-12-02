# Sửa bìa CL46 và hiệu ứng CL11 / CL31 / CL18

- CL46: thay ảnh tròn bằng ảnh đứng có khung, nền đỏ rượu #631717 và trắng theo nội dung gốc; giữ tên và ngày lễ 06/12/2026. Mở bằng chuyển động lật cả tờ ảnh.
- CL11: trượt toàn bộ bản in sang trái, không tách ảnh khỏi nền giấy.
- CL31: mở hai cánh có đầy đủ ảnh và chữ in trên mỗi cánh.
- CL18: vén toàn bộ bản in, không để nền giấy trống nằm lại.

Nguyên nhân lỗi cũ: ảnh và chữ di chuyển trước nhưng phần tử .v5-paper vẫn giữ nền sáng. Kiểm tra opacity của nội dung sau mở không phát hiện được lớp giấy trống giữa chuyển động. Đợt sửa này chụp và xem cả khung hình giữa chuyển động, thay vì chỉ kiểm tra trạng thái cuối.

Bằng chứng trước/sau: before-motion.jpg, after-early.jpg, after-motion.jpg và screenshots/ tại các thời điểm 180/450/750/1050/1500ms. Đã xem trực tiếp ảnh chụp CL11/CL31/CL18 ở 180ms và 450ms; nội dung thật hiện ra phía sau, không còn tấm nền trắng trống phủ giữa màn hình.

Kiểm tra Chrome mô phỏng: điện thoại 390×844, desktop 1440×900 và reduced motion bằng Enter/Space. Kiểm tra bìa chờ thao tác, mở một lần, nội dung rõ, không chạy thêm fade, chuyển focus và chỉ cuộn sau khi mở. Các JSON kết quả nằm cùng thư mục. Build frontend thành công; còn cảnh báo chunk chung lớn hơn 500kB.

Chỉ 4 profile được yêu cầu thay đổi; 8 profile còn lại của đợt 066 giữ nguyên (scope.json). Không sửa cấu hình nội dung thiệp gốc. Cập nhật ảnh đại diện CL46 và nhãn hiệu ứng của 4 mẫu trong hai danh mục frontend/backend.

Bản sửa ở dự án cục bộ, chưa xuất bản; chưa thử thiết bị thật hoặc Safari. Graphify được cập nhật và xuất HTML; CLI vẫn cảnh báo mã hóa cp1252 của frontend/.gitignore, không sửa tệp ngoài phạm vi.

