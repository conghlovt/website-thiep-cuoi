# Impeccable audit trước sửa — editor Lovea

Đã xem ảnh/render và accessibility tree trong profile QA cô lập tại `/editor-template/thiep-cuoi-122`; không token hoặc publish thật. Evidence gốc `.tmp-editor-ui-audit/`.

| ID | Mức | Lỗi / bằng chứng | Hướng xử lý |
|---|---|---|---|
| E01 | P0 | Canvas390px rộng0,768px rộng26; aside397+345px luôn shrink-0, root overflow-hidden che lỗi | Layout ưu tiên canvas, panel compact, fit frame |
| E02 | P0 | Intercept API503 vẫn toast đồng bộ thành công, badge xanh Rev1; catch dùng navigator.onLine, draft syncedRevision1 | Hợp đồng lưu trung thực, giữ local, chỉ ack server thật |
| E03 | P1 | Header390px kéo đếnx564; preview/save/publish ngoài màn, badge bị hidden lg:flex | Toolbar responsive, trạng thái lưu luôn thấy |
| E04 | P1 |46/54 text fields trong AX tree không tên; label rời input | Liên kết label hoặc aria-label cụ thể |
| E05 | P1 | Radiogroup chứa button không checked; tab không state | Radio/tab hoặc pressed semantics đúng native keyboard |
| E06 | P1 | Preview fixed div không dialog/aria-modal; Escape vẫn2iframe | Dialog native có tên/focus/close/return |
| E07 | P2 | Checklist nói đồng bộ/đủ nhưng dữ liệu panel2025 và thiệp2026 khác nhau | Nói rõ đã điền, yêu cầu đối chiếu; không tự đổi ngày |

Điểm kỹ thuật trước sửa (0–4): accessibility1, performance3 (chưa benchmark đầy đủ), theming2, responsive0, implementation integrity1; tổng7/20. Không coi điểm này là chứng nhận WCAG hoặc hiệu năng. Các engine/template có sẵn và lịch sử nháp phải được bảo toàn.

Đề xuất xử lý theo thứ tự: Impeccable adapt/harden/layout cho E01–03, harden cho save, audit/clarify cho E04–07, polish cuối. User đã yêu cầu thực hiện sửa, không dừng ở báo cáo.
