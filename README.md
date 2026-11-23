# Workspace Website Thiệp Cưới

Ứng dụng chính: **[THIEP_CUOI_ONL](THIEP_CUOI_ONL/README.md)**. Mở thư mục này để phát triển FE/BE, mở toàn workspace khi làm Spec Kit hoặc xử lý nguồn mẫu.

```text
Website/
├── THIEP_CUOI_ONL/
│   ├── frontend/         React + TypeScript + Vite
│   ├── backend/          Java + Spring Boot + Maven
│   ├── tests/            QA layout, animation, typography
│   ├── scripts/          catalog và nhập nguồn mẫu
│   ├── docs/             kiến trúc, báo cáo, lịch sử
│   └── docker-compose.yml
├── reference-assets/     ZIP nguồn và checksum
├── scripts/              kiểm tra toàn workspace
├── tools/investigation/  script và ảnh điều tra lịch sử
├── specs/                Spec Kit và bằng chứng kiểm tra
├── .agents/, .codex/     kỹ năng agent
├── .specify/             cấu hình Spec Kit
├── spec-kit/             checkout công cụ độc lập, Git riêng
└── agency-agents-app/    dự án công cụ độc lập, Git riêng
```

Chạy hệ thống: `THIEP_CUOI_ONL\start-all.bat`. Cần Docker, Java 25, Maven và Node.js. Cài FE bằng `npm ci` trong `frontend` nếu chưa có dependencies.

Kiểm tra cấu trúc/checksum: `python scripts/verify-workspace.py`.

Xem [kiến trúc và đường dẫn review](THIEP_CUOI_ONL/docs/architecture.md), [kết quả dọn dẹp](specs/004-repository-cleanup/cleanup-report.md), [sửa footer và phục hồi ảnh mẫu](specs/005-template-footer-clean-images/report.md). Feature Spec Kit hiện hành được chỉ định trong `.specify/feature.json`; các đặc tả trước vẫn ở `specs/`.

`data_pg5433`, `backend/uploads`, ZIP nguồn và `frontend/public/legacy` chứa dữ liệu hoặc tài nguyên cần giữ. `node_modules`, `dist`, `target` là đầu ra tái tạo và được loại khỏi review. Hai checkout công cụ độc lập giữ nguyên vị trí để bảo toàn cấu hình cài đặt.
