# Feature Specification: Lovea homepage theo ảnh tham chiếu

**Feature Branch**: giữ nhánh hiện tại, không tự commit/push.
**Created**: 2026-12-04
**Status**: Ready for implementation
**Input**: MASTER PROMPT — LOVEA HOMEPAGE REDESIGN và ảnh người dùng cung cấp; cân chỉnh logo với thanh menu.

## User Scenarios & Testing

### User Story1 — Khám phá Lovea qua trang chủ (P1)

Người xem nhận diện thương hiệu thiệp cưới, hiểu sản phẩm, xem mẫu và bắt đầu tạo thiệp.
Independent Test: đọc trang từ hero tới footer, dùng CTA và logo trên desktop/mobile.
Acceptance: đúng13 vùng theo ảnh; hero cưới điện ảnh, burgundy/kem/serif italic, ảnh sạch không cắt mặt; logo cân menu và về đầu trang chủ, không mục Trang chủ trong navigation; CTA đi tới chức năng thật.

### User Story2 — Xem mẫu trong hai hàng đang hoạt động (P1)

Người xem tiếp tục dùng hai hàng ngược chiều, hover/touch xem nội dung và mở demo/chi tiết.
Independent Test: đứng yên con trỏ, hover có chủ đích, wheel, touch, resize và bật/tắt chuyển động.
Acceptance: giữ engine/DOM/cards/key/ref/listener/state/tốc độ; chỉ một card preview, một hàng dừng khi tương tác; không transform/reveal lên cha marquee; không remount/reset khi các section khác đổi trạng thái.

### User Story3 — Đánh giá sản phẩm và tìm trợ giúp (P2)

Người xem hiểu editor, lợi ích, quy trình, sự kiện, gói và câu hỏi thường gặp.
Independent Test: kiểm tra giá từ catalog, mở FAQ, tới hướng dẫn/hỗ trợ/thiệp; kiểm tra thiếu video/review được xử lý trung thực.
Acceptance: không số liệu/review/rating/discount giả; không video/play giả; sự kiện chưa có sản phẩm ghi Sắp ra mắt; giữ bố cục tương ứng bằng dữ liệu thật; không newsletter/social giả.

### Edge Cases

320px/màn hình thấp, tên chữ tiếng Việt, ảnh/font chậm, reduced motion, chuyển tab, đang scroll khi hover, tải ảnh ngoài section, đăng nhập/đăng xuất và header account hiện hành.

## Functional Requirements

- FR001: thứ tự13 vùng: header, hero, intro, dual-row, editor, benefits,4steps, events, pricing, stories/reviews, FAQ, final CTA, footer.
- FR002: tái hiện sát ảnh về tỷ lệ/spacing/type/nền; chỉ vùng thiếu tài nguyên hoặc dữ liệu và marquee được điều chỉnh như brief cho phép.
- FR003: bảo toàn toàn bộ marquee/card/preview/opening và business logic; không mới animation/smooth scroll engine.
- FR004: nav không có Trang chủ; logo rõ, fit menu, luôn về `/`; xác thực/avatar/menu105 vẫn hoạt động.
- FR005: ảnh có kích thước khai báo, lazy ngoài hero; hero eager; không video autoplay có tiếng, nút play hoặc controls giả.
- FR006: dùng157 mẫu WEDDING và giá thực Free0/Basic199000/Premium299000; không số khách/rating/discount chưa xác minh.
- FR007: responsive320/375/390/430/768/1024/1280/1440/1920, không tràn ngang ngoài row chủ động, không mất mặt/chữ/nút.
- FR008: một H1, sections có heading/name, SEO giữ, native links/buttons/details, focus/bàn phím/chạm/reduced motion.
- FR009: animation chỉ vùng con ngoài marquee, visible default, observer cleanup, không React state mỗi frame.
- FR010: kiểm tra thật render/các luồng, so sánh marquee baseline, đo performance chỉ báo số đã đo, asset/provenance/giới hạn và bản cục bộ; cập nhật Graphify.

## Success Criteria

- SC001:13 vùng đúng thứ tự, menu/logo/CTA/FAQ sử dụng được; không lỗi JS mới.
- SC002: tất cả viewport nêu trên không overflow toàn trang hay ảnh/chữ lỗi.
- SC003: frozen marquee source hashes giữ nguyên;2 hướng/tốc độ/preview và scroll độc lập qua kiểm thử trước/sau.
- SC004: build/lint qua hoặc báo chính xác cảnh báo nền; kiểm tra integrity và giới hạn ghi riêng.
- SC005: ảnh toàn trang và báo cáo từng vùng có thể mở qua link đã kiểm tra; không khẳng định pixel-perfect/CWV vượt dữ liệu đo.

## Assumptions và điều chỉnh có căn cứ

Không có file video, đánh giá Lovea có xác minh, số khách/rating, billing tháng/năm, newsletter API/social chính thức. Theo brief, dùng poster sạch và link hướng dẫn/demo thật; storycase thiệp thật thay review giả, số liệu sản phẩm thay khách/rating, giữ giá catalog và nhóm sự kiện chưa có là Sắp ra mắt. Không thay backend/API/auth/database/catalog. Thiết kế header/footer mới chỉ Home; logo shared chỉ sửa tỷ lệ và nét tối thiểu có kiểm tra trang khác.
