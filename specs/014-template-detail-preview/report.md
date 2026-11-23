> Cập nhật theo yêu cầu mới: preview chi tiết chờ chạm để mở; các ô vẫn nhập được nhưng xác nhận chỉ báo demo, không thêm/gửi dữ liệu. Xem [hành vi hiện tại](../016-demo-input-opening/report.md). Phần dưới lưu lịch sử triển khai trước thay đổi này.

# Preview cuộn trong chi tiết mẫu thiệp

Đã thêm preview vào khung bên trái của popup chi tiết, thay cho ảnh tĩnh khi nội dung đã tải xong.

- CineLove hiển thị thiệp thật, ảnh sạch, hiệu ứng mở và các lớp xuất hiện; tự cuộn chậm để xem nội dung.
- Chung Đôi cuộn ảnh listing dài đã có. Tài liệu HTML lưu trữ của mẫu thử có thể thành bìa trống trong iframe nhỏ; dùng ảnh dài đúng mẫu tránh can thiệp bộ chạy lưu trữ.
- Có Tạm dừng/Tiếp tục và Phát lại ngay dưới preview. Cuộn tay bằng chuột hoặc cảm ứng sẽ tạm dừng tự cuộn.
- Không phát âm thanh; người bật giảm chuyển động bắt đầu ở trạng thái tạm dừng.
- Hai nút hành động chính vẫn là Chỉnh sửa mẫu này và Video demo.
- Đóng popup hoặc chuyển sang màn hình demo sẽ gỡ preview và hủy animation/listener. Bộ phát dùng vòng cuộn riêng, không tranh quyền điều khiển với video demo toàn màn hình.

![Popup máy tính](detail-1280.png)
![Popup điện thoại](detail-390.png)
![Preview Chung Đôi](detail-chungdoi.png)

## Kiểm tra

- Build production và lint thành công; giữ 8 cảnh báo lint có sẵn.
- Development và production ở 1280/390: cuộn tự động, tạm dừng, tiếp tục, phát lại về đầu, cuộn tay tạm dừng, âm thanh tắt, khung nằm trong màn hình, đóng popup giải phóng iframe, hai nút chính giữ nguyên.
- Reduced motion không tự cuộn.
- Chung Đôi có nội dung ảnh dài 3.883 px trong viewport 293 px và cuộn được; không chỉ kiểm tra iframe tải thành công.
- Kiểm tra hồi quy hover trên production đạt: C42 cuộn hơn 700 px, còn hiệu ứng, rời chuột/viewport gỡ iframe; focus bàn phím, reduced motion và hai nút popup vẫn đúng.
- Rà các component theo checklist React: cleanup, tải runtime có điều kiện, callback và ref, iframe title, nhãn nút và khả năng dùng bàn phím.

Bằng chứng: [development](development.json), [production](production.json). Hồi quy hover: [kết quả](../013-template-demo-scroll/production.json).

Đã tắt các máy chủ kiểm thử riêng cổng 5174/5175 và Chrome kiểm thử sau nghiệm thu.

