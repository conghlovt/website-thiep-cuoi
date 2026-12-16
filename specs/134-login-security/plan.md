# Kế hoạch bảo vệ đăng nhập

Kiểm tra các đường phát hành JWT, OAuth, bộ lọc xác thực, lưu phiên frontend và phạm vi bản nháp. Thiết kế phiên được lưu ở PostgreSQL với cookie HttpOnly, Secure trên HTTPS, SameSite phù hợp, bảo vệ CSRF và cơ chế thu hồi riêng từng phiên. Giới hạn đăng nhập dùng trạng thái chung bền vững, không dựa vào bộ nhớ từng instance. Chuyển đổi an toàn token cũ bằng yêu cầu đăng nhập lại; duy trì định danh không bí mật cho đồng bộ giao diện và phân vùng bản nháp.

Thực hiện migration mới, kiểm thử backend và frontend, kiểm tra Chrome cho đăng nhập/đăng xuất, rồi rà soát diff bằng security-audit và cập nhật Graphify. Không sửa migration đã áp dụng.
