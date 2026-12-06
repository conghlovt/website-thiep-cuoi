# Final verdict pass — Lovea Support Center117

## Scope

Chấm lại đúng F1/F2 sau đợt sửa T052; không mở thêm danh sách lỗi, không dùng browser và không chỉnh source. Verdict này đánh giá hai finding đã nêu, không thay thế kiểm thử chức năng/hiệu năng của nhóm triển khai.

## Evidence validity

Đã mở đủ10ảnh mới tại cùng đường dẫn: sáu fullpage `browser-checks/after/support-{1024,1440,1920,768,390,360}.png` và bốn viewport `support-process-{1,2,3,4}.png`. Đúng trang/trạng thái, không capture tải dở hoặc mất nội dung; fullpage từ đầu trang. Đã đối chiếu `browser-checks/renders.json`. Ảnh tham chiếu gốc chỉ có inline, nên không có pixel-diff hoặc điểm fidelity.

## Finding scores

| Finding | Điểm | Bằng chứng và lý do |
|---|---|---|
| F1 — Nhịp dọc1024 lệch tỷ lệ tham chiếu | **resolved** | Chiều cao2470→2148→1734px. Hero gồm header298px so với mốc286px; chủ đề235/200px, quy trình266/244px, bài viết370/325px, FAQ174/159px, policy68/63px, CTA145/121px. Nhịp đã gọn và đủ chín vùng đúng thứ tự; các khối không còn kéo dài tới mức làm mất bố cục tham chiếu như hai lượt trước. Chữ nội dung/tiêu đề/CTA vẫn đọc được trong ảnh1024, các thẻ không cắt nội dung. Với tọa độ người dùng ghi rõ là gần đúng và yêu cầu responsive, chênh lệch còn lại không còn là material gap của finding này. |
| F2 — Phone che caption process | **resolved** | Caption đọc trọn bên dưới cụm thiết bị ở cả bốn ảnh process và sáu fullpage, gồm360/390. Không thấy phone che lại chú thích. Bốn panel desktop giữ cùng chiều cao261,4375px theo số đo bàn giao. |

## Quality bar and limits

Việc giảm mật độ ở1024 vẫn giữ Hero hai dòng, ô tìm kiếm, năm chủ đề, quy trình, năm bài, năm FAQ, policy, CTA và footer; không thấy dấu hiệu scale toàn trang hay rút nhỏ bố cục mobile để đạt chiều cao. Desktop rộng và mobile tiếp tục có nhịp riêng phù hợp kích thước; caption đã tách khỏi thiết bị.

Trang1024 vẫn cao hơn mốc1536px khoảng198px. Đây là sai khác chiều cao được công khai, không phải kết quả đo giống ảnh hay xác nhận pixel-perfect. Không có raster gốc nên chưa thể kết luận từng vị trí hoa, vật thể, màu và pixel khớp chính xác. Kết luận resolved ở đây chỉ đóng hai material finding trong phạm vi review; không tuyên bố đã kiểm lại mọi hành vi, mọi browser hoặc production.

## Disposition

**ship** — F1 resolved, F2 resolved. Hai điểm được giao chấm lại đã được giải quyết trong phạm vi trên; không cần thêm vòng sửa cho danh sách này. Khi báo kết quả, vẫn giữ giới hạn không có pixel-diff gốc và sai khác chiều cao1734/1536px.
