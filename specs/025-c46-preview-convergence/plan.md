# Kế Hoạch Triển Khai C46 (`025-c46-preview-convergence`)

1. **Khôi phục cục bộ 3 ảnh C46 & Cập nhật chính sách ảnh**:
   - Ghép cục bộ `9d479095c31c3222fc1ed7f3-v2.webp`, `8285c8ea2200e5ce61446fbf-v2.webp`, `ea2cccb16715b86e8fd2702e-v2.webp` vào `THIEP_CUOI_ONL/frontend/public/legacy/cinelove/repaired/` đảm bảo `outsideDiffPixels === 0`.
   - Xuất ảnh đối chiếu `c46-v2-review.jpg` và metadata `reviewed-c46-assets.json`.
   - Đăng ký vào `THIEP_CUOI_ONL/frontend/src/features/invitation/templateImagePolicy.json`, chạy `scripts/build-clean-image-manifest.py` và `scripts/import-cinelove-source.py`.
2. **Nâng cấp suy luận địa chỉ & nút `"Chỉ đường"` trong runtime dùng chung**:
   - Sửa `THIEP_CUOI_ONL/frontend/src/features/invitation/archivedTemplateRepairs.ts` để `hasConcreteLocality` nhận diện thêm tên tỉnh/thành (bao gồm `TP.Thái Bình`), `extractCandidates` ưu tiên theo khoảng cách dọc kết hợp cột ngang (`left`), và gắn link Google Maps cho mọi nút `"Chỉ đường"` dù `hyperlink === ""` và mẫu không có `UnifiedMap`/`SimpleMap`.
3. **Kiểm tra & Nghiệm thu**:
   - Chạy `oxlint`, `vite build`, các script kiểm tra tĩnh (`verify-clean-images.mjs`, `verify-c42-clean-photo-repair.mjs`, `verify-source-configs.mjs`).
   - Viết và chạy `specs/025-c46-preview-convergence/verify-c46.cjs` kiểm tra trình duyệt thật (`390×844`, `1280×800`) cho cả standalone, preview nhúng, danh sách mẫu và modal chi tiết.
   - Chạy `THIEP_CUOI_ONL/frontend/run_production_suite.cjs` kiểm tra hồi quy, tắt sạch tiến trình kiểm thử.
