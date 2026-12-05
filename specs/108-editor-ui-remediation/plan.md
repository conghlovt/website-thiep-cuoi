# Implementation Plan — Editor UI remediation108

Date:04/12/2026. React19/TypeScript7/Vite8/Lucide hiện có, không dependency/API/backend mới.

## Constitution và phạm vi
Feature slice cinelove-editor. Operate mode: Inter, neutral ấm/giấy, Wine cho hành động/chọn, semantic colors cho trạng thái. Dùng dialog native và controls native. Không thay nội dung/asset template, date, iframe key/ref, bridge/engine/route, autosave/history/backups ngoài sửa xác nhận lưu sai.

## Analysis evidence / quyết định
E01 sidebar397+345px làm canvas0px ở390; E02 API503 vẫn báo sync; E03 toolbar bị cắt và status ẩn; E04 fields không tên; E05 nhóm chọn không state; E06 dialog không Escape; E07 checklist nói quá dữ liệu.

Desktop >=1200px giữ3 vùng, thu gọn có kiểm soát; dưới1200px panel thành native dialog drawer một lần, canvas ở sibling ổn định. Panel content controlled ở parent, đóng không mất giá trị. Toolbar tách module rõ title/status/actions, reflow compact, không ẩn save state. Canvas giữ iframe500px/hệ tọa độ, scale vừa viewport mặc định với ResizeObserver; zoom thủ công/pan trong vùng riêng, nút Vừa khung. Không dùng scroll-loop hoặc unmount canvas do responsive.

Native modal helper áp dụng preview/đổi mẫu/publish: name/Escape/focus return và scroll/size theo viewport. Field labels bổ sung tại source, không MutationObserver tự gán nhãn; button selected/pressed đúng contract. Checklist mô tả mức đã điền và cần kiểm tra, không tự sửa ngày mẫu.

Lưu: syncedRevision draft mới0; helper chỉ nhận thành công khi API có id hợp lệ. Failure/offline không tăng ack; lưu local phải phát hiện quota lỗi; kết quả có metadata local/server. Root UI chỉ toast xanh server khi savedToBackend=true, phân biệt chưa đăng nhập/lỗi/local. Merge không ghi đè draft mới hơn trong pending request; giữ published snapshot semantics đã có.

## Files / ownership
Root: CineLoveEditorPage.tsx header/layout/canvas/modals/save feedback/checklist; new EditorToolbar.tsx, EditorPanel.tsx, EditorModal.tsx, useEditorViewport.ts, editor-workspace.css.
AgentSave: cineLoveAutosave.ts/cineLoveTypes.ts/cineLoveSaveSupport.ts và tests108, không sửa Page.
AgentA11y: Page form attribute additions trong panel interiors, không header/wrappers/canvas/save/modals; khớp source labels, không đổi value/onChange.
Các patch Page dùng vùng không chồng nhau. Không format toàn file.

Tích hợp caller cần thiết: MyPagesPage bắt lỗi quick-publish; dashboardData không báo phục hồi thành công khi localStorage thất bại. Đây là xử lý contract helper, không thiết kế lại dashboard/Home. Sau khi agent dừng vì giới hạn dịch vụ, root hoàn tất tích hợp và chạy toàn bộ kiểm tra cuối.

## Verification
Source/browser baseline giữ ở .tmp-editor-ui-audit; copy metadata/evidence cần cho spec.9 viewport320–1920 và thấp; canvas geometry thật, iframe DOM identity across drawer/resize, form edits/reload giữ, keyboard/tab/pressed/dialog Escape, pointer/touch. Save success/401/503/offline/storage fail/pending change dùng fixture, không dữ liệu thật. Build/lint/integrity, detector, screenshots đối chiếu trước/sau, Graphify cuối. Không claim Safari/physical/fieldCWV khi chưa đo.

## Phases
1.audit/spec/analysis;2.save truth + form attributes độc lập;3.shell/toolbar/panels/fit + dialog + feedback;4.render/functional/regression;5.design/docs/convergence/graph. Không commit/push tự động.
