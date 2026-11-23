# Danh sách Công việc (`026-batch-38-1657-163-36-convergence`)

- [x] T001 Tạo tài liệu `spec.md`, `plan.md`, `tasks.md` tại `specs/026-batch-38-1657-163-36-convergence/`.
- [x] T002 Khôi phục cục bộ 21 ảnh (`C38`, `C165`, `C157`, `C36`, gồm cutout bìa `80bf2bf8-v2.png` cho `C38`) đạt `outsideDiffPixels === 0`, kiểm tra ảnh đối chiếu bằng `read_file` và tạo `reviewed-batch-assets.json`.
- [x] T003 Đăng ký vào `templateImagePolicy.json`, chạy `scripts/build-clean-image-manifest.py` và `scripts/import-cinelove-source.py`.
- [x] T004 Sửa `archivedTemplateRepairs.ts` và `templateDomSync.ts` (`scrubBrand`/`stripCineLoveTextNodes` `cin+elove`, `inferMapAddress`, popup RSVP dialog cho `PluginForm` `displayMode: "button"` với `z-index: 2147483647`).
- [x] T005 Chạy `oxlint`, `tsc -b`, `vite build` và các script kiểm tra tĩnh ảnh sạch & cấu hình nguồn.
- [x] T006 Viết và chạy `verify-batch.cjs` trên bản build production ở `390×844` và `1280×800`, kiểm tra ảnh chụp thực tế và tắt sạch tiến trình kiểm thử.
