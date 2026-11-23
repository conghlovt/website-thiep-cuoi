# Khôi phục cấu hình và bộ hiển thị 188 mẫu CineLove

Ngày thực hiện 16-11-2026.

Đã giải mã dữ liệu từ `1cinelove.me.zip`, đối chiếu từng node với JSON trong gói bổ sung và tích hợp vào các luồng xem trước, chỉnh sửa và thiệp khách mời hiện có.

| Hạng mục | Kết quả |
|---|---|
| Mẫu đã giải mã và đối chiếu | 188/188 |
| Node được giữ đầy đủ | 12.479, gồm 188 ROOT |
| Loại thành phần | 22 |
| Node có chuyển động liên tục | 253 |
| Kiểu mở bìa từ cấu hình | 7, cùng phong bì nằm trong bố cục |
| Font và biến thể font được gắn vào bộ hiển thị | 169 |
| URL tài nguyên đã rà soát | 4.804 |
| URL được ánh xạ vào tài nguyên trong kho | 4.795 |
| SVG crop bổ sung | 144 |

## Cách sử dụng dữ liệu gốc

Importer đọc dữ liệu Next.js Flight, giải mã Base64/LZUTF8 và so sánh toàn bộ node với `editable_json` trong ZIP bổ sung. Các thuộc tính gốc, cây cha/con, thứ tự node, text, font, hình ảnh, crop, transition, continuousAnimation và metadata được giữ trong JSON riêng của từng mẫu. SHA-256 của hai archive và HTML nguồn được ghi kèm dữ liệu.

Bộ hiển thị dùng lại HTML/CSS của các thành phần gốc. Cấu hình chuẩn hóa thiết lập trạng thái ban đầu trước khi áp dụng các chỉnh sửa đã lưu. Một tài liệu chỉ được thiết lập trạng thái gốc một lần, giúp thao tác chỉnh sửa và hoàn tác giữ đúng nội dung.

Kiểu mở thiệp chọn các lớp bìa qua `openingEffect.type`. Xem trước, editor và thiệp khách dùng chung bộ điều khiển mở, đóng và phát lại. Thời lượng lấy từ cấu hình gốc.

Entrance animation dùng trạng thái bật/tắt, loại hiệu ứng, thời lượng, độ trễ và easing của nguồn. Chuyển động liên tục dùng bảy bộ keyframe gốc. Góc xoay, lật ảnh và chuyển động được đặt trên các lớp tương ứng. Các dòng xuống hàng trong text được giữ khi hiển thị.

Canvas đọc kích thước của từng mẫu. Hai mẫu `phong-bi-do` và `thiep-cuoi-23` dùng chiều rộng 480,5 px và 215 px. Các mẫu còn lại dùng 500 px.

## Tối ưu tải cấu hình

Kho cấu hình chi tiết khoảng 15,75 MB được lưu theo từng mẫu. HTML chuẩn bị sẵn chỉ nhúng JSON của mẫu đang mở. Danh mục animation cũ khoảng 1,70 MB được tách thành chunk tải khi tài liệu cũ cần dùng. Bộ phân tích transition dùng chung được giữ trong module nhỏ.

Kiểm tra production xác nhận đủ 188 HTML đã nhúng đúng JSON tương ứng và các tài nguyên local được tham chiếu có trong thư mục build. Trang đầu dùng cơ chế tải trễ cho danh mục animation cũ.

## Mã và dữ liệu để review

- `scripts/import-cinelove-source.py` thực hiện giải mã, đối chiếu, kiểm tra cây, chuẩn hóa và tạo báo cáo tài nguyên.
- `scripts/recover-cinelove-media.py` khôi phục media với bộ nhớ và số kết nối giới hạn, kiểm tra định dạng và ghi lại lỗi.
- `scripts/recover-cinelove-fonts.py` khôi phục font từ danh mục font nhúng trong JavaScript gốc và các font có sẵn đã xác minh.
- `frontend/public/legacy/cinelove/config/` chứa `index.json`, 188 JSON mẫu, `fonts.json` và các SVG crop bổ sung.
- `sourceTemplateRuntime.ts` thiết lập dữ liệu gốc cho DOM.
- `sourceOpening.ts` điều khiển các kiểu mở bìa.
- `animationEngine.ts` và `transitionKey.ts` xử lý motion và tương thích tài liệu cũ.
- `legacyTemplatePreparation.ts`, `vite.config.ts` và `cineLoveCanvasBridge.ts` tích hợp với các luồng hiện có.

## Kết quả kiểm tra

- Đối chiếu đủ 188 cấu trúc nguồn, giữ đủ 12.479 node, cây hợp lệ và đủ thuộc tính.
- Chạy importer lặp lại cho kết quả giống nhau trên 190 JSON.
- Kiểm tra trình duyệt đủ 188 mẫu về node, chữ, canvas, hiệu ứng, mở bìa, cuộn và giữ chỉnh sửa đã lưu.
- Các tài nguyên ảnh đã ánh xạ vào kho đều giải mã thành công trong trình duyệt.
- 49 tài nguyên âm thanh/video đọc metadata thành công.
- Kiểm tra tài liệu cũ xác nhận khởi tạo bất đồng bộ, hủy sớm và dọn dẹp hoạt động.
- Kiểm tra giảm chuyển động xác nhận chuyển động liên tục được dừng theo lựa chọn hệ thống.
- Bộ hồi quy CineLove, footer Thank you, typography C42 và mở/phát lại C63 đều đạt.
- Production build và lint hoàn tất. Lint còn các cảnh báo ở những thành phần React/editor hiện có.

Các số liệu máy đọc được nằm trong `source-verification.json`, `catalog-browser-results.json`, `playable-media-results.json`, `legacy-fallback-results.json`, `reduced-motion-results.json` và `production-verification.json`.

## Nguồn còn thiếu và các phương án khôi phục

Còn tám ảnh tải lên bị mất nguồn, được tham chiếu bởi chín URL ở `thiep-cuoi-13`, `thiep-cuoi-17`, `thiep-sinh-nhat-03`, `thiep-sinh-nhat-04` và `thiep-sinh-nhat-05`. Các UUID đã được đối chiếu trong archive và cây tài nguyên, các endpoint gốc đã được thử lại. Chi tiết URL nằm trong `source-gaps.json`.

Sáu font gốc còn thiếu gồm `ChillRoundF`, `MAXWELL-Light`, `xinheiti`, `siyuansongtichanggui`, `bailuqiaolishouxieti` và `qssxt`. Đã kiểm tra thêm tên nội bộ của font trong kho Chung Đôi và bộ ZIP chia phần CineLove. Các vị trí này sử dụng font dự phòng của trình duyệt.

Có 140 URL sử dụng biến thể ảnh cùng ID đã được lưu trong archive. Danh sách và trạng thái nguồn được ghi trong báo cáo. Một ảnh của C16 có hai URL chứa crop rỗng `0,0,0,0`, bộ chuẩn hóa dùng chính ảnh gốc toàn khung cho trường hợp này.

Các phương án khôi phục trước đây, gồm ảnh album thay thế trong C63, được ghi tại `specs/005-template-footer-clean-images/image-source-recoveries.json`. Những nguồn thiếu và biến thể ảnh này giới hạn việc đối chiếu hình ảnh chính xác tuyệt đối với bản gốc.
