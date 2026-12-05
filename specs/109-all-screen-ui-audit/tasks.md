# Tasks — all-screen UI audit109

## Phase1 Setup/audit
- [x] T001 Inventory AppRouter/dashboard/aliases và context/Graphify trước source.
- [x] T002 Render baseline/probe trên5viewport, source/detector, issue register.
- [x] T003 Spec/plan/contracts/tasks và Spec Kit read-only consistency analysis trước sửa.

## Phase2 US3 Filters/truth
- [x] T004 [US3] Sửa GuidePage currentArticle theo filteredArticles và state nút chọn.
- [x] T005 [US3] Sửa SupportPage controlled query/reset và input mobile16px scoped.
- [x] T006 [US3] Validate LegalPage tab, public metadata Lovea/local-origin theo FR004–005.

## Phase3 US1 Route states
- [x] T007 [US1] Tạo PublicRouteState và AppRouter fallback không main rỗng.
- [x] T008 [US1] InvitationViewPage loading/error/missing slug không hiện thiệp khác; retry giữ dữ liệu thật.

## Phase4 US2 Preview
- [x] T009 [US2] ModalSurface native, nested scroll lock/focus/Escape/iframe cleanup.
- [x] T010 [US2] InvitationDemoModal cùng surface Info/Demo, focus/close/touch44/reduced-motion scoped.
- [x] T011 [US2] Feed toolbar/back/select ở mobile/tablet; panel dialog, iframe sibling/ref stable.
- [x] T012 [US2] Share/QR đúng mẫu, failure fallback, label/demo wishes và selected states.
- [x] T013 [US2] Preview CSS geometry/frame/rail/mobile/landscape và theme tokens tương thích.

## Phase5 Verification
- [x] T014 Route coverage sau sửa mọi screen/alias/state,5viewport +1920/landscape component đổi; screenshot thực.
- [x] T015 Scenario regression Chrome/Edge: filters/legal/fallback/modal/iframe/mobile/copy/long/error/reduced-motion.
- [x] T016 Build/lint/integrity/detector; sửa finding mới trong scope, giữ baseline integrity rõ ràng.
- [x] T017 DESIGN scoped/surface + issue before-after + convergence, report/gallery/link verification.
- [x] T018 Graphify code-only/export, giao bản cục bộ và giới hạn; không commit/push/publish.

Dependencies: T001–003 trước source; T004–008 độc lập với T009–013; T010 sau T009; T011 sau hook/media; T012 sau panel; T014–018 sau source ổn định. FR001–003:T001/T002/T014;FR004:T004–006;FR005:T006;FR006:T009–010;FR007:T011/T013;FR008:T012;FR009:T007–008;FR010:T014–015;FR011:T015;FR012:T003/T016–018. User đã cho phép chỉnh sửa; không xin lại quyền sau bước analyze.

## Findings bổ sung trong vòng kiểm tra
- [x] T019 [US1] Đồng nhất mã CL/slug/source snapshot và UUID metadata công khai bằng services/templateIdentity.ts; bảo vệ loadedSlug, giữ mẫu published khi đổi draft; identity regression fixtures theo FR009/011.
- [x] T020 [US3] Sửa copy sai/di sản188mẫu, trial/ảnh vô hạn và thuật ngữ kỹ thuật ở trang quản lý; chỉ guide/plan display copy, không đổi giá/quota/catalog JSON hoặc tài liệu thiệp theo FR002/003/005.
