# Kích hoạt Google OAuth cục bộ

Đã đọc tệp Google Web client do người dùng cung cấp bằng xử lý cục bộ, chỉ xuất kết quả kiểm tra; không ghi Client Secret vào hội thoại, mã nguồn, URL, tham số khởi động hoặc log. Tệp có Client ID/Secret, origin localhost5183 và callback đúng `/login/oauth2/code/google`.

Đã bổ sung ignore `client_secret*.json`, giữ tệp ngoài thư mục frontend và phạm vi Graphify THIEP_CUOI_ONL. Git xác nhận tệp được bỏ qua, không đang được theo dõi. Thêm `backend/start-local.ps1` để nạp JSON cục bộ vào môi trường tiến trình; có ValidateOnly và khôi phục môi trường sau khi backend kết thúc. Năm kiểm tra dùng JSON giả đạt: Web hợp lệ, không đổi môi trường khi validation, lỗi JSON không lộ nội dung, từ chối client desktop và cấu hình thiếu.

Đã xác minh main class/classpath và cây tiến trình của backend trước khi khởi động lại cổng8093. Backend mới kết nối PostgreSQL như trước; provider API trả Google enabled=true, Facebook enabled=false. Script đặt riêng mức log HTTP transport/OAuth client là INFO trong tiến trình backend và khôi phục môi trường khi kết thúc. Kiểm tra log bằng so khớp cục bộ không tìm thấy Client Secret; không xuất giá trị khóa.

Kiểm tra chuyển hướng thật: HTTP302 tới accounts.google.com, callback5183 đúng, Authorization Code, state/nonce và cookie HttpOnly đều có; URL không có Client Secret/access token/ID token. Browser QA profile mới xác nhận nút Google bật, Facebook tắt và mở được domain Google, không thấy redirect_uri_mismatch hoặc invalid_client, không exception runtime. Chưa nhập tài khoản hoặc thực hiện consent thay người dùng; thành công đăng nhập cuối cùng cần bạn thử bằng email đã được phép trong Google Console.

Đã bổ sung kiểm tra phạm vi đường dẫn và tệp thực trong middleware legacy trước khi đọc/stream, chặn tên tệp credential và mở rộng deny list Vite, giữ các mặc định bảo vệ sẵn có. Các tài nguyên hợp lệ (trang đăng nhập, ảnh CL122, font provider, hero About và một preview legacy) vẫn trả200; build frontend đạt. Lượt kiểm thử đường dẫn sâu của subagent bị bộ lọc nội dung công cụ dừng, không được chạy lại; không dùng các probe đó làm bằng chứng. Giới hạn kiểm tra ở rà soát mã phòng vệ và tài nguyên hợp lệ; không thử tải nội dung tệp khóa qua web.

Graphify được cập nhật sau đợt sửa mã; không lập chỉ mục tệp JSON riêng ở gốc workspace. Không commit/push, không xuất bản. Dùng `http://localhost:5183/dang-nhap` trên máy chạy dự án. Không trộn localhost và127.0.0.1 trong luồng OAuth. Facebook vẫn cần khóa riêng.
