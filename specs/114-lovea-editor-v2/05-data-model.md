# Mô hình dữ liệu

`CineLovePageRecord`: định danh trang/mẫu/demo, thiết kế theo node ID của đúng mẫu, settings/sharedData, localRevision/syncedRevision, serverRevision/serverPublishedRevision, snapshot công khai riêng, schemaVersion/manifestVersion và ownerId.

Local revision đếm thay đổi trên thiết bị. Server revision là token CAS do server tăng; không lấy local revision thay thế. Phản hồi lưu chỉ cập nhật metadata xác nhận, không thay nội dung mới hơn người dùng đang gõ.

`WeddingInvitationEntity`: dữ liệu nháp hiện tại, draft_revision, published_revision, published_at, published_snapshot, lock_version và document_schema_version. Legacy giữ schema1; tài liệu Canvas mới phải qua kiểm tra V2 trước xuất bản.

`EditorMedia`: owner, hash, MIME/kích thước thật, đường dẫn lưu nội bộ, thumbnail, ngày tạo/ẩn khỏi thư viện. Tệp gốc giữ riêng ngoài thư mục static. Document lưu URL ổn định; capability đọc15 phút chỉ giữ trong bộ nhớ khi chỉnh sửa.

Backup mới có cả reference mẫu, URL demo, code/tên/thumbnail, schema/manifest, settings, sharedData, design và revision. Khôi phục tạo revision nháp mới, giữ nguyên bản công khai.

`localWriterId` xác định nhánh ghi cục bộ; không nằm trong payload công khai. Acknowledgement CAS nằm trong queue của tab hiện tại. Hai nhánh trùng localRevision vẫn là hai nhánh khác nhau; không dùng `Math.max` trên acknowledgement lấy từ tab khác để cấp quyền ghi đè.

`WeddingEvent`: id/title/date/time/endTime/eventType/description/displayOrder/isVisible/venue/address/mapUrl/timezone và syncWithMainDate. Thuộc tính mới là tùy chọn; thiếu displayOrder giữ thứ tự mảng. Chuyển lên/xuống lưu thứ tự mới; ẩn giữ dữ liệu, không ghi đè node.hidden, chỉ ẩn node đã liên kết. Lịch/countdown dùng sự kiện còn hiện hoặc dữ liệu cưới chính. RSVP từ chối event ẩn trong snapshot công khai.

IANA kiểm tra DST trùng/khuyết ở cả đầu/cuối. EndTime nhỏ hơn start là ngày hôm sau; bằng nhau không hợp lệ. Bỏ trống dùng thời lượng2 giờ với giải thích trên UI. Google/ICS cùng tên, giờ đầu/cuối, địa điểm, mô tả. Âm lịch hỗ trợ1900–2199; ngày Gregorian/năm tương lai ngoài dải giữ nguyên.

`InvitationRevision`: snapshot đầy đủ, owner/document/revision/reason/size/time;50 mốc và40MiB/document. Media referenced bởi các mốc còn giữ không bị xóa. Quyền đọc media công khai chỉ dựa trên snapshot hiện đang xuất bản, không dựa vào lịch sử nháp.

`GuestResponse`: eventId, guestId theo opaque token hợp lệ, responseKind RSVP/WISH, wishStatus VISIBLE/PENDING/HIDDEN. WISH độc lập dùng attendance NONE/count0. Xóa lời chúc chỉ xóa nội dung lời chúc, giữ phản hồi tham dự. Deadline/cờ hiển thị/duyệt lấy từ settings của snapshot đã xuất bản.
