# Editor UI hardening — 05/12/2026

## Yêu cầu

Người dùng yêu cầu dùng Impeccable kiểm tra chi tiết giao diện chỉnh sửa thiệp và trực tiếp sửa các lỗi tìm thấy. Phạm vi là shell tại `/editor-template/:templateId`, `/editor/:pageId`, các bảng công cụ và hộp thoại. Giữ nhận diện Wine/Inter/giấy sáng trong DESIGN của editor, dữ liệu thiệp, hiệu ứng bìa và animation của mẫu.

## Tiêu chí nghiệm thu

- Không có vùng trắng/cuộn ngoài workspace; toolbar và canvas sử dụng được từ320px đến1920px, gồm màn hình thấp và xoay ngang.
- Phím Enter/Space và chạm mở đúng bảng thuộc tính/nội dung. Focus textarea không chuyển sang bảng khác. Một bảng compact mở tại một thời điểm.
- Điều khiển có tên truy cập, trạng thái chọn và vùng bấm phù hợp; các nút nhỏ của layer, màu, hộp thoại có mục chạm44px trên compact.
- Giờ lễ, QR và thanh chạy thử không bị cắt. Các điều khiển của dock cuộn bằng hành vi gốc của trình duyệt khi thiếu chỗ.
- Mất mạng, tải chậm và timeout có thông báo/thử lại. Chỉ thử lại có chủ đích mới thay iframe; mở bảng/resize/sửa thông thường giữ document hiện tại.
- Sao chép chỉ báo thành công khi Clipboard API hoàn thành; thất bại có cách sao chép thủ công. Feedback xuất hiện phía trên dialog và có live status.
- Lưu nháp, lỗi503/401, offline, quota, snapshot xuất bản, đổi mẫu và bộ font/animation gốc không bị hồi quy.

## Giới hạn

Đợt này sửa giao diện editor dùng chung; không thay nội dung của157 mẫu, không sửa tên/ngày mẫu hoặc thực hiện xuất bản thiệp khách thật. Browser kiểm tra dùng profile và API fixture cô lập.
