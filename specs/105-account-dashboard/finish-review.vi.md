# Rà soát hoàn thiện dashboard — 04/12/2026

Disposition: **ship ở phạm vi feature cục bộ**. Review trực tiếp trong phiên triển khai, không nhận là review độc lập. Delegated browser runner dừng trước khi chạy vì giới hạn credits; phiên gốc đã chạy toàn bộ harness Chrome/Edge và kiểm tra ảnh cuối.

## Evidence

Ảnh hợp lệ: browser-checks/evidence/chrome-overview-1440.png, chrome-overview-390.png, chrome-public-account-menu-desktop.png, chrome-view-invitations.png, chrome-view-wishes.png, chrome-view-rsvp.png và edge-overview-390.png đã mở xem. Không có phần trống/đen, font/ảnh đã tải. Capture có tên QA, email.invalid, số liệu/ảnh G fixture; không coi là dữ liệu hoặc consent của người dùng thật. Nguồn raster dùng lại asset thumbnail và Google G chính thức đã có, không tạo chân dung giả.

## Fidelity matrix

| Hạng mục | Đánh giá |
|---|---|
| Sidebar nhóm tác vụ, tài khoản ở cuối | Match cấu trúc tham chiếu; đúng các mục được giữ và phần loại trừ |
| Topbar search, gói, avatar/menu | Match tác vụ; bỏ notifications/credit không có API |
| Greeting, recent, response summary, usage, shortcuts | Match reading order; dữ liệu thật hoặc empty/error, không fake0 |
| TYPE | Acceptable adaptation: Inter thao tác và Lovea wordmark; không sao chép thương hiệu CineLove |
| FORM | Acceptable adaptation: Wine/neutral ấm của Lovea; panel gọn, invitation rows bỏ card lồng |
| ACTIONS | Native controls và link thực; menu/route/search/favorites/retry/logout được drive; restore adapter có26 kiểm tra |
| Mobile | Drawer native, search hàng riêng, xếp panel dọc; không ép desktop thành chữ nhỏ |

## Corrections và xác nhận

Đã tách account label helper khỏi TSX để không thêm cảnh báo Fast Refresh; gom3 thống kê RSVP/gói; bỏ viền card lồng ở danh sách; chặn hiển thị cache có backendId không thuộc owner-list mới. Viền focus avatar Wine có tương phản trên hero/giấy; nháp cũ ghi rõ trên thiết bị. Lượt cuối Chrome38/38 và Edge38/38,5 viewport mỗi engine (320/390/820/1440/1920),0 runtime exception. Ctrl+K, reduced-motion, copy handler và thứ tự Tab đã đạt. Build0/lint0,7 cảnh báo cũ. Ảnh1920px và390px cuối đã mở xem, không tràn trang hay ảnh/font thiếu.

## System alignment

DESIGN.md và sidecar được bổ sung vai trò dashboard có phạm vi; Lovea Wine/brand/public menu giữ nguyên. Surface contract có đủ6 block và ghi code-first/pinned. Detector không có primary finding; advisory token/radius của variant được ghi lại, không dùng ignore để che lỗi. Không canonize ví/credit/statistics giả hoặc typography marketing cho tác vụ.

## Limits

Đợt chỉnh menu theo ảnh bổ sung đã kiểm tra lại Chrome48/48 và Edge48/48, gồm màn hình thấp320×640/844×390 và vị trí popup320px. Đủ7 mục theo ảnh, badge gói/nâng cấp; GoogleLinked xác minh từ backend chỉ bật cập nhật ảnh cho tài khoản Google.57 backend tests và11 API checks đạt; Graphify2510 nodes/6221 edges đã xuất HTML. Menu-followup.vi.md ghi rõ nguyên nhân thiếu ảnh, các ảnh QA và giới hạn consent thật.

Chưa thiết bị vật lý/Safari/Firefox, chưa consent Google thật. Profile chỉ đọc do chưa có API sửa hồ sơ. Nháp/yêu thích theo thiết bị; cache server chỉ hiện khi owner xác nhận. Workspace check còn5 lỗi nền có trước, không được nhận là đạt toàn repository. Không mở rộng phạm vi sửa archive/catalog của người dùng.
