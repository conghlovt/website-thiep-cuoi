# Implementation Plan: Animation và typography cho toàn bộ mẫu thiệp

**Feature**: `003-animation-typography-editor` | **Date**: 2026-11-12 | **Spec**: [spec.md](./spec.md)
**Status**: Đã triển khai hotfix C42 về font, ảnh phong bì, vùng chữ và responsive controls. Các phần nâng cấp editor toàn catalog tiếp tục theo tasks.md.

## Summary

Phục dựng font và glyph C42 trước, sau đó mở rộng editor theo cấu hình từng phần tử cho toàn bộ 277 mẫu. Tái sử dụng engine, DOM bridge, designState, revision và source catalog. Definition/source là mặc định bất biến, animationOverrides là dữ liệu riêng của user. InvitationRenderer là facade/session chung trên adapter CineLove/Chung Đôi. Font registry ánh xạ face thật và chặn đo chữ quan trọng đến khi biết trạng thái tải.

## Technical Context

**Language/Version**: TypeScript ~7.0.2, React ^19.3.1, Vite ^8.3.5 theo package.json hiện có. Python dùng cho audit/extraction. Backend có Maven pom.xml.
**Primary Dependencies**: React Router hiện có, browser FontFace/FontFaceSet, IntersectionObserver và Web Animations hoặc CSS transitions. Ưu tiên khả năng sẵn có, chọn thư viện timeline chỉ khi native không đáp ứng contract đã xác định.
**Storage**: localStorage pages/backups hiện có, invitationService và editorData snapshot server. Đọc legacy CINELOVE_CANVAS_V1, bổ sung schema migration và decoder versioned.
**Testing**: Chrome CDP harness hiện có, fontTools/cmap audit, source extraction, browser screenshots/recordings, fresh-profile server roundtrip và production smoke.
**Target Platform**: Browser desktop/mobile tại 360/390/430/768/1280px. So video dùng kích thước card thực, không dùng kích thước toàn màn hình video thay card.
**Project Type**: Web application với legacy templates nhiều nguồn.
**Performance Goals**: Một auto-scroll owner/session, tải font theo mẫu/selection, dùng compositor transforms/opacity khi phù hợp và hủy mọi observer/frame/timer/timeline khi dispose. Báo cáo đo thực tế mobile thay vì gán 60fps khi chưa đo.
**Constraints**: Giữ source identity, default font/motion/layout, text/photo edits độc lập effect. Không suy effect mới cho phần tử source tĩnh. Snapshot published phải đọc được ngoài browser đã tạo.
**Scale/Scope**: 277 mẫu baseline, 188 CineLove với 12.271 animation configs và 89 Chung Đôi cần adapter audit. 552 font binaries local, font archive bổ sung có trạng thái nguồn/CRC/rights riêng.

## Constitution Check

Constitution tại `.specify/memory/constitution.md` còn placeholder. Không suy nguyên tắc từ comment ví dụ. Các gate cụ thể lấy từ yêu cầu người dùng và FR-001 đến FR-025.

- Gate source fidelity được kiểm bằng source definitions, loaded-font/glyph/visual comparison.
- Gate data safety được kiểm bằng migration, reset riêng animation và immutable published snapshot.
- Gate integration được kiểm bằng fresh browser, source resolver hai nguồn và production build runtime.
- Gate coverage được kiểm bằng manifest riêng từng mẫu. Pass parser không được dùng thay browser pass.
- Sau thiết kế, các gate có tasks và acceptance tương ứng. Kết quả implementation của gate còn pending.

## Project Structure

### Documentation

`specs/003-animation-typography-editor/` chứa spec.md, plan.md, research.md, data-model.md, contracts/renderer-contract.md, quickstart.md, tasks.md, checklists/requirements.md và evidence/video-*.jpg.

### Source touch-points

- `THIEP_CUOI_ONL/frontend/src/features/invitation/animations/` giữ registry/catalog/engine/keyframes, thêm resolver và opening timeline khi cần.
- `THIEP_CUOI_ONL/frontend/src/features/invitation/fonts/` chứa font inventory manifest, alias registry và readiness loader.
- `THIEP_CUOI_ONL/frontend/src/features/invitation/renderer/` chứa definition, adapter contracts, migration/decoder và shared session/facade.
- `THIEP_CUOI_ONL/frontend/src/features/cinelove-editor/` giữ types, autosave, bridge và editor. Inspector tách component để giảm sửa file editor lớn.
- `THIEP_CUOI_ONL/frontend/src/features/invitation/CineLoveFeedPreview.tsx`, `src/pages/InvitationViewPage.tsx`, `src/components/common/InvitationDemoModal.tsx` nối session chung theo mode.
- `THIEP_CUOI_ONL/frontend/vite.config.ts` và helper legacy HTML dùng chung cho dev/build, có production smoke test.
- `scripts/` tái sử dụng extraction animation, bổ sung source/font audit khi cần.
- `THIEP_CUOI_ONL/tests/layout-qa/` giữ regression suite và thêm manifest runner cho các scenario feature này.

**Structure Decision**: Runtime chung làm facade trên source adapters và bridge hiện có. Mẫu Chung Đôi giữ template của chính nó. Backend chỉ thay khi audit DTO/persistence chứng minh contract editorData hiện có chưa đáp ứng.

## Phase 0 — Research và ưu tiên

Đã hoàn tất audit chỉ đọc từ ba agent và root. Chi tiết số liệu, source lines, font table và video timestamps ở research.md. P0 C42 là font Carlytte thiếu dẫn đến fallback và wrap, cần tải đúng face rồi đo trước khi can thiệp geometry. Published remote snapshot và production enhancer là hai gap P1 phải có test riêng.

## Phase 1 — Contract và dữ liệu

Chốt data-model.md và renderer-contract.md. Root sở hữu types, migration, snapshot codec/source resolver. Legacy records giữ semantics đang có. Animation override có inherit/none/custom và reset độc lập nội dung. Snapshot có source/version/designState/settings/animationOverrides/revision. Sparse typography fields giữ mọi thuộc tính chưa chỉnh.

## Phase 2 — C42 và font readiness

Font agent kiểm source archive/CRC, manifest, alias và face thật. Khôi phục Carlytte hợp lệ với provenance, loader theo template. Root tích hợp readiness vào bridge/measurement và điều chỉnh collision logic dựa trên glyph bounds. Test hai node C42, loaded face, một dòng/rotate90/không clip ở năm viewport, cùng video90s.

## Phase 3 — Motion runtime và inspectors

Motion agent xây resolver/presets/trigger/timeline và source adapters giữ native semantics. UI agent làm hai inspector trên contract ổn định, copy/paste/group/reset thật và editor pause mặc định. Font agent làm catalog/preview/coverage state. Root tích hợp sparse typography và data transactions.

## Phase 4 — Renderer, lưu và xuất bản

Root gom lifecycle và auto-scroll về shared session, tích hợp feed/editor preview/modal/guest, loại các owner cạnh tranh. Server codec đọc published snapshot trên browser sạch. Production HTML enhancement dùng chung logic với dev. Giữ native handlers/control và published revision độc lập draft.

## Phase 5 — Nghiệm thu toàn catalog

Root/QA chạy 277-template manifest, browser scenarios tại năm viewport, editor/preview/published và source-native baselines. Các test được yêu cầu rõ trong tài liệu gồm thay ảnh/chữ, đổi/reset/copy/group effect, preview hai lần, scroll lên/xuống, fresh-profile published và so video. Mọi blocked entry nêu phụ thuộc và evidence, không được coi toàn catalog đạt khi còn scenario chưa chạy.

## Phân công và quyền sửa file

Trong phiên phân tích, ba agent đã nhận và hoàn tất audit. Bảng dưới là phân công triển khai theo task ID, trạng thái hiện tại là pending. Tối đa bốn agent đồng thời tính cả root.

| Owner | Agent phụ trách | File sở hữu | Điều kiện bắt đầu |
|---|---|---|---|
| I | Root / tích hợp và dữ liệu | cineLoveTypes.ts, cineLoveAutosave.ts, cineLoveCanvasBridge.ts, templateDomSync.ts, renderer/types.ts, snapshotCodec.ts, sourceAdapters.ts, renderSession.ts, InvitationRenderer.tsx, guest/feed entry points, vite.config.ts | Contract và research đã có, làm lần lượt các bước tích hợp |
| M | Agent animation, audit bởi /root/audit_animation | animations/, renderer/templateDefinitions.ts, renderer/motionAdapters.ts, animation extraction | Contract I ổn định trước merge runtime |
| F | Agent font/typography, audit bởi /root/audit_typography | fonts/, font inventory scripts, font manifests/assets đã xác minh | Audit archive và font contract |
| U | Agent editor, audit bởi /root/audit_editor | CineLoveEditorPage.tsx, inspector/selection components | Types/API từ I, runtime và font registry contracts |
| Q | Root đảm nhiệm QA theo lượt | tests/layout-qa/, evidence và báo cáo | Có thể chuẩn bị fixture từ đầu, chạy acceptance sau tích hợp |

Bridge và templateDomSync chỉ I sửa. M/F/U gửi interface hoặc patch handoff để I nối, tránh cùng ghi file. U hoàn tất phần inspector/editor trước khi I tích hợp preview lifecycle trong cùng file. Tests Q được root chạy sau khi đóng mỗi đợt tích hợp, hoặc dùng slot rảnh khi một specialist kết thúc.

## Dependencies và kế hoạch chạy song song

- Đợt 1 gồm source/font/motion inventory song song, Q chuẩn bị baseline video/C42, I chốt schema/codecs/source identity.
- Đợt 2 gồm M runtime, F font registry và U UI trên interface đã chốt. I thực hiện P0 C42 integration khi F bàn giao registry.
- Đợt 3 gồm I shared renderer/snapshot/dev-production, M opening/native adapters, F font coverage và U hoàn thiện inspectors theo handoff.
- Đợt 4 là Q test toàn catalog và I/M/F/U sửa các failure thuộc phần sở hữu. Chỉ đánh dấu tasks xong khi có bằng chứng.

## Risks cần theo dõi khi triển khai

- 44 font entry chưa đọc được từ archive đã ghép, source split cần ghép chuẩn/CRC.
- Font weights/alias khác internal name, glyph check chưa thay thế actual browser face và shaping.
- Default page-wide preset hiện tại có thể xung đột effect resolver per-node, migration cần giữ ý định user đã lưu.
- Chung Đôi chưa có manifest animation theo cùng marker CineLove, cần source adapter audit riêng.
- Fresh-browser published và production runtime chưa được các regression cũ chứng minh.
- Chưa có bản video tên cũ được tài liệu nhắc. Current recording chỉ chứng minh C42 tại các mốc quan sát được.
