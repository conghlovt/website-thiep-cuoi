# Kế Hoạch Triển Khai (`026-batch-38-1657-163-36-convergence`)

1. Khôi phục cục bộ 20 ảnh (`C38`: 2, `C165`: 7, `C157`: 2, `C36`: 9) bằng nội suy điều hòa Laplace cho nền đồng nhất (tường, trời, phông đỏ, áo đen/váy trắng) kết hợp ghép chính xác từ bản `image-generator` đã duyệt và ảnh gốc cùng khung cho vùng khuôn mặt/chi tiết phức tạp (`outsideDiffPixels === 0`), xuất `batch-v2-review-1.jpg` & `batch-v2-review-2.jpg` và đối soát bằng `read_file`.
2. Ghi `reviewed-batch-assets.json`, cập nhật `templateImagePolicy.json`, chạy `scripts/build-clean-image-manifest.py` và `scripts/import-cinelove-source.py`.
3. Cập nhật `archivedTemplateRepairs.ts` (`scrubBrand`, `cin+elove`, `inferMapAddress`, `extractCandidates`).
4. Chạy `oxlint`, `vite build`, kiểm tra tĩnh (`verify-clean-images.mjs`, `verify-c42-clean-photo-repair.mjs`, `verify-source-configs.mjs`), kiểm thử trình duyệt thật `verify-batch.cjs` cho cả 5 mẫu CineLove (`C38`, `C165`, `C157`, `C163`, `C36`) và 2 thẻ Chung Đôi (`CD-38`, `CD-36`) tại `390×844` và `1280×800`, kiểm tra hồi quy, dọn sạch tiến trình.
