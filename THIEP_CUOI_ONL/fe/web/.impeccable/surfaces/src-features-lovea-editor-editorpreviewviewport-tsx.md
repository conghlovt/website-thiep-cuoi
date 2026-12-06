---
version: 1
slug: "src-features-lovea-editor-editorpreviewviewport-tsx"
primary_target: "src/features/lovea-editor/EditorPreviewViewport.tsx"
related_targets: ["src/features/lovea-editor/EditorPreviewToolbar.tsx", "src/features/lovea-editor/LoveaEditorPage.tsx", "src/features/lovea-editor/editor-preview.css", "src/features/invitation/invitationSurround.ts", "src/pages/InvitationViewPage.tsx", "src/features/invitation/LoveaFeedPreview.tsx"]
---

# Xem trước thiệp — spec118

Mode: Operate. Phạm vi là dialog xem trước trong editor và surround dùng chung cho editor, thiệp public, template feed. Visual authority: yêu cầu làm toolbar đơn giản, đẹp và responsive; giữ Inter/Paper/Wine của Lovea theo `src/features/lovea-editor/DESIGN.md`, mục Preview118. Không thay thiết kế nội dung thiệp.

Toolbar giữ Khách xem thử, Di động/Tablet/Máy tính, Chạy lại từ đầu, Video Demo, Xem mẫu gốc và Đóng. Mọi điều khiển tối thiểu 44px, input mobile 16px, tên/trạng thái truy cập được và focus rõ. Mobile full bleed, safe areas, vùng điều khiển có giới hạn chiều cao; landscape thấp dùng thanh gọn để giữ vùng thiệp. Loading/slow/error/Retry nằm ngoài scale.

Viewport thật 390/768/1200px dùng cùng iframe; resize/đổi thiết bị không đổi source/key, mất scroll hoặc reset phiên. Native dialog tiếp tục giữ focus, Escape từ iframe và trả focus. Guest preview là minh họa, không gửi phản hồi thật. Transport demo cùng luồng bố cục luôn hiện khi tạm dừng, giữ phát/tạm dừng, replay, mute, tốc độ, tiến độ và dừng; chỉ phát sau thao tác người dùng.

Surround chọn solid/gradient đã xác thực, không URL: loaded cover/source→reviewed V5→catalog→neutral. Shell và iframe dùng cùng ngưỡng 601px; iframe chỉ đổi html/body, giữ root/nội dung/ảnh/font/animation/mobile/opening state. Public giữ snapshot/identity/guest/error hiện có. Feed chỉ đổi nền chính và foreground cục bộ đủ tương phản qua các gradient stops; layout/source/key giữ nguyên. Không fetch ảnh, thêm observer/polling loop hoặc tự mở thiệp.

Evidence: `specs/118-responsive-invitation-preview/browser-checks/` và báo cáo nghiệm thu khi có kết quả thực. Brief này ghi quy tắc, không tuyên bố test-pass counts. Không sửa cảnh báo context có sẵn về iframe/ref/key như hệ quả của đợt này; không đổi API/auth/database/draft/publication hoặc công việc feature116/117.
