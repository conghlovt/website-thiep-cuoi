# Nghiệm thu 11 mẫu CineLove

Đã sửa và kiểm tra CL009, CL037, CL032, CL022, CL027, CL025, CL079, CL070, CL075, CL066, CL074.

| Mẫu | Thay đổi | Ảnh production trên điện thoại |
|---|---|---|
| CL009 | Tách tiêu đề khỏi ảnh; đưa đoạn tâm sự về khung riêng; dời đoạn chữ sau sticker xuống trước ảnh kế tiếp | [Bố cục đầu](production/9-390-1200.png), [đoạn tâm sự](production/9-390-1800.png), [album](production/9-390-6650.png) |
| CL037 | Giữ GIF chuyển động, đặt hình phía trên và bài thơ phía dưới | [Hình và thơ](production/37-390-1650.png) |
| CL032 | Bổ sung tháng/năm và 7 nhãn thứ; giữ đủ 31 ngày, vị trí thứ và ngày cưới 25/12/2025 | [Lịch](production/32-390-7150.png) |
| CL022 | Căn thống nhất tiêu đề, nhãn và họa tiết của cả ba chương | [Chương 1](production/22-390-3370.png), [2](production/22-390-4580.png), [3](production/22-390-5790.png) |
| CL027 | Căn Process, icon, vạch dọc và nội dung; đặt ảnh riêng bên dưới, giữ tỉ lệ ảnh | [Process](production/27-390-8450.png) |
| CL025 | Thêm mở hai cánh theo tông đỏ/kem, chỉ mở sau click/chạm hoặc Enter/Space; không thêm dòng hướng dẫn màu hồng | [Đóng](production/25-390-closed.png), [đang mở](production/25-390-opening.png) |
| CL079 | Đưa Gửi quà mừng lên trên, hai phong thư cạnh nhau và giữ chuyển động wobble | [Quà mừng](production/79-390-4970.png) |
| CL070 | Chia cột ảnh và hai đoạn lời nhắn, tăng khoảng cách và chỉnh cỡ chữ | [Lời nhắn](production/70-390-3000.png) |
| CL075 | Bổ sung tháng/năm và thứ; giữ 30 ngày, vị trí thứ và ngày cưới 28/11/2026 | [Lịch](production/75-390-3200.png) |
| CL066 | Thu ngắn nền texture cuối; đo lại chiều cao theo nội dung thật, còn khoảng 51px đệm sau hình cuối | [Footer](production/66-390-12600.png) |
| CL074 | Đưa Love never fails ra ngoài ảnh; gộp ba khối chữ Niềm/hạnh/phúc thành một dòng ở khoảng trống; bọc bốn đơn vị đếm ngược | [Chữ](production/74-390-4700.png), [đếm ngược](production/74-390-5580.png) |

CL025 không có `openingEffect` trong JSON gốc. Vì vậy hiệu ứng hai cánh là phần bổ sung phù hợp với mẫu, không phải một hiệu ứng được tìm thấy trong ZIP. Đã loại lớp huy hiệu mặc định để không chèn thêm nút hướng dẫn vào bìa này.

## Nơi sửa

- `frontend/src/features/invitation/templateLayoutCorrections.ts`: bản vá tự chứa theo slug, kiểm tra `data-cl-dirty` trước khi sửa node.
- `sourceTemplateRuntime.ts` và `legacyTemplatePreparation.ts`: dùng cùng bản vá cho renderer và HTML đã chuẩn bị.
- `sourceOpening.ts`: cho phép bộ điều khiển chung nhận cover bổ sung.
- `CineLoveFeedPreview.tsx`: giữ cover CL025 đóng khi mới tải.
- `archivedTemplateRepairs.ts`: không gắn huy hiệu curtain chung lên cover CL025.

Không sửa JSON nguồn, ảnh gốc, cấu hình lịch, loại hiệu ứng xuất hiện hoặc loại chuyển động liên tục. Bộ kiểm tra nguồn xác nhận đủ 188 đồ thị, 12.479 node, 253 chuyển động liên tục, không có lỗi đồ thị.

## Bằng chứng kiểm tra

- [Development](verified/inventory.json): đủ 11 mẫu × 390/1280px, 44 cặp cần tách chữ–ảnh, 22 kiểm tra giữ vị trí/kích thước/nội dung do editor chỉnh.
- [Production](production/inventory.json): cùng phạm vi kiểm tra trên bản build; tất cả đạt.
- [Các bề mặt hiển thị](surfaces.json): đủ 22 lượt mở cửa sổ chi tiết, kiểm tra click mở, GIF và wobble còn nguyên; thêm 4 lượt HTML độc lập cho CL025/032/066/075. CL025 cũng mở được bằng Enter trên HTML độc lập.
- Calendar: mỗi lịch có một tiêu đề, 7 thứ, 7 cột, đủ ngày và đúng ngày được chọn; không tạo ngày cưới giả.
- Footer CL066 còn 51.30px (390) và 51.26px (1280) sau nội dung cuối. HTML độc lập cũng thu về 13.206px chiều cao.
- `npm run build`: đạt. `npm run lint`: không có lỗi; còn 8 cảnh báo có sẵn trong các component khác và effect cũ, cùng cảnh báo bundle lớn khi build.

Ảnh trong `before/` là đối chứng. `after/` là bản thử trung gian, **không dùng để nghiệm thu**. `verified/` và `production/` mới là kết quả cuối.

Chạy lại từ gốc dự án với máy chủ tương ứng:

```powershell
$env:MODE='verified'; $env:WIDTHS='390,1280'; $env:BASE_URL='http://127.0.0.1:5174'
node specs/035-eleven-template-layout/audit.cjs
$env:MODE='production'; $env:BASE_URL='http://127.0.0.1:5175'
node specs/035-eleven-template-layout/audit.cjs
node specs/035-eleven-template-layout/verify-surfaces.cjs
node THIEP_CUOI_ONL/tests/layout-qa/verify-source-configs.mjs
```
