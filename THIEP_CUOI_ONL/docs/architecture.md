# Kiến trúc và hướng dẫn review

FE tổ chức theo tính năng, BE theo domain nghiệp vụ. Giữ các tầng hiện tại; không đổi tên hàng loạt khi trách nhiệm module chưa thay đổi.

| Cần review | Bắt đầu tại |
|---|---|
| Route/trang | `frontend/src/app/router/AppRouter.tsx`, `frontend/src/pages/` |
| Editor | `frontend/src/features/cinelove-editor/CineLoveEditorPage.tsx`, `cineLoveCanvasBridge.ts` |
| Preview/cuộn/DOM | `frontend/src/features/invitation/CineLoveFeedPreview.tsx`, `templateDomSync.ts` |
| Animation/font | `frontend/src/features/invitation/animations/`, `fonts/` |
| HTML dev/production | `frontend/vite.config.ts`, `src/features/invitation/legacyTemplatePreparation.ts` |
| Catalog/API client | `frontend/src/services/`, `scripts/build-full-catalog.mjs` |
| API nghiệp vụ | `backend/src/main/java/vn/thiepcuoi/<domain>/` |
| Bảo mật/cấu hình | `backend/src/main/java/vn/thiepcuoi/common/` |
| Database schema | `backend/src/main/resources/db/migration/` |
| Regression | `tests/layout-qa/` |

Luồng chính: route FE → page/feature → service → controller BE → service nghiệp vụ → repository → PostgreSQL. Renderer đọc trực tiếp HTML/font/ảnh ở `frontend/public/legacy`; các đường dẫn còn được tham chiếu trong catalog, CSS và HTML.

`components` chứa phần dùng chung; editor và renderer ở feature tương ứng. Backend giữ logic nghiệp vụ trong service, request/response trong DTO, persistence trong entity/repository theo domain.

Nguồn ZIP ở `../../reference-assets/archives`; spec hiện hành ở `../../specs`; lịch sử điều tra ở `../../tools/investigation`. `frontend/dist`, `backend/target`, `tests/artifacts` là đầu ra tự sinh. `data_pg5433`, `backend/uploads`, Docker volume `pgdata` là các vị trí dữ liệu riêng theo cấu hình thực tế.

Review bằng build FE, Maven test, kiểm tra workspace và regression trình duyệt. Từ workspace root chạy `python scripts/verify-workspace.py`; xem README FE/BE và QA để biết các lệnh còn lại. `specs/` trong app lưu đặc tả lịch sử, không hợp nhất ghi đè với `../../specs/`.

## Code optimization (2026-11-16)

Catalog navigation uses a compact generated image URL map. Preview information and the live template renderer load on demand; the full image registry stays with template runtime compatibility. Backend default-template lookup is bounded and deterministic. See [optimization evidence](../../specs/007-code-optimization/report.md) and [validation commands](../../specs/007-code-optimization/quickstart.md).
