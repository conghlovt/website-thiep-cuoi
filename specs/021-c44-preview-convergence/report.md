# Đối soát và hoàn thiện luồng xem mẫu thiệp (ưu tiên C44)

## Phần đã sửa
- **Mở bìa & ẩn hướng dẫn dùng chung (`sourceOpening.ts`, `archivedTemplateRepairs.ts`, `templateDomSync.ts`, `CineLoveFeedPreview.tsx`)**: Tổng quát hóa nhận diện cover phong bì và dòng "Chạm để mở thiệp" (`uNAvnXCWU6` của C44, `Q0QXN8NnYV` của C42 và các mẫu tương tự) để luôn khởi đầu đóng/ổn định không lóe, click/Enter mở phong bì, ẩn dòng hướng dẫn khi mở và khôi phục khi phát lại; dừng toàn bộ audio/video khi đóng `CineLoveFeedPreview`.
- **Liên kết Google Maps từ `props.hyperlink` (`archivedTemplateRepairs.ts`)**: Tạo thẻ `<a data-cl-hyperlink="true" target="_blank" rel="noopener noreferrer">` cho các nút có hyperlink ngoài hợp lệ (khắc phục nút `"Xem đường đi"` của C44 tới đúng địa chỉ Khu đô thị ICC, Lê Chân, Hải Phòng), lọc bỏ URL giữ chỗ `cinelove.me`.
- **Sửa ảnh sạch cục bộ cho C44 (`reviewed-c44-assets.json`, `templateImagePolicy.json`, `build-clean-image-manifest.py`)**: Ghép vá cục bộ 4 ảnh C44 còn vệt mờ/viền watermark (`f247a858478c84afe7645896-v2.webp`, `c9993dccc08798b3499db885-v2.webp`, `619f36a107f0155d571d8b8d-v2.webp`, `35ba5944e1fff724e3b0ca20-v2.webp`, giữ `outsideRegionExact: true`), giữ nguyên ảnh mặt/crop SVG và dựng lại 2.074 ánh xạ + 188 cấu hình nguồn.
- **Ổn định cuộn preview chi tiết & demo guard (`TemplateCardLivePreview.tsx`, `demoFormGuard.ts`)**: Đồng bộ `lastWrittenTop` để auto-scroll không kéo giật lại sau khi người xem/form cuộn tới vùng nhập liệu, xử lý `onError`/thiếu scroll root, và mở rộng bộ chặn nút gửi demo cho nhiều biến thể nhãn nút.

## Kiểm tra đã chạy (trên build production & Chrome thật 390/768/1280)
- `oxlint`: đạt (`0` errors, giữ `8` cảnh báo có sẵn).
- `tsc -b && vite build`: đạt (`✓ built in 24.86s`, 2110 modules).
- Static checks: `verify-clean-images.mjs` (`2074` entries, `2486` restored), `verify-c42-clean-photo-repair.mjs` (`14` assets, `5` crops), `verify-source-configs.mjs` (`188` templates, `0` graph failures).
- Browser CDP production: `verify-c44.cjs`, `verify-c42-seven-repairs.cjs`, `verify-catalog-hover-scroll.cjs`, `verify-detail-cover-load.cjs`, `verify-detail-preview.cjs`, `verify-floating-preview-wishes.cjs`, `verify-demo-input-opening.cjs` đều đạt (bằng chứng: [production-c44.json](production-c44.json)).
- Không còn tiến trình máy chủ kiểm thử (5174/5175) hay Chrome kiểm thử (9333) chạy nền sau nghiệm thu.
