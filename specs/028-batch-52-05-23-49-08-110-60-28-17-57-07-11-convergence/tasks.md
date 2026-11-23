# Danh Sách Công Việc (`028-batch-52-05-23-49-08-110-60-28-17-57-07-11-convergence`)

- [x] **T001**: Kiểm tra cấu hình, node, ảnh và sinh ảnh lưới tọa độ cho 12 (+1) mẫu `52, 05, 23, 49, 08, 110, 60, 28, 17, 57, 07, 11` (+ `10`).
- [x] **T002**: Cập nhật thumbnail `CL-052` trong `fullTemplateCatalog.json` (frontend & backend) và sửa `inferMapAddress` giữ nguyên tọa độ GPS trong `archivedTemplateRepairs.ts`.
- [x] **T003**: Khử watermark và phục hồi chi tiết cục bộ (`outsideDiffPixels === 0`) cho 14 ảnh (`C52` 5 ảnh gồm `95bc457d` & `bbb8f5e6`, `C05`, `C49`, `C110`, `C28`, `C07` 2 ảnh, `C11` 2 ảnh, `C10`) và kiểm tra trực quan qua `read_file`.
- [x] **T004**: Xuất `reviewed-batch28-assets.json`, cập nhật `templateImagePolicy.json`, chạy `build-clean-image-manifest.py` và `import-cinelove-source.py`.
- [x] **T005**: Chạy `npx oxlint`, `npx tsc -b`, `npx vite build`.
- [x] **T006**: Chạy kiểm thử trình duyệt thật `verify-batch28.cjs` ở `390×844` và `1280×800` cho 13 mẫu CineLove và 12 mẫu Chung Đôi (`40 checks` passed), đối chiếu ảnh chụp màn hình qua `read_file`, và dọn sạch tiến trình QA (`Remaining QA processes: 0`).
