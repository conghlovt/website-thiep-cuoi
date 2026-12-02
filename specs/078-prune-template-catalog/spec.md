# Gỡ CL135 và mẫu ngoài thiệp cưới chưa làm bìa

Gỡ CL135 theo yêu cầu trực tiếp. Gỡ thêm các mẫu không thuộc WEDDING trong nhóm chưa có hiệu ứng mở (`hasEnvelope=false`), xác định từ danh mục hiện hành, không dựa riêng vào tên file.

Danh sách xác định trước khi sửa gồm 31 mẫu: CL135, 10 sinh nhật, 9 tốt nghiệp/họp lớp, 11 sự kiện. Kết quả mong đợi: 157 mẫu thiệp cưới, 118 có bìa và 39 chưa có bìa. Giữ nguyên mọi trường của các mẫu còn lại và thiệp người dùng.

Gỡ đồng bộ frontend/backend, dữ liệu ánh xạ danh mục, profile bìa CL135, nguồn preview/config và bản ghi DB không được tham chiếu. Không xóa tài nguyên ảnh/font dùng chung. Lưu bản gốc bị gỡ bên ngoài public để có thể khôi phục. Link preview của mẫu đã gỡ phải trả 404. Không đổi bố cục giao diện.
