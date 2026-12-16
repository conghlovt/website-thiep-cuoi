# Khôi phục dải mẫu thiệp trang chủ — 08/12/2026

Kiểm tra Chrome với frontend `localhost:5183` và API `localhost:8093`: **9 nhóm
kiểm tra dữ liệu/tương tác thật và 1 kiểm tra lỗi đường truyền đạt**. API trả 157
mẫu đã xuất bản; hai hàng hiển thị đủ 157 mẫu duy nhất trong bản đầu, các bản lặp
chỉ phục vụ chuyển động. Không đăng nhập hoặc sửa dữ liệu DB.

Các luồng đã xác nhận ở desktop 1440px và mobile 390px:

- Trình duyệt mới giữ yêu cầu API để kiểm tra trạng thái đang tải, sau đó tiếp
  tục chính yêu cầu thật: dải mẫu được nạp, ảnh đang nằm trong viewport tải được.
- Hai đoạn mô tả đếm mẫu/hướng dẫn và nút dừng/tiếp tục chuyển động đã được gỡ.
  Tiêu đề, liên kết **Xem tất cả mẫu**, hai hàng mẫu và thao tác chọn/xem mẫu giữ lại.
- CTA xem mẫu trên hero, số lượng thực ở phần giới thiệu, các liên kết editor/FAQ
  và ba câu chuyện mẫu được khôi phục sau khi nạp API.
- Dùng bàn phím focus và Enter để mở thông tin mẫu, Escape để đóng, ở cả hai
  kích thước. Đây là kiểm tra mở hộp thông tin; không khẳng định mọi nội dung
  bìa iframe của toàn bộ 157 mẫu đã được kiểm thử riêng.
- Thao tác touch CDP trên mobile kéo hàng mẫu ngang 225px. Chế độ giảm chuyển
  động tắt animation tự động và vẫn cuộn ngang bằng tay được.
- Không có lỗi JavaScript hoặc tràn ngang trang trong các luồng đã chạy.

Kiểm tra lỗi dùng riêng `route.abort`, không cấp catalog giả: lỗi kết nối hiển
thị thông báo và không thay bằng kho mẫu tĩnh. Gỡ chặn, bấm **Thử lại** và nhận đủ
mẫu từ API thật. Yêu cầu bị giữ ở phần đang tải dùng `route.continue`; không có
`route.fulfill` hoặc dữ liệu phản hồi mẫu trong runner.

Ảnh đã xem lại: [desktop](wall-1440.png), [mobile](wall-390.png),
[giảm chuyển động](reduced-motion-390.png), [lỗi kết nối](catalog-error.png),
[hộp thông tin desktop](preview-modal-1440.png), [hộp thông tin mobile](preview-modal-390.png).
Ảnh mobile dải mẫu dùng viewport thực 390×844 để tránh nhiễu fixed header từ ảnh
chụp toàn bộ element cao hơn viewport. Đã xóa focus trước khi chụp.

[Kết quả chi tiết](results.json), [runner](../home-collection-live.cjs).
Mobile là Chrome mô phỏng viewport/touch, chưa phải điện thoại vật lý. Thao tác
click tự động chờ card đứng yên không phù hợp marquee đang chạy; đường mở thông
tin được kiểm tra bằng thao tác bàn phím thật, không gọi click bằng JavaScript.
