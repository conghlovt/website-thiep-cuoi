# Hợp đồng giao diện Lovea

## Điều hướng

| Điều khiển | Đích / hành vi | Ghi chú |
|---|---|---|
| Logo Lovea | `/`, về đầu trang, đóng menu | Cùng route vẫn về đầu; không xóa bản nháp |
| Trang chủ | `/` | Active state rõ |
| Về Lovea | `/#ve-lovea` | Không tạo route lịch sử giả |
| Mẫu thiệp / Tạo thiệp miễn phí | `/mau-thiep` | Tải landing không tự tạo bản nháp |
| Hero demo | `/template/thiep-cuoi-122/preview` qua handler hiện có | Mockup cùng mẫu |
| Bảng giá | `/bang-gia` | Summary dùng cùng nguồn |
| Thiệp của tôi | `/pages` | Không gọi đây là đăng nhập thành công |
| Thử thiết kế | Handler chọn WeddingTemplate hiện có | Không đoán templateId bằng số CL |
| Hỗ trợ | Anchor FAQ / `/huong-dan` | Chỉ thêm liên hệ đã xác nhận |
| Cẩm nang | `/huong-dan` hoặc bài thật có route | Không dựng route rỗng/404 |

Giữ URL di sản phục vụ preview; tên công khai Lovea không đòi đổi khóa dữ liệu CineLove.

## Media contract

Pending media không có source phát. Khi available, button phát có tên rõ, giữ chỗ bằng aspect-ratio; chỉ gắn source khi khách kích hoạt. Dùng poster, controls, playsinline; không chỉ dựa preload để hứa zero request.

Dialog có aria-label, focus khởi đầu rõ, Tab nằm trong dialog, Escape đóng và trả focus. Đóng dừng playback; lỗi có retry/preview, không tự lặp phát. Video thoại có phụ đề và nội dung tương đương.

## Content contract

- Số mẫu lấy từ mẫu cưới công khai, không hardcode “200+”.
- Giá dùng FREE/BASIC/PREMIUM của service, tiền VND định dạng tiếng Việt.
- Rating/số thiệp chưa có nguồn: không render số, dùng lợi ích phi số.
- Review chưa xác minh: không render author/avatar/star; dùng product demo có nhãn đúng.
- Header/hero/footer/metadata landing là Lovea; ID, slug, tên/ngày trong mẫu giữ nguyên.

## CSS boundary

Style scope `.lovea-marketing` hoặc module tương đương; không ghi đè `:root` chung/invitation. Header/footer dùng biến ở phạm vi component, canvas/editor không kế thừa serif landing.
