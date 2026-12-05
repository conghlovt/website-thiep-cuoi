# Lovea — UX/UI và chuyển động theo ảnh tham chiếu

Giữ bố cục và chất liệu giấy/vải, cream–wine, hero tablet–phone, bộ sưu tập4mẫu, cụm lợi ích/editor, tính năng, quy trình, giá, trợ giúp3cột, CTA và footer. Dùng dữ liệu sản phẩm thật thay cho giá, rating và testimonial minh họa trong ảnh.

| Vị trí | UX/UI cụ thể | Chuyển động |
|---|---|---|
| Hero | CTA trước hình trên mobile; cả CTA lẫn nút trên thiết bị mở đúng mẫu | Sau khi ảnh/font sẵn sàng, tablet dịch18px và phone22px tạo cảnh;600ms, phone trễ100ms; không lặp, không tự mở thiệp |
| Bộ sưu tập | Vuốt, vùng cuộn nhận focus/phím; chọn mẫu và xem mẫu là hai hành động riêng; nút trước/sau disabled ở biên | Cuộn mượt sau bấm, ảnh phóng nhẹ trong khung, mũi tên dịch2–3px; không auto-carousel |
| Quy trình | Bốn nút bước dùng Enter/Space; đúng một bước mở; hướng dẫn và CTA tương ứng | Số bước chuyển màu180ms; chữ đổi ngay đủ tương phản, không làm mờ nội dung |
| FAQ | Native details/summary hỗ trợ bàn phím, trạng thái mở rõ | Dấu cộng xoay180ms; vùng trả lời mở/đóng240ms khi trình duyệt hỗ trợ interpolate-size; trình duyệt khác dùng native tức thời |
| Nút/link | Vùng chạm44px, focus rõ; vị trí mục tiêu ổn định khi hover | Mũi tên dịch180ms; phản hồi nhấn nhỏ; không di chuyển nút khỏi con trỏ |
| Reduced motion | Giữ đủ thông tin và trạng thái lựa chọn | Bỏ hero, scale, dịch chuyển, cuộn mượt và transition; đổi trạng thái ngay |

Không thêm reveal cho mọi section, hiệu ứng bay lặp, video nền hoặc giấu nội dung chờ cuộn. Không thêm thư viện animation.

Kiểm tra:11E2E qua (quy trình Space/Enter/lặp, CTA đúng, collection đến biên); hero2animation hữu hạn ở normal/0 ở reduced. Ảnh thực tế5kích thước đã tải font và ảnh. Capture quy trình normal/reduced ở `.impeccable/review/motion/lovea-*` tại workspace; tool báo jump do node chữ thay thế và chiều cao dòng khác nhau, cần đọc kèm filmstrip. FAQ capture công cụ bị từ chối vì animation mới phát sinh sau readiness; không tuyên bố đã đo độ mượt FAQ. Chức năng FAQ vẫn kiểm tra Space mở/đóng qua E2E. Chưa kiểm tra frame rate trên thiết bị thật hoặc Safari/iOS.

Trạng thái: cục bộ, chưa xuất bản. Preview http://127.0.0.1:5173/ chỉ trên máy chạy dự án.
