# Kiểm tra API thật cho dashboard tài khoản

Ngày04/12/2026. Backend cục bộ đã khởi động với migrationV11; toàn bộ yêu cầu đi qua frontend proxy tại localhost5183.

- Đọc metadata PostgreSQL xác nhận V11 thành công và cột avatar_url nullable có giới hạn2048.
- Tạo2 tài khoản email QA riêng; register/login/me đều trả trường avatarUrl với giá trị null. Mật khẩu/JWT chỉ nằm trong bộ nhớ Node, không lưu hoặc in phản hồi xác thực thô.
- Tạo1 thiệp QA và2 RSVP tổng hợp:1 xác nhận tham dự với3 người,1 từ chối. Cả hai endpoint gửi RSVP công khai vẫn trả201.
- Chủ thiệp đọc private RSVP thành công; tài khoản QA còn lại nhận404; khách chưa đăng nhập bị401/403. Tổng số người tham dự chỉ tính trạng thái ATTENDING, kết quả3.
- Endpoint lời chúc công khai chỉ trả đúng4 trường id/respondentName/wishMessage/createdAt, không còn dữ liệu ăn uống, đi lại, số người hoặc guestId.
- Xóa thiệp bằng API của đúng chủ QA; xóa2 user bằng transactionSQL có điều kiện đồng thời UUID, email chính xác và prefix email QA riêng. Xác minh còn0 user QA,0 thiệp QA,0 phản hồi QA.

Kết quả10 kiểm tra API đều đạt; schema và cleanup đạt. Chi tiết boolean/trường hợp đồng nằm trong results.json; không chứa mật khẩu hoặc token. InvitationResponse thực tế không có userId/createdAt; đã báo agent dữ liệu để chuẩn hóa owner chỉ ở endpoint my-invitations, không đưa thông tin người dùng vào DTO public.

Không đăng nhập hoặc cấp quyền Google thay người dùng; ảnh Google thực tế chưa được xác nhận qua consent trong lượt này.54 unit/filter tests của backend đã đạt trước lượt API, không chạy lại.
