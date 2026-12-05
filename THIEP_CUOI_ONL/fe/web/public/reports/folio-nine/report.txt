# Bàn giao chín bìa thiệp cưới

Đã hoàn thành CL07, CL109, CL06, CL66, CL72, CL95, CL64, CL94 và CL45. Mỗi mẫu có bố cục riêng, hiệu ứng mở riêng và vùng tên khách mời sẵn từ đầu. Trạng thái: **cục bộ, chưa xuất bản**.

Đã mở bản render gốc của cả chín mẫu, xem ảnh nguồn và các bìa gần đây trước khi thiết kế. Giữ nguyên toàn bộ config nguồn: kiểm tra SHA-256 của chín file trước/sau đều trùng. Danh mục frontend/backend chỉ đổi đúng chín hàng, ở năm trường bìa: ảnh đại diện, ảnh showcase, có bìa, loại và nhãn hiệu ứng mở. 148 mẫu khác không đổi. Kho vẫn có 157 mẫu; 127 mẫu có bìa và 30 mẫu chưa có bìa theo bộ lọc frontend.

## Thiết kế và dữ liệu

| Mã mẫu | Thiết kế bìa | Hiệu ứng mở | Link demo | Khác biệt dữ liệu nguồn |
|---|---|---|---|---|
| CL07 | Ảnh ngang, tên lệch trái, góc giấy đỏ chéo | Hai mảnh giấy rời theo đường chéo | [Mở preview](http://127.0.0.1:5173/template/thiep-cuoi-7/preview) | Minh Anh / Hoàng Nam. Dòng đầu ghi 20/05/2030; lịch và widget sự kiện chọn 27/05/2025. Bìa dùng 27/05/2025. |
| CL109 | Chữ lớn so le, ngày dọc, ảnh đen trắng | Lật trang thư sang trái | [Mở preview](http://127.0.0.1:5173/template/thiep-bw-1/preview) | Ngọc Anh / Minh Quân. Góc đầu ghi 14–08–25, thông tin tiệc và lịch ghi 18/09/2025; bìa theo 18/09/2025. Âm lịch nguồn ghi 26/08, không khớp 27/07 theo lịch tra cứu. |
| CL06 | Album retro đen, viền ảnh ngà và điểm hồng | Nhấc album lên, nghiêng khỏi khung | [Mở preview](http://127.0.0.1:5173/template/thiep-cuoi-6/preview) | Khánh Linh / Nhật Nam. Đầu thiệp ghi 21/05 và 2025; phần buổi lễ ghi 20/05/2050. Bìa giữ năm 2050. Nguồn ghi Thứ Bảy nhưng ngày này là Thứ Sáu. |
| CL66 | Ảnh trái, cột tên trên giấy đỏ bên phải | Mở hai cánh ở nếp gấp lệch | [Mở preview](http://127.0.0.1:5173/template/thiep-cuoi-66/preview) | Thu Phương / Minh Hải, 28/11/2026. Nguồn ghi âm 22/10, lịch tra cứu là 20/10. Thông tin ghi 16h, timeline ghi lễ thành hôn 11h; bìa không in giờ. |
| CL72 | Tên chạy ngang, ảnh treo trong khung giấy ngà | Vén hai màn giấy dọc | [Mở preview](http://127.0.0.1:5173/template/thiep-cuoi-72/preview) | Hiểu Quyên / Tuấn Tú, 29/11/2026. Nguồn ghi âm 11/10 năm Bính Ngọ; lịch tra cứu là 21/10. Ngày và thứ Chủ Nhật nhất quán. |
| CL95 | Chữ serif và ngày lớn, dải ảnh noir | Màn giấy thu vào tâm | [Mở preview](http://127.0.0.1:5173/template/thiep-cuoi-95/preview) | BẢO NGỌC / GIA HUY. Mở đầu ghi 29/11/2026; phần tiệc mừng lễ thành hôn và lịch ghi 30/11/2026. Bìa theo 30/11/2026. Các phần nhà trai/nhà gái vẫn giữ ngày riêng trong nguồn. |
| CL64 | Ảnh rừng phía trên, lá thư kem phía dưới | Hai cánh rừng trượt ngang | [Mở preview](http://127.0.0.1:5173/template/thiep-cuoi-64/preview) | Phần đầu có Anh Dũng / Minh Trang; phần nội dung dùng Mạnh Dũng / Minh Trang. Bìa dùng tên đầy đủ ở nội dung: Mạnh Dũng / Minh Trang, 28/11/2026. Âm lịch nguồn 22/10, lịch tra cứu 20/10. |
| CL94 | Cửa sổ vòm, cột tên trên nền than và khung bạc | Mở trang từ cạnh phải | [Mở preview](http://127.0.0.1:5173/template/thiep-cuoi-94/preview) | Diễm My / Minh Quân, 30/11/2026. Hai sự kiện cùng ngày; thứ Hai đúng. Âm lịch nguồn 17/10 khác lịch tra cứu 22/10. Viết hoa tên trên bìa bằng CSS, không sửa chuỗi nguồn. |
| CL45 | Ảnh trắng đen trong khung mảnh, tên đầy đủ | Rút tờ ảnh lên trên | [Mở preview](http://127.0.0.1:5173/template/mau-den-trang/preview) | Vuong Bao Anh / Nguyen Vu Ky, giữ cách viết không dấu của nguồn. Welcome Dinner 27/03/2027; Wedding Day 28/03/2027. Bìa chọn Wedding Day, không coi hai sự kiện này là lỗi. |

Tất cả chênh lệch trên chỉ được ghi nhận. **Không sửa ngày, thứ, âm lịch, tên hoặc nội dung bên trong thiệp**. CL07 dùng dữ liệu lịch của mẫu vì không có một dòng ngày lễ thành hôn riêng rõ ràng hơn. Âm lịch 22/4 ghi trong CL06 được giữ nguyên; chưa xác nhận độc lập phần âm lịch của năm 2050 trong đợt này.

Đối chiếu âm lịch: [18/09/2025](https://xskt.com.vn/lich-am-van-nien/ngay/18-9-2025), [28/11/2026](https://xskt.com.vn/lich-am-van-nien/ngay/28-11-2026), [29/11/2026](https://amlichvn.net/ngay/2026-11-29/), [30/11/2026](https://amlichvn.net/ngay/2026-11-30/). Thứ dương lịch được kiểm tra bằng `Intl.DateTimeFormat`, múi giờ Việt Nam.

## Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| Render từng mẫu | Đạt 9/9 ở 320×844, 390×844 và 1440×1000; xem các file `*-audit.json`. |
| Tên khách | Cả chín mẫu có “Trân trọng kính mời”, mặc định “Quý khách”; thử chuỗi “Gia đình Anh Nguyễn Hoàng Minh và Chị Trần Thùy Dương”, không tràn ở cả ba kích thước. |
| Font | Font Quartet Serif tự lưu hỗ trợ tiếng Việt; đã đợi font và ảnh bìa tải xong trước khi chụp. |
| Nút mở | Đủ tối thiểu 44px; chữ/nút không đè mặt. Đã thử Enter, Space, chuột và chạm qua CDP, phân bố trên các mẫu. |
| Không tự mở | Cả chín mẫu vẫn đóng khi chờ và khi URL có `open=true`; demo `play=true` cũng đợi người xem. Không dùng con trỏ hay thao tác bấm mô phỏng trong sản phẩm. |
| Hiệu ứng và giảm chuyển động | 18/18 ca: chín bình thường, chín giảm chuyển động. Bình thường khoảng 1,06–1,21 giây; giảm chuyển động khoảng 0,20–0,35 giây, gồm cả chuẩn bị nội dung. |
| Sau khi mở | Bìa đã ẩn, panel tạm đã xóa, trạng thái chờ đã gỡ, nội dung không inert, opacity 1, filter none, focus không nằm trong bìa ẩn. Xem `interactions.json`. |
| Lóe trắng và mờ dư | Đã xem ảnh ở khoảng 250ms, 550ms và sau mở của từng mẫu; không thấy khung trắng toàn màn hình hoặc lớp phủ/mờ dư trong các ảnh kiểm tra. Phần đầu nội dung được chuẩn bị trước khi giấy rời đi. |
| Demo tự cuộn | 9/9 luồng qua trang preview thật: không cuộn trước hoặc trong lúc mở; bắt đầu sau sự kiện hoàn tất khoảng 150–161ms. Có timestamp trong `demo-flow.json`. |
| Ảnh | Dùng ảnh nguồn đã có trong dự án, ưu tiên các bản đã được làm sạch. Đã xem vùng cắt mobile/desktop, giữ các gương mặt trong khung, không để chữ/nút lên mặt. CL45 cắt vùng ảnh bằng CSS để chữ LOVE có sẵn ở phần dưới ảnh không xuất hiện trên bìa và thumbnail. CL95 đã điều chỉnh điểm neo ảnh để giữ đủ hai gương mặt trong dải ảnh ngang. |
| Kho mẫu | Chín thumbnail chụp từ bìa thật; URL ảnh và preview đều trả 200. Đã kiểm tra kho CL07 desktop và CL45 mobile bằng mã chuẩn CL-007, CL-045. |
| Danh mục và DB | Chỉ chín hàng danh mục đổi các trường bìa. Migration V7 cập nhật đúng chín thumbnail trong PostgreSQL cục bộ; không sửa thiệp người dùng hoặc lịch sử Flyway thủ công. |
| Build/lint | Build thành công. Lint không lỗi; 7 cảnh báo cũ ngoài phạm vi này. Build còn cảnh báo chunk lớn. |
| Graphify | Đã cập nhật graph và HTML: 1713 node, 3924 cạnh. Còn cảnh báo encoding `.gitignore` có sẵn. |

## Tệp xem trực tiếp

- [Ảnh tổng hợp chín bìa](covers-overview.jpg)
- [Tên khách dài trên mobile 320px](long-names-overview.jpg)
- [Các khung hình khi mở](opening-frames.jpg)
- [Kho mẫu desktop — CL07](gallery-CL07.jpg)
- [Kho mẫu mobile — CL45](gallery-CL45.jpg)

## Nguồn tham khảo và giới hạn

Đã mở [Trao Thiệp](https://traothiep.vn/mau-thiep/thiep-tot-nghiep) để tham khảo cấu trúc bộ sưu tập và cách diễn đạt chuyển động giấy. [Invella](https://invella.vn/templates) không truy cập được bằng công cụ. [HappyWeddingDay](https://happyweddingday.vn/) chỉ trả về màn hình đang tải, chưa xem được bố cục hoàn chỉnh. Thiết kế dựa chủ yếu trên thiệp gốc và các tài nguyên trong dự án; không sao chép mẫu hoặc đưa nội dung ngoài thiệp cưới vào bìa.

Kiểm tra thực hiện trên Chrome tại máy phát triển, chưa kiểm tra Safari/iPhone/Android thật. Ảnh theo các thời điểm lấy mẫu không bảo đảm bắt được mọi khung hình trên mọi GPU. Các chuỗi khách dài hơn ca thử và các màn hình quá thấp chưa được kiểm thử đầy đủ. Không chạy lại toàn bộ chức năng RSVP/quà mừng/thanh toán bên trong vì không thay đổi chúng.

Các link `127.0.0.1:5173` **chỉ mở trên máy đang chạy dự án**, chưa phải link chia sẻ cho điện thoại hay máy khác. Chưa xuất bản lên hosting.
