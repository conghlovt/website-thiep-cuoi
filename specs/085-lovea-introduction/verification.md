# Kiểm tra triển khai Lovea — 03/12/2026

**Cục bộ, chưa xuất bản hoặc push đợt triển khai này.** Preview đã kiểm tra HTTP tại http://127.0.0.1:5173/ (máy đang chạy dự án). Không phải đường dẫn truy cập từ thiết bị khác.

## Đã kiểm tra

- Build production và lint FE qua; lint còn cảnh báo có sẵn ngoài marketing.
- Render thực tế 320/390/768/1024/1440px: đủ R01–R13, ảnh tải được, font Việt tải đủ, không tràn ngang. [Dữ liệu render](implementation/render.json), [desktop](implementation/home-1440-full.jpg), [mobile](implementation/home-390-full.jpg).
- 9 kiểm tra E2E qua, không có runtime exception: metadata, FAQ Space, bài cẩm nang đúng ID, logo Enter/về đầu trang, CL122 mở sau click, chọn mẫu vào draft/editor đúng ID, menu cảm ứng/Space/Escape và trả focus, collection reduced motion, ảnh lỗi có fallback và CTA còn dùng được. [Kết quả](implementation/interaction-checks.json).
- First-viewport Impeccable desktop/mobile qua: hero và CTA nằm trong viewport đầu và nhận click. Review thị giác không có sửa UI trọng yếu; đã cập nhật tài liệu trạng thái.
- Giá đọc từ getPricingPlans, count/mẫu đọc danh mục chung; không thay dữ liệu thiệp, catalog hoặc frontend-admin.
- Đo production localhost 390×844, cache tắt, CPU4×, không giả lập mạng, ba mẫu7giây: LCP1404/696/724ms; CLS0.000277/0/0. Đây là số đo local, không phải Lighthouse hoặc dữ liệu người dùng thật. [Điều kiện và kết quả](implementation/performance.json).

## Media và chất lượng

Hero raster sinh mới qua imagegen, không chữ/brand trong ảnh; nguồn và prompt ở [generated-hero.json](generated-hero.json). Runtime dùng public/media/lovea/ivory-stationery.webp 64.410bytes thay PNG1.946.750bytes. Không chỉnh cảnh khi chuyển định dạng. Editor dùng ảnh chụp thật editor-cl122.jpg; tạo draft QA, không xuất bản. Bốn cover dùng ảnh có sẵn CL122/66/74/149 và giữ trọn ảnh.

Detector đã chạy một lần: hai cảnh báo Inter có chủ đích (body kế thừa, display là serif); alias Lovea Display đã bổ sung vào DESIGN.md. Các advisory màu/cỡ chữ/bo góc được đánh giá cùng bản render, không coi detector là kiểm tra pixel. Không có comp gốc trong repository nên không tuyên bố đo comp-diff hay khớp pixel ảnh hội thoại.

## Giới hạn còn lại

- Video V01/V02 chưa sản xuất; không có dialog video/nút phát giả. Bản hiện tại dùng ảnh + preview thật.
- Chưa chạy fixture đổi giá/count, zoom trình duyệt200%, đo contrast từng vùng ảnh, xuất bản/backend thật hoặc regression toàn bộ157thiệp. Task liên quan còn mở, không báo hoàn tất giả.
- verify-workspace.py còn5lỗi có sẵn: catalog FE/BE khác nhau (cũng khác tại HEAD), archive chungdoi.com.zip thiếu, ba đường dẫn tools/investigation thiếu. Đợt này không sửa catalog hay các archive. Root PRODUCT.md/DESIGN.md giữ nguyên hash.
- Nội dung CL122 trong ảnh editor có ngày mặc định trường cấu hình khác dòng chữ mẫu; dữ liệu gốc được giữ nguyên, không sửa nội dung thiệp vì phạm vi landing.

Graphify được cập nhật sau thay đổi mã nguồn. Chi tiết task ở [tasks.md](tasks.md).

Đợt UX/motion tiếp theo: xem [ux-motion.md](ux-motion.md). Đã kiểm tra lại 5 kích thước, build/lint, 11 E2E và hero normal/reduced. Kết quả đo performance phía trên là trước bổ sung motion, không phải số đo lại.
