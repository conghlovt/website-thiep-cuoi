# Trình chỉnh sửa thiệp — spec108

Mode: Operate. Routes: `/editor/:pageId`, `/editor-template/:templateId`.

Authority: yêu cầu audit và làm lại trình chỉnh sửa nội dung thiệp, xác nhận04/12/2026. Giữ nhận diện Lovea, dữ liệu và engine tài liệu gốc. Thiết kế scoped: `src/features/lovea-editor/DESIGN.md`; mã nguồn: EditorToolbar, EditorPanel, EditorModal, useEditorViewport, editor-workspace.css và LoveaEditorPage.

Hai sidebar từ1200px; dưới1200px dùng native dialog, một bảng/lần. Canvas500px fit theo vùng đo thực, không remount khi đổi panel/viewport. Lưu local/server/publish phản ánh kết quả riêng, live status luôn đọc được. Trình xem trước có focus/Escape cả khi focus vào iframe cùng nguồn. Reduced motion chỉ áp shell, không can thiệp animation gốc trong thiệp.

Bằng chứng và giới hạn ở `../../../../specs/108-editor-ui-remediation/verification.vi.md`. Không đổi public shell, admin, danh mục, marquee, avatar hoặc cơ chế mở thiệp trong đợt này.


Editor132: the user requested a simpler, complete responsive workspace and preview. See the Editor132 section in src/features/lovea-editor/DESIGN.md. The desktop inspector is on demand, compact panels remain native dialogs, mobile tools use a main strip plus More, and selection exposes Edit Details. Main/preview iframe identity, save truth, publication review and package gates must stay intact. Verification lives in specs/132-editor-responsive-refinement.
