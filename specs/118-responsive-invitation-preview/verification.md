# Bàn giao giao diện xem trước thiệp 118

Ngày 06/12/2026. Đã triển khai trực tiếp trong FE, trạng thái **cục bộ, chưa commit/push/xuất bản**.

- Mở editor mẫu: http://localhost:5183/editor-template/thiep-cuoi-39 — chọn **Xem trước**.
- Xem thiệp toàn trang với nền desktop tương ứng: http://localhost:5183/thiep-mau?templateId=cl-thiep-cuoi-39
- Ảnh và báo cáo trên trình duyệt: http://localhost:5183/screenshots/preview118/index.html

Link localhost dùng trên máy chạy dự án. Chưa xác minh từ điện thoại vật lý/máy khác qua LAN hay Internet.

Gallery được kiểm tra ở 1440px và 390px: đủ 12 ảnh tải thành công, không tràn ngang; 12 URL ảnh và hai route sản phẩm đều trả HTTP 200. Bằng chứng: `browser-checks/gallery-proof.json`. Bộ ảnh xuất từ PNG đã được kiểm tra, không dựng lại giao diện để minh họa.

## Giao diện đã thay đổi

Thanh công cụ Paper/Wine/Inter thay bố cục tối nhiều pill. Tên thiệp giới hạn hai dòng trực quan nhưng giữ đầy đủ nội dung và accessible name; trạng thái nháp/đồng bộ nhỏ, có điều kiện backend. Nút Đóng44px giữ ở góc trên, ba chế độ390/768/1200px vẫn là viewport thật. Trên điện thoại, nút phụ dùng icon có tên truy cập và tooltip; không đẩy Đóng xuống nhiều hàng. Trường khách xem thử16px, có nhãn và thông báo RSVP/lời chúc chỉ thử.

Trình diễn là hiệu ứng thiệp và tự cuộn hiện có, không phải video mới. Play/pause, tiếp tục, phát lại, tốc độ, nhạc, tiến trình và dừng được gom vào thanh trong bố cục phía trên thiệp; không còn HUD nổi che nội dung. Một phiên trình diễn tạm thời được theo dõi riêng với phần trăm, nên tạm dừng ở0% vẫn giữ điều khiển. Phát lại trễ có kiểm tra đúng tài liệu và được hủy khi dừng/đóng.

Khung xem trước dành phần chiều cao còn lại cho thiệp; không ép tối thiểu240px trên màn hình thấp. Mobile dùng toàn màn hình và safe area; landscape có một hàng điều khiển gọn. Loading/error/retry nằm ngoài lớp scale nên nút Thử lại vẫn44px khi xem desktop trên điện thoại. Nút dùng cặp Wine/Paper có tương phản đo được10,54:1.

Phím Esc được gắn lại đúng tài liệu sau Replay/Retry qua frameSession. Focus trả về nút mở. Tab/ShiftTab có fallback chỉ trong preview nếu focus rơi ra nền; tôn trọng browser chrome và native dialog con. Listener và rAF bàn phím được hủy cùng phiên; không thêm vòng lặp chạy thường xuyên.

## Nền theo từng mẫu

Ba nơi dùng cùng một helper: editor preview, thiệp toàn trang InvitationViewPage và template feed preview. Nền outer stage và hai bên trong iframe desktop đồng bộ với nhau.

Ưu tiên màu/gradient hợp lệ từ bìa đã render → canvas có màu thực → profile bìa đã đối chiếu → màu catalog → nền trung tính. Chỉ dùng solid/gradient đã kiểm tra; không đưa URL ảnh, ảnh cá nhân hoặc CSS tùy ý vào lớp nền. Không tải thêm ảnh nền, lấy màu từ ảnh, polling hoặc MutationObserver cho việc phối nền.

Rule nhúng chỉ tác động `html, body` khi iframe rộng hơn600px; giữ root canvas, node, nội dung, font, ảnh, bố cục và trạng thái mở. Mobile giữ nền nguồn. Style có owner/id riêng, gắn cuối body để thắng rule tối của tài liệu cũ, có disposer. Màu bìa lúc tải được giữ ổn định sau khi mở; không thay nền liên tục theo từng đoạn cuộn.

Ví dụ đã render: CL39 `#f8f1e7`, CL47 `#fcf7ed`, CL162 `#d4c3a7`, CL17 `#2e1017`. Feed chỉ đổi màu chữ rail trong vùng nền nếu cần, giữ sidebar/nút trắng. Tương phản rail đã đo: CL39 5,04:1; CL17 16,57:1; CL162 8,60:1.

## File và ranh giới

Trong `THIEP_CUOI_ONL/fe/web/src/`:

- `features/lovea-editor/EditorPreviewToolbar.tsx`: UI toolbar và transport controlled, tách khỏi page lớn.
- `features/lovea-editor/editor-preview.css`: CSS preview riêng, responsive, focus, reduced motion và cặp màu retry.
- `features/lovea-editor/EditorPreviewViewport.tsx`: scale phần thiệp, overlay không scale, ResizeObserver có cleanup.
- `features/lovea-editor/EditorModal.tsx`: session iframe cho Esc và fallback Tab được giới hạn vào preview.
- `features/lovea-editor/LoveaEditorPage.tsx`: kết nối callbacks/state, nền, cleanup, guest sandbox; mẫu gốc lấy đúng source identity khi editor đã chuyển sang URL pageId.
- `features/lovea-editor/editor-workspace.css`: bỏ các rule preview cũ đã thay thế; giữ rule editor khác.
- `features/invitation/invitationSurround.ts`: resolve/install và foreground tương phản theo gradient stops.
- `pages/InvitationViewPage.tsx`: nền trong pipeline chuẩn bị nguồn và snapshot công khai sẵn có.
- `features/invitation/LoveaFeedPreview.tsx`: nền stage và màu nhãn rail theo scope template, giữ key/ref/layout/animation.
- `features/lovea-editor/DESIGN.md`, `.impeccable/surfaces/src-features-lovea-editor-editorpreviewviewport-tsx.md`: ghi quy tắc preview118; giữ các phần cũ.

Không sửa API/auth/DB, schema lưu thiệp, danh mục157 mẫu hoặc file dữ liệu/ảnh/animation gốc. Diff rebrand116 và hỗ trợ117 có sẵn được giữ. Có source-before cho phần preview đã thay; không hoàn nguyên toàn workspace. Không thêm dependency hay ảnh marketing mới. Các ảnh xuất dưới screenshots/preview118 chỉ là bằng chứng QA.

## Kết quả kiểm tra

| Phạm vi | Kết quả | Bằng chứng |
|---|---|---|
| Luồng xem trước |18 nhóm đã có kết quả đạt,0 runtime exception/0 business writes | browser-checks/suite-summary.json |
| Responsive/44px |320/390/601/700/768/1440 và844×390; không overflow, stage>150px, nút Đóng không mất | actions.json và renders.json |
| Thiết bị thật trong iframe |390→768→1200, giữ iframe/Document; Replay/Retry mới tạo phiên | actions.json |
| Khách/tìm đúng mẫu |Tên dài cập nhật bìa xem thử; original link giữ đúng mẫu; RSVP demo không ghi dữ liệu | actions.json |
| Trình diễn |Play/progress, speed/mute, pause/resume, stop,0% pause, cleanup | actions.json, review-fixes.json |
| Phím/touch |Space/Enter, Esc trong iframe sau replay, focus return;24 Tab+8 ShiftTab; touch/reduced motion | actions.json, keyboard-focus.json |
| Error/Retry |Tài liệu iframe thực trả rỗng; lỗi và Retry44px không scale; tải lại nguồn đúng thành công | review-fixes.json và ảnh error-mobile-desktop-mode.png |
| Public renderer |12/12: CL39/47/162/17 ×1440/768/390; source/root/geometry/background/open state giữ nguyên | public-proof.json |
| Feed |4/4: CL39/17 ×1440/390; rail sáng/tối đọc được, tab giữ Document | feed-proof.json |
| Bổ sung đủ3 palette mỗi consumer |4/4: editor CL39/17/162 desktopdevice1200 +feed CL162; outer/inner cùng màu, giữ identity | palette-completion.json |
| Helper |7/7: ưu tiên nguồn/fallback, màu/gradient hợp lệ, chống URL/CSS injection, contrast và cleanup | invitation-surround-tests.json |
| TypeScript/build/lint |Đạt. Build còn cảnh báo chunk>500KB và thời gian plugin legacy hiện có | build.log, lint.log |
| Workspace |0 failure,4 cảnh báo tư liệu lịch sử thiếu có sẵn | workspace-check.log |
| Impeccable |Hai finding đã resolved; reviewer ship trong phạm vi change | finish-review.md, verdict-pass.md |

Bộ18 là kết quả đối chiếu các lần chạy có truy vết:15 nhóm chính đạt trong actions.json, recovery được chạy riêng với fault injection đúng; thêm0% pause và Tab-cycle. suite-summary.json chỉ rõ file chứng minh từng nhóm; giữ raw lần thất bại để đối chiếu. Không biến các lần chạy thành một phiên giả.

Các lỗi thật đã sửa trong quá trình nghiệm thu: Esc mất listener sau khi thay iframe, original link dùng code sau chuyển URL editor, màu retry bị trùng nền Wine,0% pause mất transport, và focus có thể rơi về BODY khi Tab qua ranh giới iframe. Harness ban đầu đã giả định URL-blocking sẽ làm hỏng preview; giả định không đúng với lần chạy đó. Bản fault cuối nạp tài liệu rỗng thật và dùng nút Retry, không chọc state React giả. Beforeunload của profile QA được chấp nhận để tiếp tục điều hướng; không xóa nháp lưu.

So với trước: ở390px phần điều khiển giảm từ khoảng289px xuống205px; vùng thiệp tăng từ543px lên639px và rộng hơn nhờ bỏ lề/viền dày. Tablet gọn hơn; desktop giữ mật độ ổn định. Tại844×390 thanh gọn còn117px, vùng thiệp241px. Đây là số đo layout của fixture, không phải chỉ số tốc độ.

## Giới hạn và trạng thái

Đã dùng Chrome/Edge thật ở chế độ headless và giả lập viewport/touch. Chưa kiểm thử Firefox/Safari, thiết bị vật lý, browser zoom200% thật, phiên đăng nhập Google hoặc tải một slug đã xuất bản cần tài khoản trong đợt này. Pipeline snapshot public chỉ được chỉnh ở lớp nền; có source review và route renderer trực tiếp, không xuất bản dữ liệu để tạo bằng chứng.

Không tuyên bố mọi157 mẫu đã được chụp/render lại, không chứng nhận60FPS/Core Web Vitals. Không đổi ngày, tên, ảnh hay credit studio của dữ liệu mẫu/nháp trong ảnh QA. Không dùng ảnh tham chiếu làm website nền. Các ảnh gallery là screenshot thật, các nút trong ảnh không tương tác; link editor/demo mở sản phẩm thật.

Detector giữ1 warning Inter phổ biến vì đây là font brand/Operate hiện hành và13 advisory token/radius đã được review. Context tool có cảnh báo tham chiếu cũ trong tài liệu editor; không chạy doctor hoặc mở rộng sửa cấu hình ngoài yêu cầu. React review đã kiểm tra hooks, state dẫn xuất, sự ổn định iframe và cleanup; không thêm fetch/observer/rAF liên tục cho nền.

Graphify được extract đúng phạm vi THIEP_CUOI_ONL rồi export graph.html; các log ghi lần cập nhật cuối. Đối soát Spec Kit kiểm tra12 FR/5 SC và đóng tasks theo bằng chứng, không thêm phase rỗng khi không có gap. Chưa push GitHub hoặc deploy.
