---
version: 1
slug: "src-features-marketing-pages-supportpage-tsx"
primary_target: "src/features/marketing/pages/SupportPage.tsx"
related_targets: ["src/features/marketing/support", "src/styles/lovea-support-reference.css", "src/pages/GuidePage.tsx"]
---

# Trung tâm hỗ trợ Lovea

Mode: Read. Giúp người dùng tìm hướng dẫn đúng, hiểu bốn bước tạo thiệp và nhận câu trả lời đúng với sản phẩm hiện có.

Visual authority: ảnh inline1024×1536 và master prompt support117. Burgundy velvet/Champagne hero với ảnh cưới, phong thư, hoa và lụa; năm chủ đề, bốn bước thủ công với ảnh sản phẩm thật, năm bài, FAQ gọn, policy, CTA Ivory có hoa và footer Burgundy. Không tạo dashboard hoặc thay nhận diện. Bản raster tham chiếu gốc không có cục bộ; không dùng điểm pixel-diff giả.

Preserve: APIs/database/auth/routing nghiệp vụ, editor, dữ liệu/animation thiệp, và các trang khác. Giữ IDs bài hướng dẫn; sửa lời hứa sai để khớp tính năng thực. `support/DESIGN.md` chứa biến thể cục bộ; không thay DESIGN.md hệ thống.

Motion: trang trí hero dịch nhẹ, chữ và search cố định; reveal từ trạng thái nhìn thấy; không tự đổi bước. Reduced motion, offscreen/hidden-tab cleanup và không React frame state.

Evidence: specs117/browser-checks có6 kích thước360–1920, bốn bước, search/history/touch/keyboard, loading/error/retry, reduced motion và so sánh bốn route khác. Nhịp laptop1024 đã gọn2470→2148→1734px; reviewer verdict-final đánh giá F1/F2 resolved và ship trong phạm vi hai finding. Giữ chênh lệch198px so mốc1536px và giới hạn không có raster gốc; không gọi pixel-perfect hoặc điểm fidelity.
