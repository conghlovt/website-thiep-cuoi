# Báo Cáo Nghiệm Thu Mẫu C02 (`thiep-cuoi-2` / `CL-002`) & Runtime Dùng Chung

## 1. Các lỗi đã phát hiện & khắc phục

1. **Sửa cục bộ 3 ảnh C02 còn vết/xước từ lượt xóa watermark trước**:
   - `5d65d861-da0a-460d-906f-01d503d821eb` (`ecfe2ea7aabf27f60538cb3f-v2.webp`, ảnh bìa `VOkwY8CwrX`): khôi phục vùng bầu trời xanh nhạt sạch vết watermark chéo (`outsideRegionExact: true`).
   - `bce43835-1a2e-4d3c-a1b4-5d2830c9a25c` (`6f285b198e1d634239961d6e-v2.webp`, ảnh `5pGoBBGGjT`): khôi phục vùng xước đậm trên thân váy trắng bằng nội suy hài hòa biên Jacobi Laplace (`outsideRegionExact: true`).
   - `3e9b5d30-32ba-4034-9952-6ec02489ad24` (`c8d32820c941fe36a0543b7a-v2.webp`, ảnh `nAP5ma0rnb`): làm sạch vết mờ xám trên váy trắng gần tay chú rể (`outsideRegionExact: true`).
   - Đăng ký tại `specs/024-c02-preview-convergence/reviewed-c02-assets.json` và `templateImagePolicy.json`, chạy lại `build-clean-image-manifest.py` + `import-cinelove-source.py`.
2. **Lọc chữ giữ chỗ `Cinelove` hiển thị trên thiệp (`archivedTemplateRepairs.ts`)**:
   - Ngoài truy vấn bản đồ `UnifiedMap`, chuẩn hóa trực tiếp các text node chứa thương hiệu giữ chỗ (`Trung tâm tiệc cưới Cinelove` -> `Trung Tâm Tiệc Cưới Grand Palace` ở `vqZ6IVuMYl`) trong `installArchivedInteractions(doc)` mà vẫn giữ nguyên cấu trúc thẻ HTML và đánh dấu `data-cl-dirty`.
3. **Loại xung đột `<style>.cls-1` trên vector SVG `MaterialBox` (`archivedTemplateRepairs.ts`)**:
   - Gỡ bỏ thẻ `<style>` nội bộ trong file SVG nạp về (như họa tiết phân cách `FH5miMTtwn` `bdl2w2wcnmac9ue9c0p5h.svg` ở C02) và gán đồng thời thuộc tính `fill` lẫn `style.fill` để màu SVG hiển thị chuẩn xác và không rò CSS `.cls-1` toàn cục.
4. **Kiểm tra đầy đủ luồng dùng chung trên C02 (`390px` & `1280px`)**:
   - Bản đồ `QTyN3xTbor` hiển thị đúng `52 Miếu Đầm, Mễ Trì, Nam Từ Liêm, Hà Nội` kèm link mở bản đồ dự phòng `[data-cl-map-address]`.
   - Lịch tháng `t_9NomLv6h`, đếm ngược `lXcloMzp9O`, khối chữ lớn (`Welcome to our wedding`, `Thuỳ Linh`, `Quang Huy`, `INVITATION`, `WEDDING INVITATION`), biểu mẫu RSVP `X9yjGloHKo` (nhập tên, chọn phương án bằng chuột & bàn phím `ArrowUp`, hiện thông báo demo chặn gửi thật) hoạt động đúng.
   - Cửa sổ chi tiết & Video demo ẩn hoàn toàn `#cinelove-toolbar` / pill hồng và không còn nút mắt lời chúc; có 24 lời chúc nổi cuộn lên, thanh `“Gửi lời chúc…”` và mã QR SVG ngoại tuyến (`data:image/svg+xml`).

## 2. Kết quả kiểm tra trên bản build production cuối

- `npm --prefix THIEP_CUOI_ONL\frontend run lint` (`oxlint`: 0 errors, 8 pre-existing warnings) & `npm --prefix THIEP_CUOI_ONL\frontend run build` (`tsc -b && vite build`): **Đạt**.
- Kiểm tra tĩnh (`verify-clean-images.mjs`: 2.097 mappings, 2.486 restored sources; `verify-c42-clean-photo-repair.mjs`: 14 reviewed C42 assets; `verify-source-configs.mjs`: 188 templates, 12.479 nodes, 0 graph failures): **Đạt**.
- `specs/024-c02-preview-convergence/verify-c02.cjs` (`390px` & `1280px` cho Video demo & Modal chi tiết, chặn mạng ngoài `https://*`): **Đạt** (`0` write requests).
- `run_production_suite.cjs` (7 suite: `verify-c44`, `verify-c42-seven-repairs`, `verify-catalog-hover-scroll`, `verify-detail-cover-load`, `verify-detail-preview`, `verify-floating-preview-wishes`, `verify-demo-input-opening`): **Đạt**.
