# Danh sách Công việc (`025-c46-preview-convergence`)

- [x] T001 Tạo tài liệu `spec.md`, `plan.md`, `tasks.md` tại `specs/025-c46-preview-convergence/`.
- [x] T002 Khôi phục cục bộ 3 ảnh C46 (`be6435a9`, `e13442cb`, `6c3873c4`) đạt `outsideRegionExact: true` (`outsideDiffPixels === 0`) và tạo `reviewed-c46-assets.json`, `c46-v2-review.jpg`.
- [x] T003 Cập nhật `templateImagePolicy.json`, chạy `scripts/build-clean-image-manifest.py` và `scripts/import-cinelove-source.py`.
- [x] T004 Sửa `archivedTemplateRepairs.ts` để các nút `"Chỉ đường"` (`9AU_53rdki`, `lbU2J61wmo`, `rSyPUHsOKW`) suy luận địa chỉ theo cột và gắn liên kết Google Maps chuẩn.
- [x] T005 Chạy `oxlint`, `vite build`, kiểm tra tĩnh ảnh sạch & cấu hình nguồn.
- [x] T006 Viết và chạy `verify-c46.cjs` trên bản build production ở `390px` và `1280px`, kiểm tra ảnh chụp bằng mắt thường, chạy kiểm tra hồi quy (`C02`, `C47`, `C39`) và dọn tiến trình kiểm thử.
