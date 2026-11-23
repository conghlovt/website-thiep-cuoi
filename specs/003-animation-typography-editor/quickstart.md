# Quickstart validation

Tài liệu này là hướng dẫn nghiệm thu sau triển khai. Các test runner mới trong tasks.md đang pending, không phải lệnh đã chạy thành công trong phiên phân tích.

## Chuẩn bị

1. Dùng root `D:/developer/Website` và đọc contracts/renderer-contract.md, data-model.md.
2. Dùng đúng Node/Python dependencies đã có. Ghép split archive chuẩn và xác minh readability/CRC trước khi dùng tài nguyên chưa đọc được.
3. Khởi động frontend bằng `npm run dev` trong `THIEP_CUOI_ONL/frontend`. Môi trường server test cần cấu hình invitationService API đang dùng.
4. Dùng Chrome QA profile riêng và snapshot fixture test. Lưu template ID, version, card dimensions và viewport vào evidence.

## C42

- Mở `/preview/thiep-cuoi-42`, kiểm font Carlytte tải được bằng face thực, không chỉ font-family CSS.
- Mở thiệp và đối chiếu các lớp 0–9s với video. Cuộn tới gallery so caption với evidence/video-090.jpg.
- Kiểm hai caption đủ glyph, một dòng xoay90, không clip/occlusion tại 360/390/430/768/1280px.
- Chạy runner dự kiến `node THIEP_CUOI_ONL/tests/layout-qa/verify-c42-typography.js`. Kết quả cần screenshots/font state/glyph bounds.

## Editor

- Thay ảnh và tên tiếng Việt, xác nhận crop/frame/mask/font/timing còn giữ đúng.
- Đổi hiệu ứng riêng một ảnh, điều chỉnh advanced controls, reset rồi copy/paste/group. Undo và reload.
- Chỉnh từng thuộc tính typography. Font preview phải dùng face thật, các thuộc tính chưa đổi giữ mặc định nguồn.
- Editor mặc định pause. Mở preview hai lần, kiểm scroll về đầu và opening/reveal phát lại, dispose session cũ.

## Published và production

- Save/publish fixture test có ảnh/chữ/font/effect override. Mở URL từ fresh profile không chứa localStorage editor.
- So snapshot với preview. Sửa nháp sau publish, xác nhận link vẫn dùng published revision trước đó.
- Giả lập server save thất bại/retry và kiểm trạng thái local/server saved đúng thực tế.
- Chạy `npm run build`, sau đó `npm run preview` trong frontend. Lặp kiểm C42 và guest view trên production output, không dùng build exit code thay runtime evidence.

## Toàn catalog

- Chạy runner dự kiến `node THIEP_CUOI_ONL/tests/layout-qa/run-animation-typography-audit.js`.
- Manifest có entry cho mọi template đang có trong fullTemplateCatalog.json, baseline 277. Kiểm năm viewport, ba mode và scenario nội dung/effect/font/control.
- Mọi pass có evidence, fail/blocked có nguyên nhân và owner. Các mẫu chưa được video riêng tham chiếu vẫn phải có source-native baseline, không gán video C42 làm motion mặc định của chúng.
- Bàn giao implementation-report.md với tám nhóm kết quả FR-025 và danh sách lỗi còn tồn tại.
