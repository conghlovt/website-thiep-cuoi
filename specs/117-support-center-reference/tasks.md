# Tasks: Support center reference

## Setup and foundations
- [x] T001 Inspect Graphify, source, product truth/assets, README/vault availability and current renders; write spec/plan/contracts.
- [x] T002 Capture current product illustrations and record reference regions/asset choices in specs117 and public/media/lovea/support.

## US1 — search and article wayfinding
- [x] T010 Build support hero/search/topic/results components with q/topic URL handling, keyboard focus, async skeleton/error/retry/empty in features/marketing/support.
- [x] T011 [P] Correct five existing guide articles and add GuidePage query/deep-link metadata/breadcrumb without redesign or changing IDs.

## US2 — four-step process
- [x] T020 Build four manual keyboard-operable process states with real screenshots and working CTAs in features/marketing/support.

## US3 — FAQ and next actions
- [x] T030 Add five factual accessible FAQs, policy banner and ivory floral CTA with existing auth/routes.

## US4 — visual reference and motion
- [x] T040 Match nine-region composition using scoped support CSS, current shared header/footer, real stationery/photos and readable type.
- [x] T041 Adapt360/390/768/1024/1440 and add subtle progressive motion/reduced-motion/offscreen safeguards.

## Finish
- [x] T050 Browser-test all controls/states/deep links/touch/keyboard/error/images/fonts; capture desktop/tablet/mobile and four process panels; inspect actual pixels.
- [x] T051 Build/lint/workspace, unchanged-route comparison, local performance samples, Impeccable finish, update design/asset docs/report and Graphify.

Dependencies: T001→T002/T011 parallel (distinct ownership)→T010/T020/T030→T040→T041→T050/T051. No deployment/commit/push implied.

## Phase 1: Convergence

- [x] T052 Thu gọn tiếp nhịp dọc desktop1024 trong lovea-support-reference.css theo FR001/US4/T040 (partial, MEDIUM; reviewer F1), giữ typography và controls dễ đọc, chụp lại cùng ma trận trước khi kết luận fidelity đạt. Bản hiện tại2148px so tham chiếu1536px; xem convergence.md/verdict-pass.md.

Implementation result T052:1734px; verdict-final.md chấm F1/F2 resolved và ship trong scope hai finding; focused11/11 + extras12/12 đạt. Con số2148px trong mô tả T052 được giữ làm bằng chứng lúc tạo task, không phải trạng thái cuối.
