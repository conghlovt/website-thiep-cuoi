# Finish review — Lovea Support Center117

## Scope

Review độc lập, read-only đối với mã nguồn: `/ho-tro`, `SupportPage.tsx`, `support/*`, `lovea-support-reference.css` và luồng bài hướng dẫn liên quan. Chuẩn là master prompt của người dùng, spec/research/plan117, PRODUCT.md, DESIGN.md và craft-floor; không thay đổi nhận diện Burgundy/Champagne/Ivory đã được chỉ định.

## Evidence validity

Đã mở và xác nhận từng ảnh `browser-checks/after/support-{1024,1440,1920,768,390,360}.png` và `support-process-{1,2,3,4}.png`: đúng nội dung/kích thước/trạng thái, không vùng đen/trắng do tải lỗi hay capture thiếu. Fullpage bắt đầu từ đầu trang; bốn ảnh process là viewport đã cuộn theo đúng tên. Renders ghi một H1, không ảnh lỗi/fallback và không tràn ngang dương.

Đã đọc bằng chứng chức năng: `support-actions.json` đạt26/26, `guide-proof/support-guide-checks.json` đạt25/25, `recovery.json` đạt2/2. Đây là kết quả harness được bàn giao, không phải tương tác do reviewer tự chạy. Không có raster tham chiếu gốc cục bộ: review bố cục theo brief và tọa độ vùng do người dùng cung cấp; không có pixel-diff hay điểm % fidelity. Review này không xác nhận hiệu năng, Safari/thiết bị thật hoặc production.

## Material findings

| ID | Phát hiện và bằng chứng | Sửa cần thiết |
|---|---|---|
| F1 | Nhịp dọc tại1024 chưa giữ được tỷ lệ của tham chiếu. Trang cao2470px so với1536px; Hero gồm header393px so với286px, chủ đề313px so với200px, quy trình409px so với244px, bài viết495px so với325px, FAQ313px so với159px. Chênh lệch đã được công khai trong composition-review, nhưng vẫn là phần chưa đạt của yêu cầu giữ bố cục/tỷ lệ. | Compact nhịp desktop1024 theo các vùng tham chiếu, ưu tiên padding/gap/min-height và phân bổ diện tích; giữ chữ, nội dung và điều khiển đọc/thao tác được. Không ép chiều cao cố định cho mọi viewport. Gửi lại capture1024 và bảng tọa độ vùng để đối chiếu mức cải thiện. |
| F2 | Phone mockup chồng lên `figcaption` của process. Ảnh bước2/4 cho thấy phần cuối câu chú thích bị che; tình trạng cũng có ở mobile. Chữ mô tả và CTA chính vẫn đọc đủ. | Đặt caption ngoài vùng chồng của phone hoặc dành khoảng trống cho nó; giữ rõ nhãn ảnh thật/minh họa và chiều cao ổn định giữa bốn trạng thái. Xác nhận cả desktop và mobile. |

## Quality bar

Chín vùng đúng thứ tự; năm chủ đề, bốn bước thủ công, năm bài có thật, năm FAQ, policy, CTA sáng và footer Burgundy đều có. Hero cho thấy chất liệu nhung/giấy/lụa, khuôn mặt nguyên vẹn, tìm kiếm là HTML thật và đọc rõ. Container thẳng hàng; mobile chuyển bố cục hợp lý, tab cuộn ngang có chủ ý, không thấy nội dung/CTA chính bị cắt. Copy và đường dẫn bám sản phẩm, không thêm thành tích hay tính năng chưa có.

Inter được brief cho phép và thuộc nhận diện hiện có; không coi warning font là lỗi phải đổi. Các advisory token/radius không đủ cơ sở để thay phong cách đã pin. Không yêu cầu tạo thêm ảnh; sáu capture sản phẩm và stationery có sẵn chứng minh sản phẩm tốt hơn UI hư cấu. Studio credit nhỏ trong thiệp điện thoại là nội dung nguồn được giữ lại, không tuyên bố mọi ảnh UI đều đã loại credit.

## Disposition

**fix** — giữ cấu trúc và nhận diện hiện tại, sửa hai điểm trên rồi recapture cùng ma trận và gửi verdict pass. Đây không phải yêu cầu rebuild; chức năng có bằng chứng tốt, nhưng chưa thể gọi bản hiện tại đạt mục tiêu tỷ lệ tham chiếu.
