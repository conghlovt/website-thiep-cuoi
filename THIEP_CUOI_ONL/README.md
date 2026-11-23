# Website Thiệp Cưới Online

Frontend React ở [frontend/](frontend/README.md), API Spring Boot ở [backend/](backend/README.md), PostgreSQL và bộ mẫu CineLove/Chung Đôi.

| Đường dẫn | Trách nhiệm |
|---|---|
| `frontend/` | Giao diện, editor, renderer và tài nguyên public |
| `backend/` | API, nghiệp vụ, persistence, migrations |
| `tests/layout-qa/` | Kiểm tra layout và regression |
| `scripts/` | Sinh catalog, giải nén nguồn mẫu |
| `docs/` | Kiến trúc, báo cáo, lịch sử |
| `specs/` | Đặc tả lịch sử trong app; đặc tả hiện hành ở `../specs/` |
| `data_pg5433/` | Dữ liệu PostgreSQL cục bộ được bảo toàn |

Chạy `start-all.bat` từ bất kỳ thư mục làm việc nào. Script bật PostgreSQL qua Docker rồi chạy FE/BE trong hai terminal. Có thể chạy riêng `start-frontend.bat`, `start-backend.bat`. Launcher BE hiện dùng đường dẫn Java/Maven của máy phát triển; cần kiểm tra lại nếu chuyển máy.

FE: http://localhost:5173 · API: http://localhost:8080 · PostgreSQL: localhost:5433. Compose dùng named volume `pgdata`; thư mục `data_pg5433` là dữ liệu cục bộ riêng.

ZIP nguồn chuyển tới `../reference-assets/archives/`; script giải nén đã cập nhật. `frontend/public/legacy/` là tài nguyên chạy thực tế đã có các bản sửa. Chỉ giải nén lại khi chủ động nhập nguồn vì có thể ghi đè bản sửa.

Xem [kiến trúc](docs/architecture.md), [hướng dẫn QA](tests/layout-qa/README.md), [Spec Kit](../AGENTS.md).
