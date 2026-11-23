# Tasks: Animation và typography cho toàn bộ mẫu thiệp

**Input**: spec.md, plan.md, research.md, data-model.md, contracts/renderer-contract.md.
**Status**: Đã hoàn thành T011–T013 cho hotfix font C42. Các hạng mục nâng cấp còn lại tiếp tục pending. Bằng chứng sửa trực tiếp C42 có trong c42-fix-report.md.
**Tests**: Yêu cầu kiểm thử tự động/thủ công nằm trong tài liệu đầu vào và US1–US6.

## Phân công

| Owner | Agent / vai trò | Sở hữu và trách nhiệm |
|---|---|---|
| I | Root, dữ liệu và tích hợp | Types, codecs/autosave, bridge, templateDomSync, renderer/types.ts, snapshotCodec.ts, sourceAdapters.ts, renderSession.ts, InvitationRenderer.tsx, guest/feed, vite helper. Chốt contracts và nối module |
| M | Agent animation, bàn giao từ audit_animation | Registry/engine/keyframes, renderer/templateDefinitions.ts, renderer/motionAdapters.ts, extraction/timeline |
| F | Agent font, bàn giao từ audit_typography | Font audit/manifest/registry/loader/assets đã xác minh |
| U | Agent editor, bàn giao từ audit_editor | CineLoveEditorPage.tsx và inspector/selection components |
| Q | Root đảm nhiệm QA theo lượt | Test fixtures, CDP scenarios, 277-template manifest, video và báo cáo |

Tối đa bốn agent tính cả root. I và Q là cùng root, chạy lần lượt. Chỉ I sửa bridge và templateDomSync. U hoàn tất phần editor rồi handoff cho I khi tích hợp preview lifecycle. `[P]` chỉ áp dụng khi các dependency ghi dưới đây đã hoàn tất và file sở hữu không trùng.

## Phase 1: Setup và inventory

- [ ] T001 [P] I kiểm kê archive, ghép split chuẩn và xác minh CRC/readability, template ID/source/path vào `scripts/audit_template_sources.py` và `specs/003-animation-typography-editor/evidence/source-inventory.json` theo FR-001, FR-002, FR-025.
- [ ] T002 [P] F tạo inventory file/font-face/alias/weight/style/subset/Vietnamese glyph/provenance và trạng thái quyền có bằng chứng tại `scripts/audit_template_fonts.py` và `specs/003-animation-typography-editor/evidence/font-inventory.json` theo FR-005, FR-023, SC-007.
- [ ] T003 [P] M mở rộng `scripts/extract_template_animations.py` và audit JS/CSS/native cho cả 277 mẫu, ghi sections/elements/opening/scroll/interactive/static/unsupported vào `specs/003-animation-typography-editor/evidence/animation-inventory.json` theo FR-002, FR-003, FR-012, FR-025.
- [ ] T004 [P] Q chuẩn bị source baseline và frame timing/kích thước card video trong `THIEP_CUOI_ONL/tests/layout-qa/animation-typography-fixtures.js` và `specs/003-animation-typography-editor/evidence/video-observations.json` theo SC-002, SC-006, FR-024.

## Phase 2: Foundational

- [ ] T005 I hiện thực definition/sections/element IDs, override modes, easing validation và versioned snapshot types tại `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/types.ts` và mở rộng `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveTypes.ts` theo FR-002, FR-008, FR-009, FR-016, FR-021. Giữ các ràng buộc “Duration/delay/stagger dùng giây, hữu hạn và không âm”, “speed và scale hữu hạn và lớn hơn 0”, “distance hữu hạn và không âm”, “opacity trong [0,1]”, “repeat là số nguyên không âm hoặc infinite”, “order là số nguyên không âm”. Endpoint semantics, effective duration và source rest state theo data-model.md.
- [ ] T006 I tạo migration/validation/codec legacy CINELOVE_CANVAS_V1 và schema mới tại `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/snapshotCodec.ts`, nối vào `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveAutosave.ts`, giữ legacy preset/revision/backup và dữ liệu lỗi có thể khôi phục theo FR-020, FR-021.
- [ ] T007 M tạo definitions từ inventory và giữ source native semantics tại `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationRegistry.ts`, `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/templateAnimationCatalog.json` và `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/templateDefinitions.ts` theo FR-001 đến FR-003, SC-001.
- [ ] T008 F hiện thực alias/file registry và readiness loader theo template tại `THIEP_CUOI_ONL/frontend/src/features/invitation/fonts/templateFontRegistry.ts`, `templateFontLoader.ts`, giữ loading/ready/failed và provenance theo FR-005, FR-006, FR-023, SC-007.
- [ ] T009 I sửa source resolver tại `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveAutosave.ts`, `THIEP_CUOI_ONL/frontend/src/app/router/AppRouter.tsx`, và `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/sourceAdapters.ts` để 89 mẫu Chung Đôi giữ đúng identity theo FR-001, US1/AC3.
- [ ] T010 I tạo render session API và disposal contract tại `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/renderSession.ts`, có state chuẩn bị/font readiness, mode và auto-scroll owner theo FR-018, FR-019, SC-009.

Checkpoint contract T005 là đầu vào chung. T006/T007/T008/T009/T010 dùng contract đã chốt. Agent U có thể dựng inspector theo API trong contracts khi I/M/F hiện thực backend của UI.

## Phase 3: User Story 1 — Fidelity và C42 (P1, ưu tiên sửa P0)

**Goal**: C42 tải đúng script font, đủ glyph, một dòng caption dọc và đúng mẫu nguồn.
**Independent test**: Hai caption `uiLSuZJDYq`/`L3AaCrZvGc` trên 360/390/430/768/1280px, loaded face thực và ảnh chụp so video90s.

- [x] T011 [US1] Q viết regression trước sửa tại `THIEP_CUOI_ONL/tests/layout-qa/verify-c42-typography.js`, kiểm loaded face, glyph/line bounds, clip/occlusion và hai caption theo FR-004, FR-006, SC-002.
- [x] T012 [US1] F khôi phục face Carlytte hợp lệ từ archive đã đọc/CRC, ghi alias và provenance trong `THIEP_CUOI_ONL/frontend/src/features/invitation/fonts/templateFontRegistry.ts` và file local dưới `THIEP_CUOI_ONL/frontend/public/legacy/cinelove/fonts/` theo FR-004 đến FR-006, FR-023.
- [x] T013 [US1] I tích hợp readiness của font thật vào `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts` và `THIEP_CUOI_ONL/frontend/src/features/invitation/templateDomSync.ts` trước đo chữ/screenshot, thay URL font đoán bằng registry theo FR-006, SC-002.
- [ ] T014 [US1] I sửa collision/fitting/glyph checks trong `THIEP_CUOI_ONL/frontend/src/features/invitation/templateDomSync.ts` và bridge để xử lý caption xoay sau font-ready, bỏ heuristic tự sửa chữ trang trí chưa chỉnh và giữ geometry khi glyph vừa theo FR-003, FR-004, FR-006.
- [ ] T015 [US1] Q chạy C42 regression, xác nhận source identity hai nguồn và so card cùng kích thước video, lưu bằng chứng vào `specs/003-animation-typography-editor/evidence/c42/` theo SC-002, SC-003, SC-008.

Dependencies T011 có thể chuẩn bị từ T004. T012 cần T001/T008. T013 cần T008/T012. T014 cần T013 và T011. T015 chờ T009/T014.

## Phase 4: User Story 2 — Per-element animation (P1)

**Goal**: Effect thật theo selection, reset giữ text/photo, copy/paste/group và advanced controls.
**Independent test**: Đổi một ảnh slide-up sang zoom-in rồi reset, so tất cả node còn lại và nội dung đã thay.

- [ ] T016 [US2] Q viết test resolver và UI scenario tại `THIEP_CUOI_ONL/tests/layout-qa/verify-animation-inspector.js`, gồm inherit/none/custom, phần tử tĩnh, reset giữ nội dung, easing roundtrip, copy/group và case legacy page preset → custom node → explicit inherit reset → reload/publish trả về native theo FR-008 đến FR-011, SC-004.
- [ ] T017 [US2] M hiện thực resolver override/source/accessibility và native-static semantics tại `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationResolver.ts`, nối `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationEngine.ts`, giữ layout transform riêng theo FR-003, FR-008, FR-019.
- [ ] T018 [US2] M bổ sung trigger/easing/advanced parameters, zoom-out/stagger/mask/parallax/rotate/clip-path và validation theo data-model.md tại `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationEngine.ts` và `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationRegistry.ts` theo FR-009, FR-012. Duration 0 và opacity 0 là giá trị hợp lệ, không bị truthy fallback thay thế.
- [ ] T019 [P] [US2] U tạo inspector đơn giản/nâng cao, easing control và preset preview tại `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/components/CineLoveAnimationInspector.tsx`, dùng contract thật theo FR-009, FR-014.
- [ ] T020 [US2] U hiện thực selection/group và editor transaction reset/copy/paste chỉ effect tại `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/animationTransactions.ts` và `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/CineLoveEditorPage.tsx`. Nâng history entry hiện có chứa designState, animationOverrides và legacy animationPreset để undo khôi phục nguyên transaction. Reset phần tử lưu explicit inherit khi legacy còn hiệu lực, reset toàn template giữ nội dung, theo FR-010, FR-011, SC-004.
- [ ] T021 [US2] U nối tab HIỆU ỨNG, manual preview và pause mặc định tại `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/CineLoveEditorPage.tsx` theo FR-014, FR-017, US2/AC4.
- [ ] T022 [US2] I nối animationOverrides và explicit inherit qua autosave/snapshot tại `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveAutosave.ts` và `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/snapshotCodec.ts`, giữ easing và nội dung theo FR-010, FR-016, FR-020, FR-021. History UI do U sở hữu tại T020.
- [ ] T023 [US2] Q chạy browser scenario effect/reset/copy/group/reload tại `THIEP_CUOI_ONL/tests/layout-qa/verify-animation-inspector.js` và lưu evidence theo SC-004.

Dependencies T016 sau T005. T017 cần T007/T010. T018 tiếp T017. T019 chỉ cần T005/API đã chốt, có thể song song T017/T018. T020/T021 dùng UI T019, integration cần T017/T018. T022 cần T006/T020. T023 chờ T021/T022.

## Phase 5: User Story 3 — Font và kiểu chữ (P1)

**Goal**: Typography inspector đầy đủ, preview font thật và sparse override.
**Independent test**: Thay tên có dấu, thay riêng một thuộc tính và reload, so source styles còn lại.

- [ ] T024 [US3] Q viết test typography preservation/load/fallback tại `THIEP_CUOI_ONL/tests/layout-qa/verify-typography-inspector.js` theo FR-005 đến FR-007, FR-015, FR-016, SC-003, SC-007.
- [ ] T025 [US3] I mở rộng default metadata và sparse typography apply/reset tại `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts` và `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveTypes.ts`, snapshot trước auto-fit theo FR-007, FR-016.
- [ ] T026 [US3] U tạo inspector thuộc tính đầy đủ, font picker và weight/style từ face thực tại `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/components/CineLoveTypographyInspector.tsx` theo FR-015.
- [ ] T027 [P] [US3] F tạo metadata grouping Script/Serif/Sans/Editorial/Vintage/Minimal/Romantic và font preview data tại `THIEP_CUOI_ONL/frontend/src/features/invitation/fonts/templateFontRegistry.ts` theo FR-015, FR-023.
- [ ] T028 [US3] F bổ sung kiểm tra face load/failed, Vietnamese precomposed và combining glyph coverage, per-template asset loading tại `THIEP_CUOI_ONL/frontend/src/features/invitation/fonts/templateFontLoader.ts` và font inventory theo FR-005, FR-006, FR-023, SC-007.
- [ ] T029 [US3] U nối tab FONT & KIỂU CHỮ, library preview, spacing/lineHeight/italic/case/decoration/shadow/opacity vào state thật tại `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/CineLoveEditorPage.tsx` theo FR-015, FR-016.
- [ ] T030 [US3] I xử lý nội dung dài có dấu, derived fitting và fallback rõ trạng thái tại `THIEP_CUOI_ONL/frontend/src/features/invitation/templateDomSync.ts` và `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts`, giữ native source typography của field chưa sửa theo FR-006, FR-007, FR-016.
- [ ] T031 [US3] Q chạy typography scenarios, undo/reset/reload và năm viewport tại `THIEP_CUOI_ONL/tests/layout-qa/verify-typography-inspector.js`, lưu actual font và glyph evidence theo SC-003, SC-007, SC-008.

Dependencies T025 dùng T005/T013. T026/T027 có thể song song sau T008. T028 sau T002/T008. T029 sau T025/T026/T027. T030 sau T014/T025/T028. T031 chờ T029/T030. U thực hiện T026/T029 sau phần editor T020/T021 để tránh ghi file đồng thời.

## Phase 6: User Story 4 — Opening và native effects (P1)

**Goal**: Timeline đa lớp, giữ source-specific effects và một auto-scroll owner.
**Independent test**: C42 nắp → ảnh → trái tim theo video0–9s, preview lại khởi động từ đầu.

- [ ] T032 [US4] Q tạo opening sequence/layer/timing fixture và browser test tại `THIEP_CUOI_ONL/tests/layout-qa/verify-opening-timeline.js` theo FR-013, SC-006.
- [ ] T033 [US4] M hiện thực opening timeline play/pause/restart/cancel tại `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/openingTimeline.ts` theo FR-013, FR-018.
- [ ] T034 [US4] M nối motion adapters từng nguồn và native đặc thù tại `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/motionAdapters.ts` và registry, giữ mask/clip/layer khi thay ảnh theo FR-003, FR-007, FR-012.
- [ ] T035 [US4] I hợp nhất opening/auto-scroll owner giữa `THIEP_CUOI_ONL/frontend/src/features/invitation/templateDomSync.ts`, `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveCanvasBridge.ts`, `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/renderSession.ts` và `THIEP_CUOI_ONL/frontend/vite.config.ts` theo FR-013, FR-019.
- [ ] T036 [US4] M chọn continuous keyframes/timing đúng template tại `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationKeyframes.ts` và `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/animationEngine.ts`, tránh class chung ghi đè source timing theo FR-002, FR-003, FR-012.
- [ ] T037 [US4] Q so opening/layer/timing qua video, replay và native effect representative tại `THIEP_CUOI_ONL/tests/layout-qa/verify-opening-timeline.js`, ghi sai lệch đo được trong evidence theo SC-006, SC-009.

Dependencies T033 sau T007/T010/T032. T034/T036 sau T003/T017. T035 sau T033/T034 và root handoff bridge. T037 sau T035/T036.

## Phase 7: User Story 5 — Render parity và snapshot (P1)

**Goal**: Editor/preview/published dùng cùng dữ liệu và runtime, guest ở browser mới đọc được bản server.
**Independent test**: Thay ảnh/chữ/font/effect, preview hai lần, publish bằng môi trường test, mở link ở fresh profile.

- [ ] T038 [US5] I tích hợp facade `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/InvitationRenderer.tsx` hoặc shared host/session tương đương vào feed, editor preview, `THIEP_CUOI_ONL/frontend/src/components/common/InvitationDemoModal.tsx` và `THIEP_CUOI_ONL/frontend/src/pages/InvitationViewPage.tsx` theo FR-018, FR-019.
- [ ] T039 [US5] I nối latest-state/scroll reset/dispose/restart và pagehide cleanup tại `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/CineLoveEditorPage.tsx`, `THIEP_CUOI_ONL/frontend/src/features/invitation/CineLoveFeedPreview.tsx` và `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/renderSession.ts` theo FR-017, FR-018, SC-009 sau khi U bàn giao file editor.
- [ ] T040 [US5] I decode server editorData snapshot và source/version/animationOverrides tại `THIEP_CUOI_ONL/frontend/src/pages/InvitationViewPage.tsx`, `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/snapshotCodec.ts` và `THIEP_CUOI_ONL/frontend/src/services/invitationService.ts`, audit DTO/backend persistence rồi sửa đúng chỗ nếu cần theo FR-020, FR-021, SC-005.
- [ ] T041 [US5] I sửa ACK/retry/revision và published immutability trong `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/cineLoveAutosave.ts` và service contract theo FR-020, FR-021, US5/AC3–4.
- [ ] T042 [US5] I dùng chung legacy HTML preparation cho dev/build và loại hydration/reveal owner cạnh tranh tại `THIEP_CUOI_ONL/frontend/vite.config.ts` và `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/legacyTemplatePreparation.ts` hoặc build helper tương ứng theo FR-003, FR-018, FR-019, SC-005.
- [ ] T043 [US5] Q tạo server save/load/publish fixtures và lỗi/retry cases tại `THIEP_CUOI_ONL/tests/layout-qa/verify-published-snapshot.js`, giữ test data riêng và xác nhận API ACK theo FR-020, FR-021, SC-005.
- [ ] T044 [US5] Q chạy fresh-profile published và production smoke tại `THIEP_CUOI_ONL/tests/layout-qa/verify-published-snapshot.js`, gồm legacy records và preview hai lần theo SC-005, SC-009.
- [ ] T045 [US5] Q kiểm reduced motion, scroll nhanh/ngược và RSVP/map/audio/calendar không bị overlay che tại `THIEP_CUOI_ONL/tests/layout-qa/verify-renderer-interactions.js` theo FR-022, SC-008.

Dependencies T038 cần T009/T010/T013/T017/T025. T039 cần U hoàn tất T021/T029 và T033/T035. T040/T041 cần T006/T022. T042 sau T035/T038. T043 có thể chuẩn bị ngay sau contract snapshot. T044/T045 sau integration T038–T042. Server test dùng môi trường/fixture test, không xuất bản dữ liệu của người dùng thật.

## Phase 8: User Story 6 — Toàn catalog và bàn giao (P1)

**Goal**: Mỗi mẫu có kết quả browser và evidence riêng, báo cáo đủ nhóm deliverable.
**Independent test**: Manifest đủ catalog, pass có đủ scenario, fail/blocked có nguyên nhân cụ thể.

- [ ] T046 [US6] Q xây manifest runner theo template/source/version/mode/viewport/scenario với pass/fail/blocked tại `THIEP_CUOI_ONL/tests/layout-qa/run-animation-typography-audit.js` và `specs/003-animation-typography-editor/evidence/template-results.json` theo FR-024, SC-001, SC-010.
- [ ] T047 [US6] Q chạy native baseline browser cho mọi mẫu tại năm viewport và ba mode, ghi source/static/adapter/unsupported thực tế trong `specs/003-animation-typography-editor/evidence/template-results.json` theo FR-001 đến FR-003, FR-024, SC-001.
- [ ] T048 [US6] Q chạy thay ảnh/chữ, đổi/reset/copy/group effect và preview hai lần theo từng mẫu trong `THIEP_CUOI_ONL/tests/layout-qa/run-animation-typography-audit.js`, giữ frame/crop/mask/typography và published parity theo SC-003, SC-004, SC-005, SC-009.
- [ ] T049 [US6] Q đối chiếu actual loaded font/glyph/fallback với font inventory từng mẫu trong `specs/003-animation-typography-editor/evidence/font-results.json`, tách cmap và browser evidence theo FR-005, FR-006, SC-007.
- [ ] T050 [US6] Q ghi so sánh video cùng card dimensions, timing/layers/caption C42, sai lệch và phần chưa có video tham chiếu tại `specs/003-animation-typography-editor/evidence/video-comparison.md` theo SC-002, SC-006.
- [ ] T051 [US6] Q tổng hợp tám nhóm bàn giao, file source thực sự thay đổi, link preview kiểm chứng và lỗi còn lại tại `specs/003-animation-typography-editor/implementation-report.md` theo FR-025, SC-010.

Dependencies T046 chuẩn bị được sau T001/T004. T047–T050 cần các story integration đã đạt. T051 chỉ tổng hợp bằng chứng đã có. Mẫu blocked chưa được coi đạt và được giao lại đúng owner.

## Phase 9: Polish và nghiệm thu

- [ ] T052 Q chạy regression hiện có, các test mới, `npm run build`, lint đúng phạm vi source thay đổi và dev/production runtime checks trong `THIEP_CUOI_ONL/frontend/` cùng `THIEP_CUOI_ONL/tests/layout-qa/`, ghi kết quả thực tế vào implementation-report.md theo SC-001 đến SC-010.
- [ ] T053 I đối chiếu spec/plan/tasks với code và evidence sau triển khai bằng speckit-analyze/speckit-converge, cập nhật checkbox đúng task đã đạt và thêm phần việc còn thiếu vào `specs/003-animation-typography-editor/tasks.md` theo FR-025, SC-010.

## Dependencies và thực hiện song song

1. T001–T004 là audit/fixtures độc lập. T005 chốt contract, sau đó data/motion/font/UI có thể phát triển theo owner.
2. MVP là US1 cùng phần foundation cần thiết, ưu tiên Carlytte và caption C42. Đây là checkpoint triển khai, chưa đồng nghĩa nâng cấp toàn catalog.
3. M làm T017/T018/T033/T034/T036, F làm T008/T012/T027/T028, U làm T019/T020/T021/T026/T029. I tích hợp qua handoff, không ghi đồng thời file U đang sửa.
4. Q do root đảm nhiệm sau mỗi integration checkpoint, nên không tạo agent thứ năm đồng thời. Có thể tái dùng slot specialist đã hoàn tất khi chạy QA dài.
5. FR và SC trong mô tả là coverage mapping. Tất cả 25 FR và 10 SC đều có task thực thi/nghiệm thu. Task còn unchecked chưa được coi đã triển khai.

## Lệnh bàn giao cho agent

- M đọc contracts/data-model rồi thực hiện các task Owner M theo dependencies. Đọc native source trước khi chuyển effect, không sửa bridge/editor/vite trực tiếp.
- F thực hiện Owner F, báo file font thực/alias/checksum/glyph và trạng thái đọc archive. Handoff loader API cho I và picker data cho U.
- U thực hiện Owner U theo sparse overrides và transaction contracts, bảo đảm controls thao tác state/runtime thật. Handoff file editor cho I trước T039.
- I/Q thực hiện data/integration/QA, kiểm fresh-profile server snapshot, dev/production và kết quả riêng 277 mẫu. Sau mỗi checkpoint nhận evidence từ M/F/U rồi cập nhật task tương ứng.
