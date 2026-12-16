# Kiểm tra trình chỉnh sửa thiệp Lovea ngày 14/12/2026

**Chưa nên duyệt hàng loạt.** Trong 157 mẫu từ API danh mục cục bộ, 54 mẫu thiếu ít nhất một dấu hiệu văn bản và C2 còn địa điểm mẫu bên cạnh thông tin mới. Lọc cột “Cần rà soát” trong [CSV](157-mau.csv) để xem 55 mẫu ưu tiên. 102 mẫu còn lại qua phép dò cơ bản, vẫn có thể có chữ cũ ở phần khác.

## Cách tái hiện

1. Mở đường dẫn của mẫu trong CSV bằng tài khoản thử. Trong Thông tin, đặt chú rể Minh Khoa và cô dâu Ngọc Anh.
2. Mở Lịch & sự kiện (Lịch cưới trên điện thoại), nhập Sảnh Sen QA và ngày 19/08/2028. Giữ nguyên các sự kiện riêng.
3. Xem trước, kiểm tra ngày trên bìa, trong nội dung mời, trên lịch, tên địa điểm và liên kết bản đồ. Quay lại chỉnh sửa. Với 6 mẫu dưới đây, tải lại trang bản nháp và chờ bản xem trước tải xong để đối chiếu.

## Phát hiện cần xử lý trước khi gửi khách

Cả 6 mẫu đều giữ ngày và địa điểm mới trong ô nhập sau khi tải lại ở 390px.

| Mẫu | Nội dung còn trong bản xem trước |
|---|---|
| C44 | 25/12/2026 và 25.12.2026 |
| C42 | Lịch 2025 / Dec, dòng NĂM 2026, TRỐNG ĐỒNG PALACE ngay trên liên kết Sảnh Sen QA |
| C47 | 19.08.2028 cùng 19 và 20 tháng 12/2026, nhà hàng Sen Vàng |
| C53 | 28.01.2026 và nhà hàng Sen Vàng |
| C-XANH | 14.12.2025 xuất hiện hai lần |
| C2 | 19.08.2028 đã hiện. Sảnh Sen QA xuất hiện ở liên kết nhưng Trung tâm tiệc cưới Lovea vẫn còn |

**P1 – Ngày và lịch.** Đối chiếu liên kết giữa trường ngày chung, từng khối ngày và lịch mẫu. Kiểm tra riêng sự kiện có ngày độc lập trước khi thay thế. C47 minh họa vì sao tìm thấy năm mới vẫn chưa đủ.

**P1 – Địa điểm.** Kiểm tra riêng tên in trên thiệp và liên kết bản đồ. C2 và C42 cho thấy liên kết có thể cập nhật trong khi tiêu đề cũ vẫn còn. Kiểm tra các khối chữ tĩnh và trường gắn với từng sự kiện trong LoveaEditorPage.tsx, editorBindings.ts và loveaCanvasBridge.ts. Chưa xác định nguyên nhân cho từng mẫu.

**P2 – Kiểm thử QR.** Hai ca C44 tại e2e/editor.spec.ts dòng 127 dùng nhãn và ID cũ. Chạy lại bản kiểm thử tạm với mục QR đang mở, chọn tệp theo vùng Mã QR chú rể và chờ lớp tải biến mất thì cả hai đạt. Ảnh QR dùng API giả lập.

## Phạm vi và giới hạn

- Chromium 1440 × 900, 157 mẫu. Cả 157 lưu đủ bốn giá trị trong bộ nhớ trình duyệt, có cả hai tên trong văn bản xem trước và giữ tên chú rể khi quay lại. C4, C5, C64 chưa thấy cả hai tên tại lần đọc sớm trong khung sửa nhưng đã có ở bản xem trước.
- Dò văn bản trong iframe, bỏ khoảng trắng và không phân biệt chữ hoa. 26 mẫu thiếu 2028, 41 mẫu thiếu Sảnh Sen QA, 13 mẫu thiếu cả hai. Không kiểm chứng vị trí, chữ trong ảnh, vùng bị che hay ngày viết tắt bằng phép dò này. C52 và C53 có ảnh logo cinelove-logo-square.png chưa giải mã, chưa xác nhận lỗi nhìn thấy.
- 390 × 900 kiểm tra thêm 12 mẫu được đánh dấu trong CSV. Không thấy tràn ngang trang ngoài khi xem trước. 6 mẫu trong bảng được kiểm tra thêm sau tải lại.
- Bộ có sẵn đạt 44/46 ca Playwright về editor và hộp quà, cùng 4/4 kiểm thử Node. Bao gồm quyền mở, trạng thái đồng bộ giả lập, tên dài và vùng ảnh ở một số mẫu.
- Chưa kiểm thử toàn bộ các tổ hợp thay ảnh, nhạc, bìa, hiệu ứng, khách mời, RSVP, lịch sử, đổi mẫu trên từng mẫu. Chưa lưu lên tài khoản thật, xuất bản hay gửi thiệp. Không chấm điểm toàn diện giao diện, hiệu năng hoặc khả năng tiếp cận trong đợt kiểm tra chức năng này.
