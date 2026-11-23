> Cập nhật theo yêu cầu mới: preview chi tiết chờ chạm để mở; các ô vẫn nhập được nhưng xác nhận chỉ báo demo, không thêm/gửi dữ liệu. Xem [hành vi hiện tại](../016-demo-input-opening/report.md). Phần dưới lưu lịch sử triển khai trước thay đổi này.

# Icon và tin nhắn mẫu trong cửa sổ chi tiết

Đã thêm icon hội thoại kèm số tin ở góc dưới bên phải của preview. Bấm icon mở bảng lời chúc gọn trên khung thiệp, lấy cách hiển thị hội thoại trong video trước làm tham chiếu. Có nút đóng, danh sách cuộn và ô gửi lời chúc.

## Dữ liệu seed

Dùng chung bốn lời chúc mẫu đã có trong Video demo: Minh Quân & Thu Trang, Nhóm bạn thân ĐH, Bác Năm & Gia đình, Hoàng Long. Mỗi tin gồm tên, avatar chữ cái/màu, nội dung và nhãn thời gian. Đây là dữ liệu minh họa, không phải bản chép nguyên văn từ video hay lời chúc khách thật.

- Fixture: `THIEP_CUOI_ONL/frontend/src/features/invitation/demoWishes.ts`.
- Hook: `useDemoWishes.ts`; lưu phần bổ sung theo từng template trong sessionStorage với prefix `template-demo-wishes:v1:`. Không seed cơ sở dữ liệu khách thật và không gửi tin qua API bên ngoài.
- Popup chi tiết và Video demo đọc chung dữ liệu phiên. Đóng/mở lại vẫn giữ tin; đổi mẫu không lẫn lời chúc.
- Tin rỗng bị chặn; nội dung giới hạn 500 ký tự, giữ tối đa 100 tin. React hiển thị nội dung dưới dạng chữ, không thực thi HTML.
- Nhãn Bản xem thử phân biệt tin mẫu. Escape đóng bảng lời chúc trước khi đóng popup, trả focus về icon. Hai nút hành động chính và điều khiển cuộn vẫn giữ nguyên.

![Máy tính](messages-1280.png)
![Điện thoại](messages-390.png)

## Kiểm tra

- Build production và lint thành công; 8 cảnh báo lint có sẵn.
- Test tin nhắn qua development và production ở 1280/390: 4 seed, thêm tin, chặn rỗng, chuỗi HTML chỉ là chữ, xóa ô nhập sau gửi, bảng nằm trong màn hình, Escape, giữ tin khi mở lại, tách mẫu và dùng chung với Video demo.
- Hồi quy preview production: tự cuộn, pause/resume/replay, cuộn tay, giảm chuyển động, tắt nhạc, popup đóng giải phóng iframe, hai nút chính; C42 và listing Chung Đôi đều đạt.
- Rà React: dữ liệu theo template, render text an toàn, state/ref và nhãn điều khiển; không thêm vòng timer cho tin nhắn.

Bằng chứng: [development](development.json), [production](production.json), [hồi quy preview](../014-template-detail-preview/production.json).

Đã tắt máy chủ kiểm thử riêng ở cổng 5174/5175 và Chrome kiểm thử sau nghiệm thu.

