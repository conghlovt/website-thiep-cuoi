# Kế hoạch triển khai

Dùng profile signature riêng để giới hạn thay đổi 12 mã, mở rộng renderer V5 bằng nhánh signature. Dùng ảnh gốc/ảnh làm sạch đang dùng của từng thiệp; CL31, CL18 dùng hai ảnh nhân vật. Sao lưu/hash cấu hình gốc và danh mục trước khi sửa. Không cần thay đổi API, schema backend hoặc nội dung thiệp.

## Direction contract

Bề mặt Experience kế thừa từng nguồn. CL46 ảnh tròn bụi hồng; CL38 chân dung đôi trên đỏ; CL36 bố cục đen trắng lệch; CL57 ảnh hoàng hôn với tấm thông tin nổi; CL11 dải giấy ngang trên ảnh đỏ; CL04 thư giấy và ảnh nắng; CL14 chân dung oval đào; CL31 hai ảnh so le ánh hổ phách; CL18 hai ảnh ngang đỏ và trắng; CL37 ảnh tem vườn; CL32 khung kiến trúc nhà thờ; CL33 dấu hỷ vuông nguyên bản làm điểm nhấn. Tránh lặp bố cục album/khung olive/ảnh tràn mép chân giấy của đợt 065.

Mỗi chuyển động bám phần vật lý tương ứng: khẩu độ tròn, rèm đỏ, vén chéo, vé hạ xuống, tháo dải giấy, gập thư, khẩu độ oval, hai ảnh rời, trao hai ảnh, nhấc tem, mở khung kiến trúc và tách dấu hỷ. Nội dung phía sau được bố trí sẵn trước khi kết thúc chuyển động.
