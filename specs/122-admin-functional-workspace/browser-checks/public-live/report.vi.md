# Kiểm tra public web với API và PostgreSQL thật

Ngày 07/12/2026: **8 nhóm kiểm tra dữ liệu thật và 2 nhóm lỗi đường truyền đạt**,
ghi nhận 77 phản hồi API. Chrome chạy tại 1440×1000 và mobile 390×844; không có
lỗi JavaScript hoặc tràn ngang trang/iframe được kiểm tra.

Runner: [public-workspace-live.cjs](../public-workspace-live.cjs).
Chi tiết: [results.json](results.json). Toàn bộ dữ liệu thuộc schema kiểm thử dùng
một lần; trình duyệt public không đăng nhập, không gửi thao tác ghi dữ liệu và
không nhận phản hồi API được giả lập.

| Luồng dữ liệu thật | Bằng chứng |
|---|---|
| Bảng giá | PREMIUM 299.000đ và thời hạn 5 năm từ cấu hình DB hiện tại |
| Trang chủ | Tên thương hiệu, tagline, email và điện thoại kiểm thử trùng API config |
| Kho mẫu | Mẫu mới do Admin tạo/xuất bản lại được tìm thấy bằng mã riêng |
| Ảnh mẫu | PNG đã tải lên trả HTTP 200 với đúng content type, hiển thị trên card |
| Preview | Nút thông tin mở modal; đường dẫn preview trực tiếp tải document đã xuất bản với các node tên cô dâu/chú rể/địa điểm và ảnh thật |
| Header bảo vệ frame | Document dùng `SAMEORIGIN` và CSP `frame-ancestors 'self'`; API bảng giá vẫn `DENY` |
| Rỗng theo bộ lọc | Từ khóa không khớp hiển thị trạng thái không có kết quả |

Phần lỗi đường truyền được chạy riêng bằng `route.abort`, không cung cấp nội
dung phản hồi thay thế: bảng giá lỗi không hiện card giả; catalog lỗi không dùng
kho mẫu cục bộ làm fallback. Sau khi gỡ chặn và bấm **Thử lại**, cả hai đọc API
thật thành công. Đây là kiểm tra mất kết nối có chủ đích, không phải bằng chứng
máy chủ tự phát sinh lỗi.

Ảnh kiểm tra:

- [Giá desktop](pricing-1440.png), [giá mobile](pricing-390.png).
- [Thương hiệu trang chủ](home-brand-1440.png), [footer mobile](home-footer-390.png).
- [Mẫu mới trong catalog](catalog-1440.png), [catalog mobile](catalog-390.png).
- [Preview desktop](preview-1440.png), [preview mobile](preview-390.png).
- [Lỗi tải giá](transport-pricing-error.png), [lỗi catalog](transport-catalog-error.png), [kết quả rỗng](catalog-empty-390.png).

Kiểm tra ảnh sau khi chạy phát hiện các link điện thoại/email ở footer nằm sát
dòng liên hệ trước đó. Đã sửa thành các dòng riêng và kiểm tra lại ở 1440/390px:
[ảnh sau sửa](../local/footer-fixed-390.png), [kết quả bổ sung](../local/results.json).
Lượt kiểm tra khoảng cách sau sửa dùng fixture cấu hình giao diện riêng, được ghi
rõ trong kết quả; không tính thêm phản hồi API thật vào 77 phản hồi trên.

Giới hạn: mobile là viewport/touch mô phỏng, chưa phải điện thoại vật lý. Trạng
thái rỗng được kiểm tra qua bộ lọc không khớp, chưa phải catalog DB hoàn toàn
trống. Các tương tác minh họa như lời chúc trong preview không được xem là RSVP
khách thật. Ảnh không chứa mật khẩu, khóa MFA, mã khôi phục hoặc dữ liệu khách thật.
