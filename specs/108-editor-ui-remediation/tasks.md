# Tasks — editor remediation108

## Phase1 — Audit và đặc tả
- [x] T001 Rà source/render/AX, xác minh E01–E07 và scope người dùng.
- [x] T002 Viết spec/plan/contracts/data/checklist và inventory yêu cầu.
- [x] T003 Chạy Spec Kit analysis chỉ đọc:11/11 FR có task,15 tasks,0 critical artifact conflict; phụ thuộc và phạm vi không chồng nhau đã đối chiếu trước sửa.

## Phase2 — US2 Lưu trung thực
- [x] T004 [P] Sửa cineLoveAutosave.ts draft ack/local/server/failure và bảo vệ newer revisions theo FR004–005.
- [x] T005 [P] Kiểm thử helper save success/401/503/offline/storage-fail/pending-edit theo FR004–005.
- [x] T006 Root tích hợp badge/toast/error/always-visible status theo FR004–006.

## Phase3 — US3 Forms và thông tin
- [x] T007 [P] Bổ sung tên truy cập cho các trường panel source, giữ giá trị/handler theo FR007.
- [x] T008 Trạng thái chọn theme/tab, bỏ glyph emoji trùng icon và sửa checklist diễn đạt theo FR007/009.

## Phase4 — US1 Workspace
- [x] T009 Tạo EditorToolbar gọn và nối callbacks/state hiện có theo FR001/006.
- [x] T010 Native EditorPanel compact + một panel/focus/Escape, desktop layout theo FR001/003.
- [x] T011 Canvas fit/zoom/pan theo kích thước thật, giữ500px/ref/key và không remount theo FR002.
- [x] T012 Native EditorModal cho preview/switch/publish theo FR008.

## Phase5 — Verify và bàn giao
- [x] T013 Test render9widths/shortscreen/keyboard/touch/fields/dialog/save/iframe identity theo FR001–010.
- [x] T014 Build/lint/integrity/detector, sửa findings thực tế, chụp ảnh trước/sau theo FR011.
- [x] T015 DESIGN/surface/spec convergence, báo cáo/limits/link, Graphify code-only/export theo FR011.

Dependencies: T001–003 trước source; T004–005 và T007 song song, root T009–012; T006 sau contract save; T008 cùng layout; verify sau source ổn định. Mọi FR có task, không tự dừng ở sửa P0.
