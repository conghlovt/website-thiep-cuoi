# Kiểm tra thiệp trùng — 2026-11-17

Đã kiểm tra toàn bộ277 mẫu:188 CineLove và89 Chung Đôi, tương ứng16.732 cặp đối chiếu giữa hai nguồn. **Chưa xác nhận mẫu thiệp trùng cần xóa.** Danh mục và tài nguyên ứng dụng được giữ nguyên.

## Bằng chứng
- Không trùng ID hoặc đường dẫn demo.
- Không có hai tài liệu HTML giống hệt hoặc bản chụp cấu trúc body giống hệt sau khi bỏ script/style và chuẩn hóa khoảng trắng. Đây là đối chiếu markup lưu sẵn, không phải ảnh chụp trình duyệt.
- Đã đối chiếu188 cây cấu hình CineLove sau khi bỏ định danh node khỏi cấu trúc so sánh và quy các URL ảnh cùng bản gốc về mã băm. Giữ nguyên vị trí, kích thước, chữ, thuộc tính chuyển động và các cấu hình trình bày/âm thanh. Không có cây cấu hình trùng hoàn toàn.
- Toàn bộ554 tham chiếu ảnh thumbnail/showcase được đọc thành công; không có ảnh xem trước trùng pixel giữa CineLove và Chung Đôi.
- So sánh ảnh cảm nhận tạo9 cặp ứng viên gần giống (khoảng cách pHash≤12). Đã xem contact sheet12 cặp gần nhất: ảnh, bố cục và thiết kế khác nhau; các ứng viên không được coi là thiệp trùng.
- Một cặp trong CineLove dùng cùng ảnh xem trước: **C52/C53**. C52 có82 node, nền trắng,30 PhotoBox và43 TextBox. C53 có93 node, nền kem,8 PhotoBox và65 TextBox, có phong bì động/gallery. Chữ, kích thước canvas và bố cục khác nhau. Giữ cả hai.

## Quyết định
Không xóa hay ẩn mẫu nào. Chung ảnh bìa, mã hiển thị, tông màu hoặc phong cách không đủ để kết luận trùng thiệp. Các bản khác nhau về thiết kế/nội dung không bị gộp. Danh mục vẫn188/89 mẫu và các đường dẫn đã lưu còn nguyên.

## Phạm vi và khả năng kiểm tra lại
Script chỉ đọc catalog, HTML, cấu hình và ảnh hiện có; không chỉnh ảnh hoặc thay đổi chính sách xuất bản ảnh. Không khởi động server/AI hay để lại tiến trình nền. Vì không đổi mã ứng dụng, không dựng lại frontend trong lượt audit này.

Đây là kết quả đối chiếu dữ liệu lưu sẵn và kiểm tra trực quan ảnh đại diện của các ứng viên gần nhất; không phải kiểm chứng mọi khung hình chuyển động của277 thiệp hoặc bằng chứng tuyệt đối rằng không tồn tại biến thể gần giống.

- Chạy lại: `python scripts/audit-template-duplicates.py`.
- [Kết quả tóm tắt](summary.json).
- [Dữ liệu và dấu vân tay từng mẫu](audit.json).
- [Ảnh đối chiếu12 cặp gần nhất](closest-preview-pairs.jpg).
