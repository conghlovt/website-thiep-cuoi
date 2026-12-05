from pathlib import Path
import sys

root=Path(__file__).parent
spec='''# Feature Specification: Rà soát và sửa giao diện toàn frontend Lovea

**Created**: 2026-12-04
**Status**: Audited; implementation authorized by user
**Branch**: Giữ nhánh hiện tại; không commit/push/publish.
**Input**: Dùng Impeccable bắt lỗi giao diện, dùng Spec Kit ghi lại lỗi và chỉnh sửa trên toàn bộ các màn hình.

## User Scenarios & Testing

### US1 — Duyệt toàn website trên các màn hình (P1)
Người dùng mở Home, catalog/bộ sưu tập, About, giá, hỗ trợ, tài khoản, hướng dẫn, pháp lý, quản lý thiệp và dashboard. Bố cục, menu, nhãn, form và trạng thái lỗi phải đọc/dùng được từ320 đến1920px.
Acceptance: kiểm kê mọi route đang hoạt động của frontend và các alias dùng chung màn hình; đo rect/overflow và xem ảnh mobile/desktop. Route không tồn tại và link thiệp không hợp lệ phải có thông báo/hành động phục hồi, không để main rỗng hoặc hiện nhầm thiệp.
Independent test: route matrix, dữ liệu tên dài, empty/error/loading và link không hợp lệ trong browser cô lập.

### US2 — Điều khiển xem trước bằng chạm/bàn phím (P1)
Người xem mở thông tin mẫu, xem demo, QR/lời chúc và quay lại. Modal có focus/Escape/return focus, không cuộn trang nền; mobile/tablet có đóng/quay lại và chọn mẫu, QR/lời chúc thực sự hiện được.
Acceptance: giữ canvas/engine/ảnh và hiệu ứng gốc; mobile panel là dialog, điều khiển chính44px; clipboard lỗi không báo thành công và vẫn có link để lấy. Share của popup trỏ đúng mẫu thay vì trang catalog.
Independent test: Info→Demo→Info→close; Escape từ iframe; chạm QR/lời chúc; copy success/failure; viewport ngắn.

### US3 — Bộ lọc và thông tin nhất quán (P2)
Chuyên mục hướng dẫn phải khớp bài đang đọc; chọn nhanh/reset tìm kiếm hỗ trợ phản ánh ở input; tab pháp lý không hợp lệ có mặc định hữu ích. Browser title của public dùng Lovea.
Acceptance: giữ nội dung thật và brand; không tự sửa tên/ngày/ảnh/animation tài liệu thiệp. Không tạo nội dung/quyền lợi/số liệu mới.
Independent test: chọn mọi chuyên mục, đổi query/tab và quay lại, tên truy cập/state/live feedback.

## Functional Requirements

- FR001: inventory bao phủ mọi màn hình frontend đang có; không mặc định admin là cùng sản phẩm. Nhánh frontend-admin riêng không nằm trong scope PRODUCT.md.
- FR002: audit5nhóm Impeccable (a11y, hiệu năng, theming, responsive, integrity), chỉ sửa finding đã xác minh; ghi severity/root cause/source/before-after.
- FR003: giữ UI hiện hành ở nơi không có lỗi; không thay thiết kế/cỡ/ảnh/engine marquee và nội dung/animation của mẫu.
- FR004: sửa guide selection và support query/input, label/type mobile>=16px cho form đã rà; URL tab pháp lý không hợp lệ không làm rỗng nội dung.
- FR005: chuẩn tên Lovea trong metadata public, không bịa hostname production; giữ override metadata rõ ràng.
- FR006: modal thông tin/demo có tên, focus trap/return/Escape và scroll lock; iframe cùng nguồn cũng có Escape; không rơi focus ra trang nền.
- FR007: preview mobile/tablet có back/close và chọn mẫu; QR/lời chúc mở panel thực; giữ iframe khi mở panel/resize và nội dung gốc sẵn sàng.
- FR008: share/QR dùng đúng route của mẫu; copy failure có thông báo trung thực và link có thể chọn; form lời chúc demo có tên và ghi rõ minh họa.
- FR009: route không có màn hình có fallback hữu ích. Thiệp công khai không tồn tại/lỗi tải không được fallback sang đám cưới khác; loading/error có nhãn và hành động thử lại.
- FR010: kiểm thử responsive320/390/768/1024/1440 và thêm1920/landscape cho component thay đổi; pointer/keyboard/touch tổng hợp, reduced-motion, long/empty/error.
- FR011: mọi API ghi trong QA bị chặn/fixture; không thay tài khoản thật, dữ liệu backend, OAuth hoặc publish thật. Giữ thay đổi người dùng và các sửa editor108.
- FR012: spec/plan/tasks/issue register, build/lint/integrity/detector, ảnh sau tải, report/links/limits và Graphify code-only/export; báo cục bộ rõ ràng.

## Success Criteria

- SC001: mọi route đang hoạt động có entry coverage; alias cùng màn hình được ghi, không nhận kiểm tra mẫu đại diện là đã xem từng157tài liệu.
- SC002: không có overflow mới hoặc thao tác chính bị khuất ở các viewport đã đo; component thay đổi dùng được ở mobile/tablet/desktop và màn hình ngang thấp.
- SC003: các finding tương tác nêu trong issue register có regression check qua; modal/panel không remount tài liệu thiệp do chỉ đổi UI.
- SC004: không có false-success copy, wrong-template fallback hoặc main rỗng cho URL không hợp lệ; nội dung/chuyển động gốc không bị thay.
- SC005: hoàn thành work trong scope và báo đúng giới hạn/known baseline failures; không tuyên bố WCAG/thiết bị thật hoặc mọi trình duyệt khi chưa kiểm tra.

## Edge Cases / Assumptions

“Toàn bộ màn hình” được áp dụng cho website Lovea trong frontend: public, auth, dashboard, editor, preview và lỗi; admin là app riêng theo PRODUCT.md. Với tài liệu thiệp, kiểm tra wrapper/common interactions và mẫu đại diện, không sửa nội dung157mẫu. Catalog/Home/ảnh cinematic giữ nguyên. URL sai, private API lỗi, clipboard denied, bàn phím trong iframe, dialog lồng nhau, resize khi panel mở, tên/email dài và giảm chuyển động đều có kiểm tra phù hợp.
'''
if len(sys.argv)==1:
    (root/'spec.md').write_text(spec,encoding='utf-8')
else:
    files={
'plan.md':'''# Implementation Plan — all-screen UI audit109

## Technical Context
React19/TypeScript7/Vite8/Lucide hiện có; không dependency/be/API mới. Source frontend; desktop/mobile QA qua Chromium CDP cô lập. Template rendering giữ nguyên.

## Constitution Check
Feature boundaries: modal primitive nằm common, hook media chung, phần feed trong feature invitation; không nhập editor vào public để tái sử dụng modal. Accessibility/focus/error là trọng tâm Operate. Không đổi nhận diện public, dữ liệu thật hoặc ảnh. Integrity baseline5lỗi có sẵn được báo, không sửa archive/catalog ngoài phạm vi.

## Research / decision
Không sửa bằng reset CSS toàn app khi matrix không tràn ngang. Sửa đúng source và target scoped. Native dialog quản lý focus, hook dùng shared scroll-lock counter để không kẹt body khi unmount dialog lồng nhau. Info/Demo cùng ModalSurface để giữ focus gốc qua các bước. Feed page độc lập không nhận role dialog sai; mobile auxiliary panel dùng dialog riêng, iframe là sibling ổn định. useSyncExternalStore matchMedia chỉ đổi shell.

## Structure / scope
Common: ModalSurface.tsx/CSS, useMediaQuery.ts. AppRouter fallback route + PublicRouteState component. GuidePage, LegalPage, SupportPage, usePageMetadata. InvitationDemoModal, CineLoveFeedPreview/cineLoveFeedLayout.css, TemplateFeedPreviewPage, InvitationViewPage chỉ loading/error guard; không đổi templateDomSync/bridge/assets/marquee/editor persistence.

## Phases
1.inventory/render/probes/detector, issue register;2.spec/plan/tasks/analysis;3.filters/metadata/errors;4.native modal/feed mobile/actions;5.matrix/regressions/build/links/docs/Graphify.

## Verification
Baseline24màn hình×5viewport; thêm route errors và các tab/alias vào coverage cuối. Sau sửa cùng matrix + scenario checks riêng: filter từng category, query reset, legal invalid, unknown route, missing public slug, native dialogs/scroll/focus/Escape từ iframe, mobile/tablet QR/wishes/close/select, clipboard rejected, long data và error fixtures. Chrome/Edge; không claim Safari/physical. Ảnh quan trọng sau font/image/iframe ready, fullpage public và contact sheet HTML. Ghi kết quả riêng cho source scan vs render vs fixture.
''',
'research.md':'''# Research109

Decision: giữ thiết kế hiện tại và sửa theo nguồn bằng chứng. Matrix cơ bản không có overflow, nhưng QR/lời chúc mobile bị ẩn và navigation chưa có fallback. Guide filter giữ activeArticle ngoài tập lọc; support input uncontrolled; legal cast query không validate. Public slug không tìm thấy luôn lấy template đầu. Những nguyên nhân này cần sửa state/semantics, không che bằng CSS.

Decision: native modal + scroll lock dùng counter, giữ chung surface qua Info/Demo. Không dùng thư viện mới hoặc animation điều khiển transform của thiệp. Clipboard dùng canonical route của mẫu và trạng thái lỗi thật. Alias cùng component không cần thiết kế riêng.

Agents hiện bị lỗi giới hạn dịch vụ; root thực hiện audit/tích hợp/QA, parallel hóa tool read-only khi độc lập. Không thử đổi model hoặc mở agent khác để vượt giới hạn.
''',
'data-model.md':'''# Data model109

Không thay DB/domain hoặc nội dung thiệp. State UI: category/query/validatedLegalTab; preview activeTab/mobilePanelOpen; common dialog open/name/onDismiss; public invitation loadError/retry revision. Body scroll lock dùng counter và giá trị overflow gốc. Share URL là route mẫu hiện tại; không lấy pathname của trang phía sau modal.
''',
'contracts/ui.md':'''# UI contract109

ModalSurface: children/name/onDismiss/open/className; native dialog, trả focus, khóa cuộn có nesting, Escape trong iframe cùng nguồn, không đóng vì click nội dung. useMediaQuery: matchMedia subscription không polling/frame loop. PublicRouteState: heading/detail/actions; noIndex metadata, recovery links không điều hướng sang mẫu ngẫu nhiên. Feed panel/toolbar chỉ thay shell; refs/src/key và handler mở thiệp giữ nguyên. Clipboard có success/error, URL luôn chọn được khi copy denied.
''',
'quickstart.md':'''# Verify109

FE http://localhost:5183. `node specs/109-all-screen-ui-audit/browser-checks/audit.cjs` inventory baseline; scenario/regression harness tạo tiếp trong cùng thư mục. Chỉ dùng browser profile109 riêng, block writes và account fixture; không dùng user browser. Build/lint từ THIEP_CUOI_ONL/fe/web; integrity từ root. Các link localhost chưa là public deployment.
''',
'tasks.md':'''# Tasks — all-screen UI audit109

## Phase1 Setup/audit
- [x] T001 Inventory AppRouter/dashboard/aliases và context/Graphify trước source.
- [x] T002 Render baseline/probe trên5viewport, source/detector, issue register.
- [x] T003 Spec/plan/contracts/tasks và Spec Kit read-only consistency analysis trước sửa.

## Phase2 US3 Filters/truth
- [ ] T004 [US3] Sửa GuidePage currentArticle theo filteredArticles và state nút chọn.
- [ ] T005 [US3] Sửa SupportPage controlled query/reset và input mobile16px scoped.
- [ ] T006 [US3] Validate LegalPage tab, public metadata Lovea/local-origin theo FR004–005.

## Phase3 US1 Route states
- [ ] T007 [US1] Tạo PublicRouteState và AppRouter fallback không main rỗng.
- [ ] T008 [US1] InvitationViewPage loading/error/missing slug không hiện thiệp khác; retry giữ dữ liệu thật.

## Phase4 US2 Preview
- [ ] T009 [US2] ModalSurface native, nested scroll lock/focus/Escape/iframe cleanup.
- [ ] T010 [US2] InvitationDemoModal cùng surface Info/Demo, focus/close/touch44/reduced-motion scoped.
- [ ] T011 [US2] Feed toolbar/back/select ở mobile/tablet; panel dialog, iframe sibling/ref stable.
- [ ] T012 [US2] Share/QR đúng mẫu, failure fallback, label/demo wishes và selected states.
- [ ] T013 [US2] Preview CSS geometry/frame/rail/mobile/landscape và theme tokens tương thích.

## Phase5 Verification
- [ ] T014 Route coverage sau sửa mọi screen/alias/state,5viewport +1920/landscape component đổi; screenshot thực.
- [ ] T015 Scenario regression Chrome/Edge: filters/legal/fallback/modal/iframe/mobile/copy/long/error/reduced-motion.
- [ ] T016 Build/lint/integrity/detector; sửa finding mới trong scope, giữ baseline integrity rõ ràng.
- [ ] T017 DESIGN scoped/surface + issue before-after + convergence, report/gallery/link verification.
- [ ] T018 Graphify code-only/export, giao bản cục bộ và giới hạn; không commit/push/publish.

Dependencies: T001–003 trước source; T004–008 độc lập với T009–013; T010 sau T009; T011 sau hook/media; T012 sau panel; T014–018 sau source ổn định. FR001–003:T001/T002/T014;FR004:T004–006;FR005:T006;FR006:T009–010;FR007:T011/T013;FR008:T012;FR009:T007–008;FR010:T014–015;FR011:T015;FR012:T003/T016–018. User đã cho phép chỉnh sửa; không xin lại quyền sau bước analyze.
'''}
    for name,body in files.items():
        p=root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(body,encoding='utf-8')
