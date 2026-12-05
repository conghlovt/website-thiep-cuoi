# Implementation Plan — all-screen UI audit109

## Technical Context
React19/TypeScript7/Vite8/Lucide hiện có; không dependency/backend/API mới. Source frontend; desktop/mobile QA qua Chromium CDP cô lập. Template rendering giữ nguyên.

## Constitution Check
Feature boundaries: modal primitive nằm common, hook media chung, phần feed trong feature invitation; không nhập editor vào public để tái sử dụng modal. Accessibility/focus/error là trọng tâm Operate. Không đổi nhận diện public, dữ liệu thật hoặc ảnh. Integrity baseline5lỗi có sẵn được báo, không sửa archive/catalog ngoài phạm vi.

## Research / decision
Không sửa bằng reset CSS toàn app khi matrix không tràn ngang. Sửa đúng source và target scoped. Native dialog quản lý focus, hook dùng shared scroll-lock counter để không kẹt body khi unmount dialog lồng nhau. Info/Demo cùng ModalSurface để giữ focus gốc qua các bước. Feed page độc lập không nhận role dialog sai; mobile auxiliary panel dùng dialog riêng, iframe là sibling ổn định. useSyncExternalStore matchMedia chỉ đổi shell.

## Structure / scope
Common: ModalSurface.tsx/CSS, useMediaQuery.ts. AppRouter fallback route + PublicRouteState component. GuidePage, LegalPage, SupportPage, usePageMetadata. InvitationDemoModal, CineLoveFeedPreview/cineLoveFeedLayout.css, TemplateFeedPreviewPage, InvitationViewPage chỉ loading/error guard; không đổi templateDomSync/bridge/assets/marquee/editor persistence.

Vòng kiểm tra mở rộng: services/templateIdentity.ts dùng chung lookup CL/slug/reference, exact public UUID+source mapping qua API list hiện có. cineLoveAutosave chỉ gọi resolver cho alias trước nhánh cũ, không đổi queue/persistence;35tests108 chạy lại. InvitationViewPage đọc source/templateCode của published snapshot, demoUrl frozen và loadedSlug để không lóe dữ liệu route cũ. catalogData.ts chỉ sửa copy guide/plan; không đổi catalog JSON, template arrays, giá/quota. MyPages bỏ copy kỹ thuật. Thêm T019/T020 theo finding UI10/UI11; không tạo feature/branch mới.

## Phases
1.inventory/render/probes/detector, issue register;2.spec/plan/tasks/analysis;3.filters/metadata/errors;4.native modal/feed mobile/actions;5.matrix/regressions/build/links/docs/Graphify.

## Verification
Baseline24màn hình×5viewport; thêm route errors và các tab/alias vào coverage cuối. Sau sửa cùng matrix + scenario checks riêng: filter từng category, query reset, legal invalid, unknown route, missing public slug, native dialogs/scroll/focus/Escape từ iframe, mobile/tablet QR/wishes/close/select, clipboard rejected, long data và error fixtures. Chrome/Edge; không claim Safari/physical. Ảnh quan trọng sau font/image/iframe ready, fullpage public và contact sheet HTML. Ghi kết quả riêng cho source scan vs render vs fixture.
