# Feature Specification: Sửa giao diện trình chỉnh thiệp Lovea

**Created**: 2026-12-04
**Status**: Implemented locally; feature verification complete, repository baseline failures documented
**Branch**: Giữ nhánh hiện tại; không tự commit/push/xuất bản.
**Input**: Dùng Impeccable bắt lỗi, Spec Kit phân tích và làm lại; người dùng xác nhận phạm vi là trình chỉnh sửa nội dung thiệp cưới.

## User Scenarios & Testing

### US1 — Sửa thiệp trên điện thoại và máy tính (P1)

Người dùng nhìn thấy thiệp và tiếp cận các công cụ, lưu, xem trước, xuất bản ở mọi kích thước.
Acceptance: canvas không bị hai sidebar chiếm hết;320–1920px có vùng xem hữu dụng, mặc định vừa khung, không cắt ngang thiệp; panel compact có tên, đóng được bằng Escape và trở lại nút mở; thay viewport/panel không remount canvas hoặc mất chọn, nội dung, lịch sử.
Independent test: mở CL122 ở320/390/768/1024/1440/1920, dùng panel, chỉnh tên cục bộ, đổi panel/resize và xem trước.

### US2 — Biết thiệp đã lưu ở đâu (P1)

Người dùng nhận đúng trạng thái đang chỉnh, lưu thiết bị, đang lưu, đồng bộ máy chủ và lỗi.
Acceptance: draft mới chưa có xác nhận máy chủ không hiện đã đồng bộ;401/503/network lỗi không báo đồng bộ thành công; vẫn giữ nháp cục bộ nếu lưu local thành công; chỉ tăng syncedRevision khi request xác nhận thành công; thay đổi phát sinh trong lúc lưu không bị ghi đè. Trạng thái có thể đọc trên mobile và được thông báo qua live region.
Independent test: API success/failure/offline và local-storage failure trong profile cô lập, không ghi dữ liệu thật.

### US3 — Điều khiển bằng bàn phím và hiểu thông tin (P2)

Các trường có tên truy cập, nút chọn công cụ/theme công bố trạng thái, dialog có tên/focus/Escape/khôi phục focus. Checklist phân biệt thông tin đã điền với nội dung đã xác minh, không tự sửa ngày mẫu.
Independent test: accessibility tree các tab cơ bản, Tab/Enter/Space/Escape, preview và dữ liệu ngày khác nhau giữ nguyên.

## Functional Requirements

- FR001: sửa sidebar/toolbar responsive; mọi thao tác quan trọng nằm trong viewport, mục chạm chính44px.
- FR002: fit canvas theo workspace nhưng giữ hệ tọa độ/iframe/bridge và nội dung mẫu; giữ key/ref, không reset theo panel/viewport.
- FR003: panel compact có tên/trạng thái/close/Escape/focus return; một panel mỗi lần, form không bị reset khi đóng.
- FR004: lưu phản ánh kết quả thật; không dựa navigator.onLine để nhận máy chủ đã lưu, không báo xanh/toast đồng bộ khi API lỗi.
- FR005: không mất nháp hoặc ghi đè thay đổi mới khi lưu bất đồng bộ; local/server/publish là trạng thái riêng.
- FR006: save status luôn tiếp cận được trên mobile, có status/alert tương ứng và hành động khôi phục phù hợp.
- FR007: các input/textarea/select tương tác có tên truy cập; theme/tab công bố lựa chọn, focus rõ, không thêm emoji thay icon.
- FR008: preview và dialog liên quan có semantics/focus/Escape đúng, vừa viewport; không đổi hành vi mở thiệp/animation nội dung.
- FR009: checklist chỉ nói mức hoàn thiện/đã điền; không khẳng định ngày/nội dung đúng hay đồng bộ khi chưa kiểm chứng, không tự đổi dữ liệu mẫu.
- FR010: giữ route, API, các tính năng chỉnh sửa, autosave/history/backups và source người dùng; không sửa Home/catalog/avatar/marquee ngoài phạm vi.
- FR011: kiểm tra render desktop/mobile, keyboard/touch, save failure và persistence thật qua fixture cô lập; build/lint/integrity, ảnh/báo cáo, Graphify.

## Success Criteria

- SC001: canvas visible ở mọi viewport nêu trên, frame vừa workspace ở chế độ mặc định, toolbar không bị cắt do overflow-hidden.
- SC002: panel/resize không tạo lại canvas iframe hoặc mất nội dung chỉnh; preview Escape trở về editor và focus hợp lý.
- SC003: mọi kịch bản lưu âm tính không có xác nhận đồng bộ giả; dữ liệu local mới hơn được giữ.
- SC004: các trường tương tác đã rà có accessible name và các nhóm chọn có state; không lỗi JS mới.
- SC005: mỗi finding có yêu cầu/task/evidence trước và sau; báo rõ kiểm tra nào mô phỏng, giới hạn và trạng thái cục bộ.

## Edge Cases / Assumptions

Màn hình thấp, bàn phím/zoom, tên dài, iframe chưa tải, đổi panel trong khi lưu, API401/503/offline, quota localStorage, responsive nhiều lần, preview/replay, reduced motion. Rà soát Impeccable trước, Spec Kit analysis chỉ đọc, sau đó thực hiện sửa theo yêu cầu người dùng đã cho phép; không hỏi lại quyền sửa. Không consent hoặc publish dữ liệu thật khi test.
