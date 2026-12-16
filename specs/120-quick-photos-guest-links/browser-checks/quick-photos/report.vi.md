# Kiểm chứng thay ảnh nhanh

Ngày 2026-12-06. Đã đọc Graphify, craft-floor/harden và DESIGN.md riêng của editor;
xem editor hiện tại ở desktop trước sửa, xem ảnh desktop/mobile sau sửa.

## Thay đổi

`EditorQuickPhotos` xuất hiện đầu bước **Ảnh & nội dung** ở cả editor cơ bản và nâng cao.
Chọn tối đa 20 ảnh và không vượt số vị trí ảnh. Có ảnh cũ/mới để đối chiếu, dropdown vị
trí và nút xem vị trí trên thiệp. Chọn vị trí đã dùng sẽ hoán đổi hai mapping để tránh trùng.

Áp dụng tải tuần tự qua upload riêng có sẵn; chỉ khi toàn bộ upload thành công mới đổi
imageUrl trong một giao dịch lịch sử. Giữ crop, kích thước, tọa độ, chuyển động, nội dung,
settings và bản published. Undo một lần khôi phục toàn bộ lượt thay. Merge trên bản nháp
mới nhất, từ chối target mất/đổi nguồn hoặc scope khác, không ghi đè crop vừa chỉnh.

Hủy tải sử dụng AbortController, dừng lượt thay và trả focus về input. Tệp đã upload xong
có thể còn trong thư viện riêng để dùng lại nhưng không áp dụng nửa chừng vào thiệp.
Token/account được kiểm tra trước/sau upload. Đổi page/template unmount panel và hủy request.
Không xóa media gốc, không tự publish và không giả thông báo đã lưu máy chủ.

Backend/DB tiếp tục dùng media upload có kiểm nội dung và ownership, editor_media,
designState/revisions/snapshots hiện hữu; không tạo bảng ảnh hoặc API upload trùng.

## Đã chạy

| Kiểm tra | Kết quả |
|---|---|
| `node specs/120-quick-photos-guest-links/quick-photo-invariants.cjs` | 11 checks PASS |
| `npx tsc -b` trong fe/web | PASS |
| Targeted oxlint cho 3 module ảnh mới/sửa | PASS, không warning |
| `node specs/120-quick-photos-guest-links/browser-checks/quick-photos.cjs` | 10 checks PASS |
| Desktop 1440×900/mobile 390×844 | đã render và xem ảnh; không tràn ngang |
| Axe A/AA/2.1AA, riêng panel thay ảnh mobile | 0 violation |
| File sai MIME | chặn trước upload |
| Lỗi upload thứ hai | cả lượt không đổi designState |
| Review/remap/success | swap mapping, đổi đúng hai vị trí sau mọi upload |
| Undo và hủy upload | một undo khôi phục hai ảnh; hủy giữ nguyên thiết kế |
| Bàn phím | hủy trả focus vào file control, có focus outline |
| Browser runtime | 0 lỗi sau khi loại lỗi do QA init-script chạy trong iframe sandbox |

Helper checks kiểm thuộc tính crop/layer/motion, published/server lifecycle, current crop,
conflicting source, page/template switch, removed/nonphoto target, duplicate target,
unconfirmed media URL, max count và undo/redo thực bằng editorHistoryReducer.

## Bằng chứng và giới hạn

`results.json`, `desktop-review.png`, `mobile-review.png` ở cùng thư mục. Root có kiểm thử
HTTP/PostgreSQL thật riêng cho upload/save/reload. Runner browser ở đây **stub response
media/network có chủ đích** để kiểm tra lỗi và hủy một cách xác định; không coi nó là
bằng chứng đã lưu DB hoặc tích hợp OAuth thật. Chưa kiểm Safari/Firefox/thiết bị vật lý
hay phần mềm hỗ trợ đọc màn hình. Các control ảnh cũ và thư viện vẫn được giữ nguyên.

## Bổ sung tích hợp: lời mời riêng trên mọi canvas

Root live-flow phát hiện mẫu native C42 không có hook tên khách trên bìa. Không sửa bìa
hoặc animation gốc; `PublicInvitationEngagement` bổ sung dòng `Kính mời <xưng hô + tên>`
trên thanh phản hồi dùng chung khi có recipient từ context. Selector ổn định:
`.invitation-recipient-greeting`. Link thường/recipient rỗng không có dòng này; thiết lập
ẩn bottom toolbar vẫn được tôn trọng. Hook tên khách gốc của các mẫu khác tiếp tục giữ nguyên.

- TypeScript, targeted oxlint và diff check: PASS sau sửa.
- Root live-flow thực tế Spring/PostgreSQL: PASS và có ảnh `live-flow/personalized-public.png`.
- Runner `browser-checks/recipient-greeting.cjs`: render **component cô lập với props giả và
  canvas rỗng**, không dùng API/credential; kiểm recipient/generic/rỗng, toolbar opt-out,
  tên dài 390px không tràn và axe 0 violation. Không dùng test này thay bằng chứng server.
- Đã xem ảnh component desktop1440/mobile390 tại `recipient-greeting/desktop.png`,
  `recipient-greeting/mobile.png`; JSON kết quả cạnh ảnh.
- Impeccable detect source: 16 findings đều nằm ở dòng CSS minified cũ (1 cảnh báo font,
  15 advisory về token). Không có finding trên TSX hay các rule greeting mới. JSON lưu
  `live-flow/recipient-detect.json`; không tự sửa nhận diện đang dùng hoặc suppress findings.
