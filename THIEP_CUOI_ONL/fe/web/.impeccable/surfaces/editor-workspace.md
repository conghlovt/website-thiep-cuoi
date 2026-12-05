# Trình chỉnh sửa thiệp — spec108

Mode: Operate. Routes: `/editor/:pageId`, `/editor-template/:templateId`.

Authority: yêu cầu audit và làm lại trình chỉnh sửa nội dung thiệp, xác nhận04/12/2026. Giữ nhận diện Lovea, dữ liệu và engine tài liệu gốc. Thiết kế scoped: `src/features/cinelove-editor/DESIGN.md`; mã nguồn: EditorToolbar, EditorPanel, EditorModal, useEditorViewport, editor-workspace.css và CineLoveEditorPage.

Hai sidebar từ1200px; dưới1200px dùng native dialog, một bảng/lần. Canvas500px fit theo vùng đo thực, không remount khi đổi panel/viewport. Lưu local/server/publish phản ánh kết quả riêng, live status luôn đọc được. Trình xem trước có focus/Escape cả khi focus vào iframe cùng nguồn. Reduced motion chỉ áp shell, không can thiệp animation gốc trong thiệp.

Bằng chứng và giới hạn ở `../../../../specs/108-editor-ui-remediation/verification.vi.md`. Không đổi public shell, admin, danh mục, marquee, avatar hoặc cơ chế mở thiệp trong đợt này.
