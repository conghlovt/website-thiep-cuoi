# Hướng dẫn thay ảnh nhanh và link khách mời

## Thay ảnh

1. Đăng nhập và mở thiệp trong trình chỉnh sửa.
2. Chọn **Ảnh & nội dung → Thay ảnh nhanh**.
3. Chọn một hoặc nhiều ảnh JPG/PNG/WebP/GIF, tối đa 20 ảnh một lượt và 20 MB mỗi ảnh.
4. Kiểm tra ảnh cũ/ảnh mới, chọn vị trí nhận cho từng tệp. Có thể bấm xem vị trí trên thiệp.
5. Bấm **Áp dụng … ảnh**. Nguồn ảnh thay đổi, khung/crop/vị trí/chuyển động được giữ.
6. Có thể hoàn tác cả lượt một lần. Xem trạng thái lưu máy chủ trên toolbar hoặc bấm
   **Lưu nháp** trước khi đóng. Muốn cập nhật thiệp công khai, kiểm tra rồi xuất bản lại.

Ảnh được upload vào thư viện riêng và lưu bằng tham chiếu trong DB. Nếu một tệp lỗi,
không ảnh nào của lượt đó được áp dụng. Tệp upload thành công trước lỗi vẫn có thể nằm
trong thư viện để dùng lại. Hủy hoặc đổi thiệp/tài khoản không áp kết quả vào thiệp khác.

## Chuẩn bị CSV bằng Excel

Trong Excel tạo ba cột, dòng đầu giữ tên cột như dưới. Chọn **Save As → CSV UTF-8**;
đóng Excel nếu cần để hoàn tất ghi tệp. Không đổi đuôi XLSX thành CSV.

```csv
guestName,salutation,groupName
Nguyễn Văn An,Anh,Bạn bè
Trần Thị Mai,Chị,Gia đình
```

Cũng chấp nhận tên cột **Tên khách mời, Xưng hô, Nhóm khách**; chỉ tên khách là bắt buộc.
Để trống xưng hô dùng “Bạn”. Tệp hỗ trợ dấu phẩy/chấm phẩy/tab, nháy kép và tiếng Việt
UTF-8; tối đa 2 MB và 500 dòng khách. Dùng nút tải CSV mẫu trong giao diện để tránh sai cột.
Tên có dấu phẩy cần nằm trong nháy kép; Excel sẽ tự xử lý khi lưu CSV.

## Tạo và gửi link

1. Lưu thiệp vào tài khoản. Mở **Khách mời** trong Nhạc & tiện ích hoặc bấm
   **Tạo link theo khách mời** sau khi xuất bản.
2. Nhập tay từng khách hoặc chọn **Nhập tệp CSV**.
3. Xem preview: dòng lỗi phải sửa ở Excel rồi chọn lại tệp. Dòng trùng chính xác
   tên + xưng hô + nhóm sẽ được bỏ qua, không tạo thêm khi nhập lại.
4. Xác nhận thêm khách. Danh sách lưu trên máy chủ và tải lại được trên thiết bị khác.
5. Xuất bản thiệp trước khi lấy link gửi. Mỗi khách dùng chung nội dung thiệp và có
   token riêng trong link; khách mở sẽ thấy lời mời đúng tên.
6. Bấm copy cạnh khách, dán vào Zalo/Messenger/email để tự gửi; hoặc **Xuất link CSV**
   lấy danh sách link đang hoạt động. Nếu đang tìm kiếm, export chỉ xuất kết quả đang lọc.
7. Sau khi đã gửi thực tế, dùng tác vụ **Đánh dấu đã gửi**. Copy/export không tự gửi tin.

Khách trùng tên thật có thể nhập tay và đặt nhóm khác để phân biệt. Sửa tên giữ cùng link.
Thu hồi link chặn mở và RSVP nhưng giữ khách/phản hồi cũ. Cấp lại tạo token mới, link cũ
hết hiệu lực và trạng thái gửi về chưa gửi. Xóa khách thu hồi link, phản hồi đã có giữ theo
FK hiện hữu nhưng không còn gắn ID khách. Không chia sẻ file danh sách link cho người khác.

Số lượt mở là số request resolve link, không phải số người duy nhất. Nếu link chưa hoạt
động, kiểm tra trạng thái xuất bản/thu hồi; không dùng slug bản nháp để tự ghép link.

## Vận hành database

Ứng dụng tiếp tục dùng Spring Boot/PostgreSQL/Flyway hiện có. Migration mới
`V19__guest_link_operations.sql` bổ sung hai timestamp nullable và index cho bảng guests;
không tạo bảng ảnh/khách trùng, không thay token/khách/RSVP cũ. Flyway áp dụng khi khởi
động backend vào môi trường đã được cấu hình. Chỉ đưa lên production theo quy trình release
được Owner phê duyệt; lần kiểm thử này không migrate database hoạt động hay deploy production.

API chi tiết và kiểm thử: [contracts/guests.md](contracts/guests.md), [report.vi.md](report.vi.md).
