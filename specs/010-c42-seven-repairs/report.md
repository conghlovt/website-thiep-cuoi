> Cập nhật: cách khôi phục ảnh gốc tại mục 6 đã được thay bằng bản sửa sạch watermark theo yêu cầu người dùng. Xem [kết quả hiện tại](../011-c42-clean-photo-repair/report.md). Nội dung bên dưới là lịch sử kiểm tra trước thay đổi này.

# C42 — Bảy lỗi cần sửa (2026-11-17)

## Kết quả
1. **Chạm mở thiệp:** bản xem trước C42 bắt đầu đóng; chạm/click hoặc Enter/Space mở phong bì. Dòng hướng dẫn ẩn sau khi mở và xuất hiện lại khi phát lại. Video demo được yêu cầu rõ ràng vẫn tự mở.
2. **Lời mời tràn ảnh:** giữ đầy đủ chữ, dùng cách xuống dòng tự nhiên trong từng đoạn, cỡ15px/line-height1.45 và đưa đoạn lời mời lên một chút để nằm trong ảnh nền, kể cả khoảng dịch của hiệu ứng xuất hiện. Có kiểm tra fit khi font tải xong/resize; không cắt bỏ nội dung.
3. **Google Maps:** iframe gốc chỉ trỏ tới trang maps chung, thiếu truy vấn. Nay dùng địa chỉ nguồn “18A Lý Văn Phức, P. Ô Chợ Dừa, Tp Hà Nội” với URL embed. Địa chỉ và liên kết mở Google Maps hiển thị ngoài iframe. Bridge giữ hỗ trợ địa chỉ/mapQuery đã chỉnh sửa.
4. **2025 / Dec:** dùng Georgia/Times New Roman, màu đỏ nâu#8b2f30, khoảng cách chữ2px để đọc rõ trên nền. Giữ nguyên nội dung ngày tháng theo yêu cầu đổi kiểu chữ/màu.
5. **Lịch lễ:** khôi phục đường dọc mảnh màu đỏ nâu giữa cột icon và chữ, bỏ góc xoay90độ làm đường bị nằm ngang; căn ba nhãn thời gian thẳng cột.
6. **Ảnh hỏng do retouch:** đưa14 nguồn ảnh C42 về đúng ảnh gốc được kiểm tra SHA-256, giữ crop phong bì và các alias ảnh cũ. Chính sách `originalSourceKeys` giữ lựa chọn này khi dựng lại manifest; không chạy AI hay sửa pixel. Ảnh gốc còn watermark CineLove có sẵn. Không công bố là đã xóa watermark mà vẫn khôi phục được mọi chi tiết bị che.
7. **RSVP:** khôi phục đồng bộ giao diện radio với trạng thái `checked` native, giữ input/select/label tương tác. Đã chọn được “không tham dự”, chọn lại “có”, và đổi số người bằng thao tác click/bàn phím thật. Lượt này sửa chọn ô, không bổ sung API gửi RSVP hoặc thông báo gửi thành công giả trong mẫu demo.

## Những chỗ thay đổi
- `archivedTemplateRepairs.ts`: tương tác map/form/phong bì dùng chung và mặc định trình bày riêng C42; có thể chạy trong HTML chuẩn bị sẵn và runtime. Binding idempotent; các node đã chỉnh sửa không bị ghi đè bởi mặc định trình bày.
- `sourceTemplateRuntime.ts`, `legacyTemplatePreparation.ts`: áp dụng sửa sau dữ liệu nguồn và trước saved overrides, kể cả HTML độc lập.
- `CineLoveFeedPreview.tsx`, `sourceOpening.ts`: C42 không mở ngầm; mở lại/hướng dẫn/aria-expanded đồng bộ.
- `cineLoveCanvasBridge.ts`: fallback bản đồ lấy địa chỉ từ source node và cập nhật địa chỉ hiển thị khi có override.
- `build-clean-image-manifest.py`, `templateImagePolicy.json`:14 source keys giữ ảnh gốc, bao gồm URL CDN/local/retouch cũ và ảnh phong bì crop.
- Registry ảnh, catalog image URLs và media mapping188 cấu hình được dựng lại. Node graphs và checksum nguồn ZIP không bị chỉnh sửa.

## Kiểm tra đã chạy
- Build production thành công. Lint exit0, giữ8 cảnh báo có sẵn, không có cảnh báo mới.
- `verify-c42-seven-repairs.cjs`: development và production qua390/768/1280; chạm thật mở, replay đóng, hint đồng bộ, Enter mở, autoplay yêu cầu rõ vẫn chạy; chữ trong ảnh, font/màu ngày, đường thật sự thẳng đứng; radio và dropdown native thay đổi; không có ảnh retouch trong các photo nodes C42 đang hiển thị.
- Saved override màu chữ/mapQuery và khởi tạo lặp đã được kiểm tra trong development; không nhân đôi link bản đồ/đường dọc hoặc ghi đè màu người dùng đã chọn.
- Google Maps probe nhận HTTP200 `text/html`, chuyển sang `/maps/embed`, không có `X-Frame-Options` cấm nhúng. Browser test cố ý chặn provider để kiểm tra địa chỉ/link fallback vẫn có. Truy cập Google Maps thực tế vẫn cần kết nối tới dịch vụ ngoài.
- SHA-256 của14 ảnh gốc khớp; clean-image resolver qua2047 mappings/crop views và2486 ảnh nguồn được cache.
-188 source configs qua12479 node/6301 local media references, không lỗi graph hoặc khác dữ liệu nguồn bổ sung.
- C42 typography qua360/390/430/768/1280: giữ “I love you forever”, “Nice to meet you”, font và bố cục không che chữ. Test cũ nay chủ động mở phong bì trước khi kiểm tra trạng thái mở, đúng yêu cầu mới.
- Footer “Thank you” qua390/768/1280, cuộn đúng đáy, progress100,16 ảnh decode.
- C63 nút mở thật, replay và nội dung trong thiệp qua kiểm tra.
- CineLove regression qua188 mẫu/12271 animation keys, geometry, automatic scroll, replay, lifecycle, editor và guest fixture.
- Không chạy backend/database hoặc tiến trình chỉnh ảnh AI.

## Bằng chứng
[Development](development-browser.json), [production](production-browser.json), [ảnh gốc](original-image-verification.json).

[Bìa](cover-390.png), [lời mời](invitation-390.png), [lịch lễ](timeline-390.png), [bản đồ khi provider bị chặn](map-offline-fallback-390.png).

## Đối soát Spec Kit
FR-001 đến FR-007 và toàn bộ kiểm tra nghiệm thu đã đối chiếu với triển khai. Không còn task xây dựng nào thiếu trong phạm vi này. Constitution là template chưa điền; không có extension hooks. Phần cleanup tiến trình được ghi sau khi tắt server kiểm tra.

Assistant-owned development/production preview servers stopped after verification. No test browser remains listening on9333; existing user services were preserved.

