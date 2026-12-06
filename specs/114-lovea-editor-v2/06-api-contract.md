# API đã thay đổi

| API | Hợp đồng |
|---|---|
| POST `/api/v1/invitations/drafts` | JWT owner; tạo nháp với editorData, không tạo public |
| PUT `/api/v1/invitations/{id}` | Owner và expectedRevision; không upsert ID lạ, không xuất bản |
| GET `/api/v1/invitations/{id}` | Chỉ owner; nháp mới nhất và snapshot riêng |
| POST `/{id}/publish` | expectedRevision + confirmWarnings; kiểm tra, chụp snapshot nguyên tử |
| POST `/{id}/unpublish` | Owner/CAS; ẩn công khai, giữ dữ liệu |
| GET `/public/{slug}` | Chỉ snapshot công khai; không dùng localStorage hoặc draft fallback |
| GET/POST/DELETE `/{id}/guests` | Đã bổ sung kiểm tra owner trong service |
| GET `/{id}/rsvp/public` | Chỉ thiệp đang công khai; không trả logistics riêng |
| POST `/api/v1/media/upload` | JWT, multipart file/thumbnail; kiểm tra nội dung thật, owner và giới hạn |
| GET `/api/v1/media` | Thư viện owner, tìm kiếm/sắp xếp/phân trang; kind image/audio |
| POST `/api/v1/media/resolve` | Chỉ ảnh/tệp của owner; capability đọc ngắn hạn |
| GET `/api/v1/media/{id}/content` | Owner, capability hợp lệ hoặc reference trong snapshot đang công khai |
| GET `/api/v1/media/{id}/original` | Chỉ owner; không có URL public |
| DELETE `/api/v1/media/{id}` | Chặn khi còn reference; giữ tệp phục hồi khi ẩn khỏi thư viện |

401: thiếu/hết phiên;403: không đủ quyền/gói/tệp;404: không thuộc owner hoặc chưa public;409: revision cũ. JSON sai trả400. Route lịch sử tạo thiệp không phải Canvas vẫn giữ adapter cũ.

| API bổ sung | Hợp đồng |
|---|---|
| GET `/{id}/revisions`, `/{id}/revisions/{revisionId}` | Chỉ owner; metadata hoặc snapshot đầy đủ của đúng thiệp |
| POST `/{id}/revisions/{revisionId}/restore` | expectedRevision; tạo revision nháp mới, giữ snapshot/slug công khai |
| GET `/public/{slug}/guest/{token}` | Thiệp đang public và token thuộc đúng thiệp; chỉ greeting/name/salutation |
| POST `/{id}/rsvp` | Cho phép khách không đăng nhập; không cho giả guestId, kiểm tra token/event/chính sách snapshot |
| GET `/{id}/rsvp` | Chỉ owner; phản hồi riêng, không dùng public listing để quản lý |
| PATCH/DELETE `/{id}/rsvp/{responseId}/wish` | Owner duyệt/ẩn/xóa nội dung lời chúc; giữ attendance |

Đọc phản hồi/dữ liệu riêng dùng `no-store`. Public wishes chỉ trả4 trường id/respondentName/wishMessage/createdAt của nội dung đã duyệt. Frontend hủy request khi đổi tài khoản/đóng preview; public API và source document có deadline20 giây cùng nút thử lại. Preview không gửi RSVP/lời chúc thật.

Tra mẫu khi lưu ưu tiên exact source slug/identity. Endpoint phân trang thêm id làm tiêu chí phụ khi cùng featured/usageCount, tránh lặp/thiếu các mẫu đồng hạng. Kiểm tra runtime sau sửa: main157/157 ID duy nhất; QA158/158 (có thêm1 fixture QA).

WeddingEvent bổ sung endTime/eventType/description/displayOrder/isVisible trong document JSON, không thêm cột. Publish kiểm tra thứ tự, kiểu hiển thị, mô tả tối đa2000 ký tự, thời gian qua đêm và DST. RSVP chỉ nhận sự kiện còn hiện trong snapshot đã xuất bản; thay đổi draft chưa tác động chính sách khách.
