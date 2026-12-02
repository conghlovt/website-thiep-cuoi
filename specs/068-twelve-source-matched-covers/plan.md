# Kế hoạch

Tách dữ liệu heirloomEntryProfiles để giới hạn 12 mã. Dùng renderer signature đã sửa lỗi giấy trắng; bổ sung chuyển động bản in theo dữ liệu. Chỉ hỗ trợ đọc ngày tiếng Anh và mốc ngày từ widget nguồn trên các profile yêu cầu, không thay đổi cách đọc của mẫu cũ. Lưu hash cấu hình và danh mục trước sửa, đối chiếu sau hoàn tất. Kiểm tra nguồn ở chế độ giảm chuyển động để không nhầm màu đang fade.

## Direction contract

Experience, màu dựa trên thiệp thực tế: CL35 trắng đỏ tươi với mép giấy đỏ; CL81 thư ảnh vườn nền ngà; CL106 khung đỏ rượu trên be; CL74 ảnh đứng và nếp giấy lệch; CL71 khối đen trắng và ảnh đôi; CL93 sân khấu đỏ với ảnh tối; CL90 ảnh hoàng hôn trên giấy nâu hồng; CL86 chân dung tách nền trên ngà olive; CL165 tên lớn, chỉ vàng và ảnh ngang; CL51 ảnh đỏ bên trái và tên bên phải; CL128 khung ảnh màu đồng trên giấy trắng; CL136 ảnh studio và chuỗi ngọc trai gốc. Mỗi mẫu có một điểm nhấn chính; các họa tiết còn lại chỉ hỗ trợ. Chuyển động phải đưa toàn bộ bản in rời đi hoặc chia thành các cánh đã in đủ, không tách ảnh khỏi tờ giấy trống.

