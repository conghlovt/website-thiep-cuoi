# Kiểm tra bảo mật

Đã bỏ UUID fallback và upsert ID không thuộc owner; tách read public khỏi thao tác có JWT. Media dùng ownership và capability15 phút; file gốc nằm ngoài static uploads. Xóa bị chặn khi còn reference nháp/public, bytes cũ giữ để phục hồi. URL/JSON sai bị từ chối; nội dung người dùng trong popup ngân hàng đã escape, bỏ QR/tài khoản demo fallback.

Đã bổ sung owner cho API khách mời và chỉ đọc lời chúc của thiệp đang public. Không cho frontend public ưu tiên localStorage. Token khách dùng SecureRandom192 bit; endpoint/UI chỉ nối đúng guest của thiệp, không đưa tên vào URL. RSVP từ chối guestId giả, sự kiện ẩn/không tồn tại, deadline hết hoặc tính năng tắt theo snapshot đã public. Draft thay đổi không ảnh hưởng chính sách khách trước republish. Wish độc lập dùng NONE/count0; duyệt/ẩn/xóa lời chúc giữ attendance và logistics riêng.

Khóa JWT mặc định công khai đã được bỏ. `start-local.ps1` dùng JWT_SECRET nếu có, nếu không tạo khóa riêng bị Git bỏ qua và giới hạn ACL Windows. Phải đăng nhập lại khi chuyển từ khóa cũ. Google/email giữ nguyên luồng; không bật Facebook.

Preview sandbox cả form nguồn và tiện ích host; gửi thử không tạo guest/RSVP/wish thật. C58 đã thử form nguồn với API thật, double-submit chỉ1 hàng. Lịch sử cloud có owner/CAS;50 mốc/40MiB và giữ media references. Đổi tài khoản hủy request/lưu; hai tab không mượn server ACK của nhánh khác trong localStorage. Quota/offline/401 giữ nội dung và có hướng phục hồi.

Bằng chứng: backend-final-all.log109/109, DB integration; version-flow, media-flow, guest-public-flow, engagement-flow, cloud-history-flow, multitab-race-flow, offline-queue-flow, public-compatibility-flow, event-public-policy. Không đưa secret/token/PII thật vào trang bàn giao. Đây là kiểm tra ứng dụng cục bộ, chưa là pentest độc lập hay kiểm toán hạ tầng production.
