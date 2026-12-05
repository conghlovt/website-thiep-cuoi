# Data model

- UserProfile: id,email,fullName,role,planTier,avatarUrl optional. `avatarUrl` null hoặc HTTPS Googleusercontent, tối đa2048ký tự; không userinfo/fragment/port ngoài443. Email registration không bắt buộc ảnh.
- DashboardInvitation: key,source(account/device),title,couple,date nullable,status(draft/published/expired),thumbnailUrl,localPage?,server?,publicUrl nullable. Nháp thiết bị không có ownership giả.
- DashboardResponse: actual server RSVP fields +invitationTitle; chỉ từ invitationID thuộc user hiện tại.
- PublicWishItem: id,respondentName,wishMessage,createdAt, không có guestId/attendance/dietary/shuttle/song.
- Favorite IDs: per-user localStorage, ID phải thuộc catalog cưới, không chứa profile/token.
- Không chỉnh canonical invitation/schema editor; metadata nguồn template bổ sung tương thích ngược nếu cần.

Transitions: signed-out→loading profile→dashboard hoặc login; loading data→ready/empty/error; changing user→clear old state→reload; avatar image error→initials; unsupported restore→visible error và giữ nguyên dữ liệu.
