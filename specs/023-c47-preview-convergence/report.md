# Báo Cáo Nghiệm Thu Mẫu C47 (`thiep-cuoi-47` / `CL-047`) & Runtime Dùng Chung

## 1. Các lỗi đã phát hiện & khắc phục

1. **Sửa cục bộ 3 ảnh cặp đôi C47 bị hỏng vùng mặt do xóa watermark**:
   - `c8135150-3043-4174-b50b-e9c500be0e15` (`a16996d5d0cb97e133f1b83e-v2.webp`): khôi phục nụ cười/răng & má cô dâu từ bản gốc phân giải đầy đủ (`outsideRegionExact: true`).
   - `b1f9e370-6046-4f50-82ee-67fc2c42b0ba` (`9a0acca5e32a308daa75c9fb-v2.webp`): khôi phục chân mày & tai chú rể (`outsideRegionExact: true`).
   - `b05ac3fe-06d9-49a0-81d1-0b9cef3d5959` (`f59cc931c7db0fcee442cb08-v2.webp`): khôi phục sống mũi, khuyên tai và vùng má cận cảnh (`outsideRegionExact: true`).
   - Đăng ký tại `specs/023-c47-preview-convergence/reviewed-c47-assets.json` và `templateImagePolicy.json`, chạy lại `build-clean-image-manifest.py` + `import-cinelove-source.py`.
2. **Sửa lỗi mất khối hình/huy hiệu vector `MaterialBox` (`materialType: "svg"`) trong runtime dùng chung**:
   - Phát hiện trong bản HTML lưu trữ thiếu nội dung SVG bên trong `<div class="material-component"></div>` (13 khối ở riêng C47 gồm khung nền đỏ đô `#611010` `mZKRHqxmms`/`sB8iNRGVfj`, nút pill `#fcf4f4` `DHYFmgM9lF`/`WiuhHJTYDy`, nút `"CHỈ ĐƯỜNG"` `#611010` `ujS95UZ_yB`/`_YLQhYsBhW`, dải `"Tháng 12"` `O4aWbVDInB`, dải `"Nhà Có Hỷ"` `gYAYbVP0Rt` và 1.025 node toàn bộ 188 mẫu), làm chữ `#faf5f5` bị tàng hình trên nền trắng.
   - Bổ sung khôi phục `MaterialBox` (`materialType: "svg"`) trong `THIEP_CUOI_ONL/frontend/src/features/invitation/archivedTemplateRepairs.ts` (`installArchivedInteractions` dùng chung cho cả HTML xuất/standalone và trình xem nhúng; giữ nguyên `replaceChildren(svg)` cho đường dọc timeline `aYUE311Jkd` của C42).
3. **Kế thừa & xác minh đầy đủ các chỉnh sửa runtime dùng chung hiện hành trên C47**:
   - Ẩn hoàn toàn nút mắt mở/tắt lời chúc và cụm công cụ `#cinelove-toolbar` / `.toolbar-toggle-button` / pill hồng trong cả Cửa sổ chi tiết & Video demo.
   - 4 nút chỉ đường Google Maps (`4WfRT_ygLS`, `ffhTLj2vsA`, `8A6z2O4ZXB`, `oubOrReWeS`), `INVITATION` (`_hJy-aBPLo`), `PluginCalendar` (`USGEIEod33`), biểu mẫu RSVP (nhập tên, chọn radio, đổi số người bằng bàn phím, hiện thông báo demo chặn gửi thật) và mã QR SVG ngoại tuyến (`data:image/svg+xml`) hoạt động đồng bộ trên `390px` & `1280px`.

## 2. Kiểm tra trên bản build production sau chỉnh sửa cuối

- `npm --prefix THIEP_CUOI_ONL\frontend run lint` (`oxlint`: 0 errors, 8 pre-existing warnings) & `npm --prefix THIEP_CUOI_ONL\frontend run build` (`tsc -b && vite build`): đạt.
- `verify-clean-images.mjs` (2.088 entries), `verify-c42-clean-photo-repair.mjs` (2.486 assets, 14 reviewed C42 assets), `verify-source-configs.mjs` (188 templates, 12.479 nodes, 0 graph failures): đạt.
- `specs/023-c47-preview-convergence/verify-c47.cjs` (`390px` & `1280px` cho Video demo & Modal chi tiết, chặn mạng ngoài `https://*`): đạt (`0` write requests).
- `specs/022-all-templates-audit/verify-c39.cjs` & `run_production_suite.cjs` (7 suite: `verify-c44`, `verify-c42-seven-repairs`, `verify-catalog-hover-scroll`, `verify-detail-cover-load`, `verify-detail-preview`, `verify-floating-preview-wishes`, `verify-demo-input-opening`): đạt.
