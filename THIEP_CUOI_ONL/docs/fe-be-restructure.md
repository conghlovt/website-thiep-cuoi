# Cấu trúc FE / BE và hướng dẫn review

Đợt tái cấu trúc 2026-12-05 chỉ đổi vị trí ứng dụng và các cạnh vận hành; giữ feature/domain, UI, dữ liệu mẫu và API hiện có.

| Đường dẫn trước | Đường dẫn hiện tại |
|---|---|
| THIEP_CUOI_ONL/frontend | THIEP_CUOI_ONL/fe/web |
| THIEP_CUOI_ONL/frontend-admin | THIEP_CUOI_ONL/fe/admin |
| THIEP_CUOI_ONL/backend | THIEP_CUOI_ONL/be |

Các đường dẫn bên trong source không đổi tương đối. Mỗi FE vẫn sở hữu lockfile, dependencies và output riêng. API giữ domain/controller/service/repository/DTO và migrations. Không tạo junction hoặc bản sao ứng dụng ở vị trí cũ.

Mở lovea.code-workspace để tìm source theo ứng dụng. Search/watcher bỏ qua dependencies và build outputs, search bỏ qua legacy assets lớn. Dữ liệu runtime vẫn nằm trong ứng dụng sở hữu chúng; không xóa để làm nhẹ repository.

## Thứ tự review

1. Mapping thư mục và inventory hash trong specs/110-fe-be-restructure (workspace root).
2. package.json và scripts/backend.ps1, các start-*.bat; cổng và exit status.
3. fe/web/vite.config.ts và tooling/legacyTemplatesPlugin.ts: chỉ tách concern, giữ HTML preparation và security guards.
4. Công cụ import/QA và scripts/verify-workspace.py. Script integrity dịch đường dẫn trong bằng chứng cleanup cũ; không sửa bằng chứng và không bỏ qua lỗi.
5. README/ngữ cảnh agent và kết quả kiểm tra.

Git có thể hiển thị xóa/thêm cho file chưa stage. Dùng rename detection khi review (`git diff --find-renames` cho phần thay đổi đã track; sau khi tự chọn stage, `git diff --cached --find-renames --stat`). Không dùng reset/clean hoặc stage toàn workspace vì còn thay đổi từ các tính năng trước. Lịch sử/bằng chứng QA giữ nguyên mốc thời gian, còn runner thực thi được cập nhật sang đường dẫn mới.

## Hiệu suất

Cấu trúc rõ hơn giảm phạm vi tìm kiếm/review. Cấu hình workspace bỏ qua theo dõi output tự sinh; cấu hình Vite còn 38 dòng, adapter legacy được đặt riêng. Đây không phải thay đổi thuật toán render, do đó không khẳng định tăng FPS. Giữ lazy loading, asset và lockfile hiện có; xem số đo build thật và giới hạn trong báo cáo nghiệm thu.

## Rollback có kiểm soát

Dừng đúng dev server của dự án. Di chuyển ngược fe/web → frontend, fe/admin → frontend-admin, be → backend trong cùng app root sau khi xác minh đường dẫn tuyệt đối và đích chưa tồn tại. Khôi phục từng chỉnh sửa tooling theo danh sách tooling-edits.json; bản trước các sửa cơ học được lưu cục bộ trong specs/110-fe-be-restructure/.tmp-before-tooling. Plugin tách mới và convenience commands cần đảo theo diff riêng. Không reset toàn working tree, không reimport legacy, không tạo lại DB/volume. Inventory-before.json ghi định danh và hash file để đối chiếu.

Báo cáo: [verification.vi.md](../../specs/110-fe-be-restructure/verification.vi.md), [đặc tả](../../specs/110-fe-be-restructure/spec.md).
