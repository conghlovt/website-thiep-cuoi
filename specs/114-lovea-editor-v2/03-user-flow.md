# Luồng người dùng

Luồng đang có: chọn mẫu thật → nháp theo tài khoản/khách trên thiết bị → sửa form hoặc Canvas → lưu nháp lên tài khoản khi đăng nhập → kiểm tra trước xuất bản → server xác nhận phiên bản → chia sẻ slug server. Chỉnh sửa sau xuất bản tiếp tục vào nháp; khách chỉ xem snapshot đã xác nhận.

Nháp của khách không tự chuyển khi đăng nhập. Người dùng chọn tạo bản sao trong tài khoản; bản khách vẫn giữ nguyên. Đổi tài khoản phải dỡ Canvas cũ và hủy bộ đếm lưu của phiên trước. Dữ liệu global từ phiên bản cũ được giữ, chỉ khôi phục thành bản sao sau thao tác rõ ràng và xác minh owner nếu đã có backendId.

Guided đã triển khai7 bước: cặp đôi → lịch/địa điểm → ảnh/nội dung → bìa/chuyển động → nhạc/tiện ích → kiểm tra/xem trước → xuất bản/chia sẻ. Có lưu bước đang làm và chuyển sang Advanced trên cùng document/history, không tải lại iframe. Bằng chứng: `browser-checks/guided-flow.json`25/25.

Với ô tên chưa xác định nguồn, giao diện hướng dẫn chọn đúng chữ và gắn nguồn Cô dâu/Chú rể. Không đoán vai trò từ tên hoặc vị trí. Xem trước và kiểm tra trước xuất bản nhắc đối chiếu cả bìa/thân thiệp khi còn liên kết chưa xác minh.

Mất mạng: giữ bản nháp cục bộ, thử lưu lại khi kết nối sẵn sàng. Hết phiên: giữ nội dung và báo cần đăng nhập lại. Hai tab/thiết bị: mỗi tab chỉ dùng xác nhận phiên bản của chính nó;409 mở bảng đối chiếu, cho phép sao lưu/tạo bản sao trước khi tải bản máy chủ. Thao tác tải bản mới không bỏ nội dung đang sửa.

Khôi phục: chọn mốc cục bộ hoặc lịch sử tài khoản → xem trước mốc thật → tạo bản nháp mới từ mốc đã chọn. Link đã xuất bản và snapshot công khai giữ nguyên cho đến lần xuất bản tiếp theo.
