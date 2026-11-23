# Kế Hoạch Thực Hiện (`029-batch-30-12-04-55-41-21-14-109-06-43-10-31-03-18-15-20-34-50-convergence`)

1. **Rà soát dữ liệu, thành phần và ảnh**: Quét 18 mẫu CineLove + 17 thẻ Chung Đôi, dựng contact sheet và lưới tọa độ cho toàn bộ ảnh `inpainted/`, `restored/`, `_external/`, SVG crop.
2. **Sửa runtime dùng chung**: Cập nhật `scrubBrand` và điều kiện lọc text trong `THIEP_CUOI_ONL/frontend/src/features/invitation/archivedTemplateRepairs.ts` (giữ tự khép kín 100%).
3. **Sửa ảnh cục bộ & kiểm tra trực quan**: Khử sạch watermark/vệt LaMa trên 21 ảnh (`CL-031, CL-006, CL-034, CL-015, CL-043, CL-004, CL-003, CL-018, CL-010, CL-050`), đối chiếu từng ảnh qua `read_file`.
4. **Xuất bản manifest & cấu hình**: Tạo `reviewed-batch29-assets.json`, đăng ký vào `templateImagePolicy.json`, chạy `build-clean-image-manifest.py` và `import-cinelove-source.py`.
5. **Kiểm tra tĩnh & build production**: Chạy `npx oxlint`, `npx tsc -b`, `npx vite build`.
6. **Kiểm thử trình duyệt thật (`verify-batch29.cjs`)**: Chạy Chrome thật ở `390×844` và `1280×800` trên `vite preview` (chặn `https://*`) cho toàn bộ 18 mẫu CineLove (Video Demo + Detail Modal, gồm kiểm tra mở phong bì `CL-041` + phát lại, mở rèm `CL-043` + 2 bản đồ GPS, bản đồ `CL-030`/`CL-031`/`CL-034` sạch chữ `cinlove`/`cinelove`, gallery `CL-055`, RSVP demo, QR SVG, 0 nút mắt) và 17 thẻ Chung Đôi (cuộn vào khung nhìn trước khi kiểm tra tải ảnh). Đối chiếu ảnh chụp màn hình qua `read_file` và dọn sạch tiến trình QA.
