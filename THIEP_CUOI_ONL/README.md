# Lovea — FE / BE

| Đường dẫn | Trách nhiệm |
|---|---|
| [fe/web](fe/web/README.md) | Trang khách hàng, danh mục, editor, renderer, tài nguyên public |
| fe/admin | Ứng dụng quản trị độc lập |
| [be](be/README.md) | API, nghiệp vụ, persistence, migrations, uploads |
| tests/layout-qa | Kiểm tra trình duyệt và regression dùng chung |
| scripts | Lệnh backend, catalog và nhập nguồn mẫu |
| docs | Kiến trúc và hướng dẫn review |
| specs | Đặc tả lịch sử trong app; spec hiện hành ở ../specs |
| data_pg5433 | Dữ liệu PostgreSQL cục bộ được bảo toàn |

Chạy các lệnh sau từ thư mục này. Không cần cài npm dependencies ở root; mỗi FE giữ package-lock và node_modules riêng.

```powershell
npm --prefix fe/web ci
npm --prefix fe/admin ci
npm run dev:web
npm run dev:admin
npm run dev:be
```

Chạy từng dịch vụ trong terminal riêng. `dev:be`, `test:be`, `build:be` dùng PowerShell trên Windows và launcher Java/Maven hiện có; trên hệ điều hành khác dùng `mvn -f be/pom.xml test` hoặc `mvn -f be/pom.xml spring-boot:run` với biến OAuth được cấu hình trong môi trường.

```powershell
npm run build        # hai FE
npm run lint         # hai FE
npm run test:be
npm run build:be
npm run db:up
npm run db:status
```

Launcher cũ vẫn hoạt động: start-all.bat, start-frontend.bat, start-backend.bat; quản trị chạy riêng bằng start-admin.bat. start-all bật PostgreSQL rồi mở terminal FE/BE.

| Dịch vụ | Địa chỉ local |
|---|---|
| FE web | http://localhost:5183 |
| FE admin | http://localhost:5184 |
| API / Swagger | http://localhost:8093/swagger-ui.html |
| PostgreSQL | 127.0.0.1:15433, database wedding_invitation |

Dev và preview dùng cùng cổng; chỉ chạy một chế độ mỗi ứng dụng. Proxy web `/api/v1`, `/uploads`, `/oauth2`, `/login/oauth2` giữ nguyên. OAuth loader của BE tiếp tục tìm credential JSON bị ignore tại workspace root; không đưa secret vào FE/public.

Compose giữ tại đây, chỉ chạy PostgreSQL 16; named volume pgdata và project identity giữ nguyên. Không dùng `down -v` khi chuyển cấu trúc. Biến môi trường SERVER_PORT, DB_URL, CORS_ALLOWED_ORIGINS vẫn ưu tiên hơn giá trị mặc định.

ZIP nguồn ở ../reference-assets/archives. fe/web/public/legacy là tài nguyên runtime đã có bản sửa; không giải nén lại trong migration. Catalog FE/BE hiện đã đối chiếu giống nhau với 157 mẫu; không tự đồng bộ ghi đè các sửa tài nguyên đã có.

Mở [lovea.code-workspace](lovea.code-workspace) để review source theo ứng dụng. Xem [kiến trúc](docs/architecture.md), [mapping/rollback](docs/fe-be-restructure.md), [QA](tests/layout-qa/README.md), [Spec Kit](../AGENTS.md).

Dọn code và tối ưu 05/12/2026: xem [những phần đã bỏ, phần được giữ và kết quả đo](docs/codebase-cleanup.md). Các công cụ audit là read-only; chỉ xóa theo manifest đã đối chiếu, không xóa tài nguyên thiệp vì thiếu import tĩnh.

Gói dịch vụ 08/12/2026: [Free / Basic / VIP](docs/PRICING_SYSTEM.md), [thanh toán](docs/PAYMENT_FLOW.md), [quyền sử dụng](docs/PLAN_ENTITLEMENTS.md), [migration và rollback](docs/DATABASE_MIGRATION.md), [kết quả kiểm thử và giới hạn triển khai](docs/TESTING_REPORT.md). Giá và quyền lợi lấy từ backend; Premium chỉ giữ trong lịch sử giao dịch.
