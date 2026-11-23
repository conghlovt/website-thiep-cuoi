# Seed và cấu hình lời chúc dùng chung cho toàn bộ chi tiết mẫu

Cả 188 mẫu CineLove và 89 mẫu Chung Đôi đi qua cùng bộ component chi tiết và cùng cấu hình lời chúc.

## Hai vị trí chỉnh sửa

- Dữ liệu tên, avatar, nội dung và thời gian nằm trong `THIEP_CUOI_ONL/frontend/src/features/invitation/demoWishes.ts`.
- Các thông số dùng chung nằm trong `THIEP_CUOI_ONL/frontend/src/features/invitation/previewMessagesConfig.ts`.

| Nhóm cấu hình | Nội dung | Giá trị hiện tại |
|---|---|---|
| `seeds` | Nguồn dữ liệu mẫu | 24 lời chúc từ `DEFAULT_WISHES` |
| `floating` | Bật hiệu ứng, nhịp, thời gian chuyển động, hàng đợi | 2.200 ms/tin, 450 ms, tối đa 7 tin |
| `layout` | Vùng hiển thị, vị trí, font, số dòng, chiều cao form | 1/3 preview, 10 px, 1 dòng, form tối đa 75% |
| `theme` | Màu chữ, nền bong bóng, nền kính, màu nhấn và blur | Hồng phấn, chữ nâu, blur panel 20 px |
| `limits` | Giới hạn tên và nội dung | 80 và 500 ký tự |
| `copy` | Nhãn, placeholder, nút xác nhận, thông báo demo | Dùng chung cho các popup |
| `storage` | Prefix phiên và số bản ghi lưu cũ được đọc | Prefix v1, tối đa 100 |

CSS dùng các biến được suy ra từ cùng cấu hình. Nhịp và số tin trong hiệu ứng cũng đọc trực tiếp từ cấu hình. Hook đọc seed theo template đã được gọn lại bằng memo, chức năng ghi tin demo cũ không còn caller đã được gỡ.

Khi chỉnh seed có cùng ID, popup dùng nội dung mới từ nguồn chung. Các tin riêng trong phiên cũ được giữ theo template. Giữ ID duy nhất cho mỗi seed. Sau khi chỉnh file, build và tải lại trang để dùng bản cập nhật.

## Kiểm tra

- Development mở kiểm tra đủ 277 cửa sổ qua trang danh sách và nút chi tiết.
- Production kiểm tra đủ 277 cửa sổ sau build, gồm đúng 188 CineLove và 89 Chung Đôi.
- Mỗi cửa sổ có cùng 24 seed và cùng các thông số vùng hiển thị, thời gian animation, màu chữ, blur, giới hạn nhập và chiều cao panel.
- Hồi quy production ở 1280/390 đạt cho bong bóng di chuyển, ẩn/hiện, reduced motion, vị trí một phần ba, form demo và dữ liệu phiên cũ. Bản seed cũ được thay bằng bản chung, tin riêng được giữ.
- Kiểm tra preview và thao tác Play tiếp tục tại chỗ đạt cho CineLove và Chung Đôi.
- Build và lint thành công, giữ 8 cảnh báo có sẵn.

Bằng chứng đầy đủ có tại [development.json](development.json) và [production.json](production.json). Hồi quy hiệu ứng nằm trong [kết quả hiệu ứng](../017-floating-preview-wishes/production.json).

Đã tắt máy chủ kiểm thử riêng cổng 5174/5175 và Chrome kiểm thử sau nghiệm thu.
