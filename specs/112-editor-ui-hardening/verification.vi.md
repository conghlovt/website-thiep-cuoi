# Nghiệm thu cục bộ — 05/12/2026

| Bộ kiểm tra | Chrome | Edge | Nội dung |
|---|---:|---:|---|
| Responsive/keyboard/touch/AX |117/117|117/117|320,375,390,430,768,1024,1200,1440,1920 và844×390; công cụ nâng cao, checklist, demo và dock |
| Hồi quy nghiệp vụ và dialog |53/53|53/53|503/401/offline/quota, local/cloud revision, published snapshot, Clipboard promise, Escape/focus |
| Loading recovery |9/9| Không chạy bộ timer riêng | Network failure, Retry Enter/Space,8s chậm,20s timeout và giữ document |
| Data truth |47/47| Không chạy bộ dữ liệu riêng |CL122/66/157/1/20, tên/vai/ngày lễ, tên ghép, sửa và tải lại, năm2029, bản nháp cũ |

Tổng396 assertion đạt trên các bộ trên, không có exception không bắt trong báo cáo cuối. Các bộ Chrome/Edge responsive và hồi quy đã chạy lại sau các sửa production cuối cùng. Đây là kiểm tra headless/CDP với viewport và touch tổng hợp; không đại diện cho Safari, Firefox, thiết bị vật lý hoặc OAuth/publish thật.

- `npm run build`: exit0, TypeScript và Vite đạt.
- `npm run lint`: exit0,7 warning có sẵn; không tắt rule. Hai warning loader mới đã được xử lý trước nghiệm thu.
- `git diff --check`: exit0.
- Graphify code-only cập nhật2.600 node/6.426 edge, xuất lại `graph.html`.
- Ảnh gốc trước/sau và ảnh mỗi engine nằm trong `browser-checks/`; `editor-overview.jpg` là ảnh tổng hợp để xem nhanh, không thay ảnh gốc.
- Link đã chạy render thật: `http://localhost:5183/editor-template/thiep-cuoi-122`. Đây là địa chỉ trên máy chạy dự án; không phải URL công khai và chưa cấu hình truy cập thiết bị khác trong đợt này.

Code đang ở working tree cục bộ trên nhánh main; chưa commit/push các sửa của đợt112. Không sửa template HTML/assets gốc, không ghi DB hoặc xuất bản thiệp khách. Bản nháp cũ giữ nguyên để tránh ghi đè nội dung đã nhập.

Chi tiết16 nhóm lỗi, khác biệt ngày/thứ của CL122 và các ngoại lệ detector: [audit.vi.md](audit.vi.md).
