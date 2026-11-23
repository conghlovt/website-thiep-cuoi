# Danh Sách Công Việc (`027-batch-48-61-53-40-01-19-16-56-convergence`)

- [x] **T001**: Kiểm tra cấu hình, node, ảnh và sinh ảnh lưới tọa độ cho 8 mẫu `48, 61, 53, 40, 01, 19, 16, 56`.
- [x] **T002**: Khử watermark và phục hồi chi tiết cục bộ (`outsideDiffPixels === 0`) cho 11 ảnh bị sót watermark / vết lem (`C48`, `C53`, `C40`, `C01`, `C19`) và kiểm tra trực quan từng ảnh qua `read_file`.
- [x] **T003**: Cập nhật `scripts/import-cinelove-source.py` (ghi đè SVG crop cũ), `scripts/build-clean-image-manifest.py` (hỗ trợ `_external/` & `restored/`), `templateImagePolicy.json`, `fullTemplateCatalog.json` (thumbnail `C53`) và chạy lại pipeline manifest + import.
- [x] **T004**: Cập nhật `sourceOpening.ts` (giới hạn thời gian đóng `openingEffect`) và `archivedTemplateRepairs.ts` (`scrubBrand` cho `"designed by cinelove.me"` và hỗ trợ `PluginPhotoGallery`).
- [x] **T005**: Chạy `npx oxlint`, `npx tsc -b`, `npx vite build`, và đồng bộ `fullTemplateCatalog.json` giữa frontend & backend.
- [x] **T006**: Chạy kiểm thử trình duyệt thật `verify-batch27.cjs` ở `390×844` và `1280×800` cho cả 8 mẫu CineLove và 8 mẫu Chung Đôi (`25 checks passed`), đối chiếu ảnh chụp màn hình qua `read_file`, và dọn sạch tiến trình QA (`Remaining QA processes: 0`).
