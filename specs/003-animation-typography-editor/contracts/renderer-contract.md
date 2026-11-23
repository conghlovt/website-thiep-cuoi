# Renderer, inspector và persistence contracts

## Resolution

`resolveTemplate(templateId)` trả đúng template source và adapter. Chọn Chung Đôi không được ánh xạ sang một template CineLove chỉ vì cùng style.

`resolveElementAnimation(definition, elementId, overrides, legacySettings, accessibility)` áp dụng lựa chọn per-element rõ ràng, kế thừa source khi mode inherit, giữ backward compatibility với global preset đã lưu khi chưa có lựa chọn mới. Explicit inherit luôn ưu tiên hơn legacy page preset, reset phần tử lưu marker này khi cần. Accessibility biến chuyển động thành trạng thái cuối đọc được. Không mutation definition.

`applyTypography(elementId, explicitOverrides)` chỉ áp dụng field hiện diện, bao gồm giá trị rỗng hợp lệ khi user reset shadow/decoration. Thay text không sinh override font.

## Renderer/session

`InvitationRenderer.prepare(input, mode, host)` resolve source, đăng ký font cần thiết, tạo adapter và trả session. Implementation có thể là component/facade bọc renderer hiện có.

Session có `playOpening()`, `previewElement(elementIds)`, `pause()`, `restart()`, `setAutoScroll(enabled, speed)`, `dispose()`. Dispose an toàn khi gọi lặp. Editor mặc định pause. Preview mới không dùng observer/frame/timeline của session cũ.

Adapter có `getElements()`, `getSections()`, `captureDefaults()`, `applyContent()`, `applyTypography()`, `getSourceMotion()`, `getScrollRoot()`, `createOpeningTimeline()`, `dispose()`. Native animation chưa chuyển sang preset chuẩn phải giữ nguyên semantics qua adapter và được inventory ghi rõ.

Opening timeline kiểm soát layer riêng nắp/giấy/ảnh/phong bì/trang trí. Scroll motion chạy trên animation layer, giữ rotate/scale/position của layout layer. Mỗi session sở hữu duy nhất một auto-scroll loop.

## Inspector

- Tab HIỆU ỨNG đọc selection ID từ editor, hiển thị mode inherit/none/custom và simple/advanced controls. Preview dùng session thật.
- Reset effect chỉ cập nhật animationOverrides. Copy/paste/group là một editor transaction để undo nguyên khối.
- Tab FONT & KIỂU CHỮ đọc font registry thật, font preview/weight/style đúng file, trạng thái loading/failed/coverage. Inspector áp dụng explicit fields và giữ source typography còn lại.
- Selection một phần tử là tương thích với editor hiện có. Multiselect bổ sung tập ID mà không thay semantics của nội dung/form control.

## Snapshot/server

- Tái sử dụng invitationService và trường editorData hiện tại khi server chấp nhận JSON envelope. Audit backend DTO/persistence trước khi thay endpoint/schema.
- Encoder/decoder dùng cùng hợp đồng cho save/reload/publish/guest. Guest đọc server snapshot ngay khi browser không có local record.
- Decoder nhận legacy CINELOVE_CANVAS_V1 và version mới. Không parse CineLove snapshot như ChungDoiEditorData rồi bỏ designState.
- Khi server save lỗi, kết quả phân biệt localSaved và serverSaved. navigator.onLine chỉ là trạng thái mạng, không là ACK của persistence.
- Draft edits không mutate published snapshot đã lưu. Retry phải dùng revision/id hiện có để tránh tạo bản sao hoặc báo nhầm thành công.

## Font readiness và layout

- Registry ánh xạ CSS alias với face descriptor thật, gồm weight/style/unicode-range/subset/axes gắn theo từng file. Giữ source weight và ghi nearest/synthetic policy thay vì đổi source để khớp binary. Chờ tải các face cần dùng bằng trạng thái rõ ràng trước glyph measurement/screenshot.
- Kiểm tra glyph gồm Vietnamese precomposed và combining marks, shaping/line breaks và clip/occlusion trong browser.
- C42 dùng `uiLSuZJDYq` và `L3AaCrZvGc`, source width 332px/rotate90/Carlytte44/spacing6. Tải đúng font rồi đo lại, bảo toàn source geometry khi glyph đã vừa.
- Readiness failed phải có fallback được hiển thị trong UI/report. Không đánh dấu native visual match nếu face gốc chưa tải được.

## Verification

Manifest có entry cho từng template, mỗi scenario/mode/viewport có status và evidence. Native baseline, text/image edit, per-element animation/reset/copy/group, preview twice, remote snapshot fresh browser, reduced motion và controls đều phải được kiểm tra.

Dev và production static build đều phải có bằng chứng runtime. Khi so video, dùng cùng kích thước card, ghi thời điểm từng lớp và sai lệch quan sát được. Pixel differences do font rasterization được báo cùng browser/scale, không dùng chúng để bỏ qua chữ thiếu hoặc sai số dòng.
