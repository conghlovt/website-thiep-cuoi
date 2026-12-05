# Cách kiểm tra trang giới thiệu Lovea

## Hiện tại — UI cục bộ

1. Đọc `spec.md` → `research.md` → `media-plan.md` → `../../THIEP_CUOI_ONL/frontend/DESIGN.md`.
2. Bản mới ở implementation/ và báo cáo verification.md. Xem ảnh trong `evidence/`, `current-render.json`: hiện trạng CineLove, không phải UI Lovea đã triển khai.
3. Mở ảnh/demo theo media-plan, phân biệt available và tệp tương lai; chưa có video Lovea mới trong đợt này.
4. Từ workspace root chạy `python specs/085-lovea-introduction/verify-docs.py` để kiểm tra đặc tả, token, nguồn tài nguyên và tệp liên quan.

## Chạy và kiểm tra UI

Từ `THIEP_CUOI_ONL/frontend`, chạy `npm run dev`, `npm run build`, `npm run lint`. Kiểm tra port thực; 127.0.0.1 chỉ mở trên máy chạy dự án, không phải hosting.

### Navigation and content

- Từ `/bang-gia`, `/mau-thiep`, `/pages`: click/Enter logo → `/` đầu trang; menu mobile đóng. Cuối home: logo vẫn về đầu, bản nháp không mất.
- Hero mở đúng CL122, bìa cần thao tác người xem. Mỗi thẻ mở đúng mẫu.
- Đủ R01–R13; giá/count khớp service sau thay fixture, không nguồn giá thứ hai.
- Bỏ evidence rating/review trong fixture: fallback không số, không dữ liệu giả.

### Media and accessibility

- Pending video không play giả. Available video không request trước click; Escape đóng/trả focus; lỗi có fallback.
- Enter/Space, Tab/Shift+Tab, menu, FAQ, preview, reduced motion đều hoạt động. Có phụ đề nếu thoại.
- Chụp 320/390/768/1024/1440px, zoom 200%; ảnh/font đã tải. Kiểm tra mặt, tên/ngày, chữ/nút không che hoặc méo ảnh.
- Đo tương phản chữ thật trên nền/ảnh; không suy từ token rằng mọi crop đều đạt.

### Performance and regression

- Ghi phiên bản browser, preset mạng/CPU mobile và cache; ít nhất ba lượt ghi median LCP/CLS, không ghi ước lượng thành số thực tế.
- Mục tiêu LCP ≤2,5s, CLS ≤0,1; lazy media dưới fold, không autoplay.
- Chạy `python scripts/verify-workspace.py` theo constitution; nếu script thiếu cần ghi giới hạn, không tuyên bố đạt.
- Smoke kho mẫu, preview, chọn mẫu → bản nháp, editor, thiệp công khai; frontend-admin độc lập giữ nguyên.
- Sau sửa code: `graphify extract ./THIEP_CUOI_ONL --code-only --out .` rồi `graphify export html` từ workspace root.
