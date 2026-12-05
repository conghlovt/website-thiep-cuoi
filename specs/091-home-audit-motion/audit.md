# Impeccable audit — trang chính Lovea

Phạm vi: route `/`, kiểm tra mã nguồn và Chromium1440/390/320px trước khi sửa. Không phải chứng nhận WCAG hoặc kiểm thử mọi trình duyệt.

| Nhóm | Điểm/4 | Bằng chứng |
|---|---:|---|
| Accessibility |3| Một H1, control có tên, input có label; viền focus trên wine cần rõ hơn. |
| Performance |3| Ảnh lazy, preview tải theo nhu cầu và scroll RAF theo sự kiện; chưa đo thiết bị thật. |
| Theming |2| Palette/font nhất quán, vẫn nhiều màu hardcode trong CSS di sản. Không yêu cầu thêm dark mode. |
| Responsive |3| Không tràn ngang ở ba kích thước; không control nào dưới24px trong phép đo. |
| Implementation integrity |3| Các luồng có sẵn và native controls; motion feedback chưa thống nhất. |

Tổng14/20. P0:0, P1:0, P2:3, P3:0. Không tăng điểm từ một phép đo cục bộ thành tuyên bố toàn bộ WCAG đạt.

## Findings trước sửa

1. **P2 — Viền focus yếu trên nền tối.** Accessibility; màu outline `rgb(155,36,64)` trên nền `rgb(44,16,25)`, vòng2px. Dùng màu paper cho focus tại các cảnh wine để nhận biết khi dùng bàn phím. Không kết luận WCAG toàn trang từ riêng phép đo này. `$impeccable polish`.
2. **P2 — Hover dịch cả nút.** Implementation; base `.lovea-button:hover { transform:translateY(-1px) }` làm vùng bấm di chuyển ở mép con trỏ. Giữ hit area cố định, chỉ dịch icon và đổi màu/border. `$impeccable animate`.
3. **P2 — Giảm chuyển động xóa cả phản hồi.** Accessibility/motion; computed transition của nút là `none/0s`, CSS dùng thời lượng cực ngắn và bỏ mọi transition. Giữ trạng thái tĩnh cho chuyển động không gian, vẫn có đổi màu nhẹ cho control. `$impeccable animate`.

## Mẫu hệ thống và điểm giữ lại

Màu hardcode trong CSS di sản là nợ hệ thống; không đổi toàn bộ token, các trang khác hoặc metadata sản phẩm trong đợt này. Không thêm animation library, blur lớn, autoplay demo hoặc reveal bắt nội dung phải chờ. Giữ đủ157 mẫu, ảnh đúng mẫu, nút native và các luồng source hiện có.

## Recommended actions

Sửa ba finding tại CSS riêng cho home; bổ sung motion khi cuộn theo từng loại nội dung với fallback visible và reduced motion; cuối cùng `$impeccable polish` và chạy lại đo/render. Người dùng đã yêu cầu thực hiện trong cùng đợt, không có bước chờ duyệt bổ sung.

Bằng chứng thô: `audit-before.json`, `detect-before.json`, ảnh `before/`. Sau sửa đối chiếu `audit-after.json` và báo cáo kiểm tra.

## Kết quả sau sửa

Cả ba findingP2 đã được sửa trong phạm vi home. Vòng focus control đã đo tăng tương phản2,28→16,47:1; hover giữ tọa độ nút; reduced computed feedback120ms và không dịch icon. Detector cuối không còn finding trong phạm vi đã quét. Không thay bảng điểm baseline bằng tuyên bố toàn bộ sản phẩm đạt chuẩn; giới hạn kiểm tra nằm tại `verification.md`.

Snapshot audit ban đầu được lưu bởi Impeccable tại `THIEP_CUOI_ONL/frontend/.impeccable/audit/2026-12-03T12-48-57Z__src-pages-homepage-tsx.md`.
