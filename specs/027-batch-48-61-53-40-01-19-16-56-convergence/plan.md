# Kế Hoạch Triển Khai (`027-batch-48-61-53-40-01-19-16-56-convergence`)

## 1. Kiến trúc sửa đổi

1. **Pipeline ảnh sạch & manifest (`scripts/build-clean-image-manifest.py` & `scripts/import-cinelove-source.py`)**:
   - Trong `scripts/import-cinelove-source.py`: Sửa `crop_view()` để luôn tính nội dung SVG mới và ghi đè file `/legacy/cinelove/config/crops/<hash>.svg` khi nội dung khác biệt.
   - Trong `scripts/build-clean-image-manifest.py`:
     - Hỗ trợ đăng ký các bản sửa ảnh (`reviewed-batch27-assets.json`) cho cả các đường dẫn `_external/` (`uploads/...`, `templates/assets/...`) và `restored/...`.
     - Ánh xạ trực tiếp `uploads/0f767b27-a71b-47a7-9e12-f4992f0c79f7/b6837a6a-a808-4cf3-8aea-e02fe8c80e22` sang ảnh đã làm sạch `/legacy/cinelove/inpainted/75645bb6c05b7715e6b09847.webp`.
2. **Khử watermark & phục hồi ảnh cục bộ (`outsideDiffPixels === 0`)**:
   - Xử lý cục bộ bằng nội suy Laplace / patch tự nhiên cho các vùng nền/vải đồng nhất (`C48 1065f210`, `C48 825353a2`, `C53 a14e727c`, `C40 10ef43a8`, `C40 aaa177a8`, `C01 c7ea51f2`, `C19 ab155e05`, `C19 549ff964`, `C19 61e407fa`).
   - Sử dụng `image-generator` subagent kết hợp ghép mask cục bộ (`outsideDiffPixels === 0`) cho 2 ảnh gallery của `C53` (`5e9c5c52` và `78d1aa2b`) nơi chữ `cinelove.me` đè qua tóc, cằm/găng tay và bó hoa.
3. **Runtime dùng chung (`sourceOpening.ts` & `archivedTemplateRepairs.ts`)**:
   - Trong `sourceOpening.ts`: Giới hạn thời gian `fadeDuration = Math.min(duration, 0.9)` khi đóng lớp phủ mở màn (`open === true`).
   - Trong `archivedTemplateRepairs.ts`:
     - Bổ sung `.replace(/(?:designed\s+by|created\s+by|design)\s+cin+elove(?:\.me)?/gi, '')` ở đầu hàm `scrubBrand`.
     - Đảm bảo `PluginPhotoGallery` (`C53`) tương tác chuyển ảnh mượt khi bấm nút trước/sau hoặc thumbnail.
4. **Kiểm thử trình duyệt thật (`verify-batch27.cjs`)**:
   - Chạy kiểm tra tự động ở cả `390×844` và `1280×800` với `https://*` bị chặn hoàn toàn trên cả 8 mẫu CineLove (`48, 61, 53, 40, 01, 19, 16, 56`) và 8 thẻ Chung Đôi (`CD-48, CD-61, CD-53, CD-40, CD-01, CD-19, CD-16, CD-56`).
