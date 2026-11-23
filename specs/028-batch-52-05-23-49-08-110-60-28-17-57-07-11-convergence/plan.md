# Kế Hoạch Triển Khai (`028-batch-52-05-23-49-08-110-60-28-17-57-07-11-convergence`)

1. Khởi tạo tài liệu Spec Kit (`spec.md`, `plan.md`, `tasks.md`).
2. Cập nhật `fullTemplateCatalog.json` cho `cl-thiep-cuoi-52` (đồng bộ frontend/backend) và cập nhật `inferMapAddress` trong `archivedTemplateRepairs.ts` để giữ nguyên cặp tọa độ GPS.
3. Thực hiện khử watermark / phục hồi chi tiết cục bộ (`outsideDiffPixels === 0`) cho 14 ảnh thuộc `C52, C05, C23, C49, C110, C28, C07, C11, C10`, kiểm tra trực quan từng ảnh qua `read_file`.
4. Sinh `reviewed-batch28-assets.json`, cập nhật `templateImagePolicy.json`, và chạy `build-clean-image-manifest.py` + `import-cinelove-source.py`.
5. Chạy `oxlint`, `tsc -b`, `vite build` và kiểm thử trình duyệt thật `verify-batch28.cjs` tại `390×844` và `1280×800` cho cả 13 mẫu CineLove và 12 mẫu Chung Đôi, rồi dọn sạch tiến trình QA.
