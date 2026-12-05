# Feature Specification: Rà soát và sửa giao diện toàn frontend Lovea

**Created**: 2026-12-04
**Status**: Implemented locally; verification completed05/12/2026 with documented baseline limitations
**Branch**: Giữ nhánh hiện tại; không commit/push/publish.
**Input**: Dùng Impeccable bắt lỗi giao diện, dùng Spec Kit ghi lại lỗi và chỉnh sửa trên toàn bộ các màn hình.

## User Scenarios & Testing

### US1 — Duyệt toàn website trên các màn hình (P1)
Người dùng mở Home, catalog/bộ sưu tập, About, giá, hỗ trợ, tài khoản, hướng dẫn, pháp lý, quản lý thiệp và dashboard. Bố cục, menu, nhãn, form và trạng thái lỗi phải đọc/dùng được từ320 đến1920px.
Acceptance: kiểm kê mọi route đang hoạt động của frontend và các alias dùng chung màn hình; đo rect/overflow và xem ảnh mobile/desktop. Route không tồn tại và link thiệp không hợp lệ phải có thông báo/hành động phục hồi, không để main rỗng hoặc hiện nhầm thiệp.
Independent test: route matrix, dữ liệu tên dài, empty/error/loading và link không hợp lệ trong browser cô lập.

### US2 — Điều khiển xem trước bằng chạm/bàn phím (P1)
Người xem mở thông tin mẫu, xem demo, QR/lời chúc và quay lại. Modal có focus/Escape/return focus, không cuộn trang nền; mobile/tablet có đóng/quay lại và chọn mẫu, QR/lời chúc thực sự hiện được.
Acceptance: giữ canvas/engine/ảnh và hiệu ứng gốc; mobile panel là dialog, điều khiển chính44px; clipboard lỗi không báo thành công và vẫn có link để lấy. Share của popup trỏ đúng mẫu thay vì trang catalog.
Independent test: Info→Demo→Info→close; Escape từ iframe; chạm QR/lời chúc; copy success/failure; viewport ngắn.

### US3 — Bộ lọc và thông tin nhất quán (P2)
Chuyên mục hướng dẫn phải khớp bài đang đọc; chọn nhanh/reset tìm kiếm hỗ trợ phản ánh ở input; tab pháp lý không hợp lệ có mặc định hữu ích. Browser title của public dùng Lovea.
Acceptance: giữ nội dung thật và brand; không tự sửa tên/ngày/ảnh/animation tài liệu thiệp. Không tạo nội dung/quyền lợi/số liệu mới.
Independent test: chọn mọi chuyên mục, đổi query/tab và quay lại, tên truy cập/state/live feedback.

## Functional Requirements

- FR001: inventory bao phủ mọi màn hình frontend đang có; không mặc định admin là cùng sản phẩm. Nhánh frontend-admin riêng không nằm trong scope PRODUCT.md.
- FR002: audit5nhóm Impeccable (a11y, hiệu năng, theming, responsive, integrity), chỉ sửa finding đã xác minh; ghi severity/root cause/source/before-after.
- FR003: giữ UI hiện hành ở nơi không có lỗi; không thay thiết kế/cỡ/ảnh/engine marquee và nội dung/animation của mẫu.
- FR004: sửa guide selection và support query/input, label/type mobile>=16px cho form đã rà; URL tab pháp lý không hợp lệ không làm rỗng nội dung.
- FR005: chuẩn tên Lovea trong metadata public, không bịa hostname production; giữ override metadata rõ ràng.
- FR006: modal thông tin/demo có tên, focus trap/return/Escape và scroll lock; iframe cùng nguồn cũng có Escape; không rơi focus ra trang nền.
- FR007: preview mobile/tablet có back/close và chọn mẫu; QR/lời chúc mở panel thực; giữ iframe khi mở panel/resize và nội dung gốc sẵn sàng.
- FR008: share/QR dùng đúng route của mẫu; copy failure có thông báo trung thực và link có thể chọn; form lời chúc demo có tên và ghi rõ minh họa.
- FR009: route không có màn hình có fallback hữu ích. Thiệp công khai không tồn tại/lỗi tải không được fallback sang đám cưới khác; loading/error có nhãn và hành động thử lại.
- FR010: kiểm thử responsive320/390/768/1024/1440 và thêm1920/landscape cho component thay đổi; pointer/keyboard/touch tổng hợp, reduced-motion, long/empty/error.
- FR011: mọi API ghi trong QA bị chặn/fixture; không thay tài khoản thật, dữ liệu backend, OAuth hoặc publish thật. Giữ thay đổi người dùng và các sửa editor108.
- FR012: spec/plan/tasks/issue register, build/lint/integrity/detector, ảnh sau tải, report/links/limits và Graphify code-only/export; báo cục bộ rõ ràng.

## Success Criteria

- SC001: mọi route đang hoạt động có entry coverage; alias cùng màn hình được ghi, không nhận kiểm tra mẫu đại diện là đã xem từng157tài liệu.
- SC002: không có overflow mới hoặc thao tác chính bị khuất ở các viewport đã đo; component thay đổi dùng được ở mobile/tablet/desktop và màn hình ngang thấp.
- SC003: các finding tương tác nêu trong issue register có regression check qua; modal/panel không remount tài liệu thiệp do chỉ đổi UI.
- SC004: không có false-success copy, wrong-template fallback hoặc main rỗng cho URL không hợp lệ; nội dung/chuyển động gốc không bị thay.
- SC005: hoàn thành work trong scope và báo đúng giới hạn/known baseline failures; không tuyên bố WCAG/thiết bị thật hoặc mọi trình duyệt khi chưa kiểm tra.

## Edge Cases / Assumptions

“Toàn bộ màn hình” được áp dụng cho website Lovea trong frontend: public, auth, dashboard, editor, preview và lỗi; admin là app riêng theo PRODUCT.md. Với tài liệu thiệp, kiểm tra wrapper/common interactions và mẫu đại diện, không sửa nội dung157mẫu. Catalog/Home/ảnh cinematic giữ nguyên. URL sai, private API lỗi, clipboard denied, bàn phím trong iframe, dialog lồng nhau, resize khi panel mở, tên/email dài và giảm chuyển động đều có kiểm tra phù hợp.
