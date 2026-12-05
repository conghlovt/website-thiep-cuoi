# Workspace Website Thiệp Cưới

Ứng dụng chính: **[THIEP_CUOI_ONL](THIEP_CUOI_ONL/README.md)**. Mở [lovea.code-workspace](THIEP_CUOI_ONL/lovea.code-workspace) để review từng ứng dụng; mở toàn workspace khi làm Spec Kit hoặc xử lý nguồn mẫu.

```text
Website/
├── THIEP_CUOI_ONL/
│   ├── fe/
│   │   ├── web/         React + TypeScript — khách hàng, editor, renderer
│   │   └── admin/       React + TypeScript — quản trị độc lập
│   ├── be/              Java + Spring Boot — API, domain, migrations
│   ├── tests/           QA layout và regression
│   ├── scripts/         lệnh backend, catalog, nhập nguồn mẫu
│   ├── docs/            kiến trúc, hướng dẫn review
│   ├── package.json     lệnh chạy/build/check từ app root
│   └── docker-compose.yml
├── reference-assets/    ZIP nguồn và checksum
├── scripts/             công cụ kiểm tra toàn workspace
├── specs/               Spec Kit và bằng chứng kiểm tra
├── .agents/, .codex/    kỹ năng agent
├── .specify/            cấu hình Spec Kit
└── spec-kit/            checkout công cụ độc lập, Git riêng
```

Chạy hệ thống: `THIEP_CUOI_ONL\start-all.bat`. Từ thư mục ứng dụng có thể dùng `npm run dev:web`, `npm run dev:admin`, `npm run dev:be`. Cần Docker, Java 27, Maven và Node.js. Cài dependencies riêng bằng `npm --prefix fe/web ci` và `npm --prefix fe/admin ci`; không cần npm install ở app root.

Kiểm tra: `npm run build`, `npm run lint`, `npm run test:be` từ app root. Kiểm tra checksum toàn workspace: `python scripts/verify-workspace.py` từ workspace root; báo cáo migration ghi riêng những lỗi đã có từ trước.

Xem [kiến trúc](THIEP_CUOI_ONL/docs/architecture.md), [đường dẫn cũ → mới và cách review](THIEP_CUOI_ONL/docs/fe-be-restructure.md). Spec hiện hành ở `.specify/feature.json`; bằng chứng lịch sử giữ nguyên đường dẫn tại thời điểm chụp.

`data_pg5433`, `be/uploads`, ZIP nguồn và `fe/web/public/legacy` chứa dữ liệu/tài nguyên cần giữ. `node_modules`, `dist`, `target` là đầu ra tái tạo, được loại khỏi review. Docker Compose giữ vị trí và volume hiện có. Checkout `spec-kit` giữ nguyên vị trí.
