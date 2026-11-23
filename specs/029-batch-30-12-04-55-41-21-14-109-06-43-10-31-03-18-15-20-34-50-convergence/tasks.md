# Danh Sách Công Việc (`029-batch-30-12-04-55-41-21-14-109-06-43-10-31-03-18-15-20-34-50-convergence`)

- [x] **T001**: Kiểm tra cấu hình, thành phần (envelope, map, timeline, date, openingEffect), thẻ Chung Đôi và toàn bộ ảnh nguồn/SVG của 18 mẫu `30, 12, 04, 55, 41, 21, 14, 109, 06, 43, 10, 31, 03, 18, 15, 20, 34, 50`.
- [x] **T002**: Cập nhật `scrubBrand` trong `archivedTemplateRepairs.ts` xử lý cả `cinlove` thiếu chữ `e` và cụm `Cinelove Palace`.
- [x] **T003**: Sửa cục bộ và kiểm tra trực quan qua `read_file` toàn bộ 21 ảnh vệt watermark/LaMa (`CL-031`, `CL-006`, `CL-034`, `CL-015`, `CL-043`, `CL-004`, `CL-003`, `CL-018`, `CL-010`, `CL-050`).
- [x] **T004**: Xuất `reviewed-batch29-assets.json`, cập nhật `templateImagePolicy.json`, chạy `build-clean-image-manifest.py` và `import-cinelove-source.py`.
- [x] **T005**: Chạy `npx oxlint`, `npx tsc -b`, `npx vite build` xác nhận 0 lỗi.
- [x] **T006**: Viết và chạy kiểm thử trình duyệt thật `verify-batch29.cjs` ở `390×844` và `1280×800` cho 18 mẫu CineLove và 17 thẻ Chung Đôi, đối chiếu ảnh chụp màn hình qua `read_file`, dọn thư mục `scratch/` và xác nhận `Remaining QA processes: 0`.
