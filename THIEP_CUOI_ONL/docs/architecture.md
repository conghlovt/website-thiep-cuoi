# Kiến trúc và hướng dẫn review

FE tổ chức theo tính năng, BE theo domain nghiệp vụ. Giữ các tầng hiện tại; không đổi tên hàng loạt khi trách nhiệm module chưa thay đổi.

| Cần review | Bắt đầu tại |
|---|---|
| Route/trang | `fe/web/src/app/router/AppRouter.tsx`, `fe/web/src/pages/` |
| Editor | `fe/web/src/features/cinelove-editor/CineLoveEditorPage.tsx`, `cineLoveCanvasBridge.ts` |
| Preview/cuộn/DOM | `fe/web/src/features/invitation/CineLoveFeedPreview.tsx`, `templateDomSync.ts` |
| Animation/font | `fe/web/src/features/invitation/animations/`, `fonts/` |
| HTML dev/production | `fe/web/tooling/legacyTemplatesPlugin.ts`, `fe/web/src/features/invitation/legacyTemplatePreparation.ts`; cấu hình server ở `fe/web/vite.config.ts` |
| Catalog/API client | `fe/web/src/services/`, `scripts/build-full-catalog.mjs` |
| API nghiệp vụ | `be/src/main/java/vn/thiepcuoi/<domain>/` |
| Bảo mật/cấu hình | `be/src/main/java/vn/thiepcuoi/common/` |
| Database schema | `be/src/main/resources/db/migration/` |
| Regression | `tests/layout-qa/` |

Luồng chính: route FE → page/feature → service → controller BE → service nghiệp vụ → repository → PostgreSQL. Renderer đọc trực tiếp HTML/font/ảnh ở `fe/web/public/legacy`; các đường dẫn còn được tham chiếu trong catalog, CSS và HTML.

`components` chứa phần dùng chung; editor và renderer ở feature tương ứng. Backend giữ logic nghiệp vụ trong service, request/response trong DTO, persistence trong entity/repository theo domain.

Năm ZIP nguồn CineLove hiện hành ở `../../reference-assets/archives`, được kiểm tra theo `manifest.json`; spec hiện hành ở `../../specs`. Bản ghi cleanup cũ có tham chiếu `../../tools/investigation` và ZIP ChungDoi nhưng các tư liệu này không còn trong checkout. Chính sách `../../reference-assets/retention-policy.json` ghi rõ từng mục lịch sử, lý do và nguồn đối chiếu; không tạo lại bằng placeholder. `fe/web/dist`, `be/target`, `tests/artifacts` là đầu ra tự sinh. `data_pg5433`, `be/uploads`, Docker volume `pgdata` là các vị trí dữ liệu riêng theo cấu hình thực tế.

Review bằng build FE, Maven test, kiểm tra workspace và regression trình duyệt. Từ workspace root chạy `python -B scripts/verify-workspace.py`: tài sản hiện hành phải đạt, tư liệu lịch sử thiếu vẫn hiện rõ trong `warnings`. Thêm `--strict-history` khi kiểm toán yêu cầu đầy đủ tư liệu gốc; hiện chế độ đó báo đúng bốn mục thiếu. Tệp lịch sử nếu có vẫn phải đúng checksum. Xem README FE/BE và QA để biết các lệnh còn lại. `specs/` trong app lưu đặc tả lịch sử, không hợp nhất ghi đè với `../../specs/`.

Thư mục quản trị độc lập ở `fe/admin`. Xem [mapping, lệnh và quy trình review/rollback](fe-be-restructure.md). Công cụ đọc đường dẫn trong các manifest lịch sử qua `workspace-paths.json` và adapter Python/Node; không viết lại dữ liệu lịch sử.

## Code optimization (2026-11-16)

Catalog navigation uses a compact generated image URL map. Preview information and the live template renderer load on demand; the full image registry stays with template runtime compatibility. Backend default-template lookup is bounded and deterministic. See [optimization evidence](../../specs/007-code-optimization/report.md) and [validation commands](../../specs/007-code-optimization/quickstart.md).

## Cleanup and preparation cache (2026-12-05)

Obsolete homepage implementations/styles and unused FE adapters/dependencies were removed after entrypoint/tooling checks. Dynamic template assets remain intact. The Vite adapter caches prepared HTML with bounded text storage and fresh path/media validation; catalog lookup uses a static alias index. See [cleanup, retention and verification](codebase-cleanup.md).
