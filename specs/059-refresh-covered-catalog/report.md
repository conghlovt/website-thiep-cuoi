# Báo cáo cập nhật các mẫu đã làm bìa

Đã cập nhật ảnh đại diện từ giao diện render hiện tại cho 18 mẫu: CL164, CL49, CL03, CL015, CL75, CL87, CL96, CL17, CL19, CL60, CL52, CL77, CL84, CL39, CL02, CL01, CL16, CL23.

Bổ sung editorialEntryProfiles vào cơ chế đồng bộ danh mục. Năm mẫu mới được gán đúng hiệu ứng theo coverDesign, thay vì nhãn hiệu ứng cũ. Đồng bộ hai tệp dữ liệu danh mục frontend/backend; so sánh trước/sau xác nhận chỉ năm bản ghi còn thiếu thay đổi, trong các trường thumbnailUrl, hasEnvelope, openingEffectType, openingEffectLabel. Các bản ghi khác và nội dung thiệp được giữ nguyên. Không cập nhật cơ sở dữ liệu đang chạy.

Đã kiểm tra 36 trường hợp (18 mẫu × mobile 390px và desktop 1280px): ảnh bìa mới tải được, mẫu có trong bộ lọc có mở thiệp và không nằm trong bộ lọc không mở thiệp. Bằng chứng: verification.json; ảnh danh mục tại tmp/catalog-CL39-390.png và các ảnh CL02/CL01/CL16/CL23 tương ứng. Đã xem ảnh render và chụp lại danh mục bằng Impeccable.

Kiểm tra cú pháp script và npm run build thành công; build vẫn có cảnh báo hiện hữu về gói mã lớn. Graphify đã cập nhật và xuất HTML; vẫn cảnh báo frontend/.gitignore dùng cp1252.

Xem cục bộ: http://localhost:5173/mau-thiep/cinelove?opening=with

Lệnh đồng bộ cho các lần sau:

```powershell
node THIEP_CUOI_ONL/scripts/build-full-catalog.mjs --sync-covers
```

Đây là cập nhật cục bộ và dữ liệu dùng cho bản build, chưa triển khai online.
