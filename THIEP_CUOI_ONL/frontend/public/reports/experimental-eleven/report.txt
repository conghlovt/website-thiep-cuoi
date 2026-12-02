# 11 bìa thiệp phá cách

Đã hoàn thành CL157, CL40, CL08, CL22, CL29, CL70, CL107, CL78, CL148, CL133 và CL162. Mỗi bìa có vùng khách mời, chữ “Trân trọng kính mời”, tên mặc định “Quý khách” và nút “Mở thiệp”. Các vùng khách không bị đặt cùng một chỗ trên mọi mẫu: có dải đầu trang, cuống vé, nhãn giấy, cột tem và thẻ người nhận giữa mặt thư.

**Cục bộ, chưa xuất bản.** Link trong báo cáo chỉ mở trên máy đang chạy dự án tại cổng 5173.

## Thiết kế, hiệu ứng và đối chiếu nội dung

| Mã mẫu | Thiết kế bìa | Hiệu ứng mở | Demo | Khác biệt dữ liệu nguồn |
|---|---|---|---|---|
| CL157 | Ảnh núi toàn khổ, dải người nhận ở đầu, giấy gập góc | Bóc ảnh theo đường chéo | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-157/preview?play=true) | Bìa lấy Mỹ Tiểu Mỹ / Mãn Tiểu Nhãn theo phần BRIDE/GROOM; header viết Mãn Tiểu Mãn. Ngày 29/05/2026. Nguồn ghi Thứ Bảy và âm 22/4, đối chiếu là Thứ Sáu và 13/4. Dòng đầu ghi 16h, thông tin buổi lễ ghi 12h; bìa không in giờ. |
| CL40 | Lịch gập, ngày xếp dọc, ảnh studio và kẹp giấy hình học | Gập trang lịch lên trên | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-40/preview?play=true) | Đặng Phương Nga / Hoàng Long, 12/12/2026. Header rút gọn Phương Nga. Thứ Bảy đúng; nguồn ghi âm 1/11, đối chiếu là 4/11. |
| CL08 | Ảnh cắt nền có sẵn trên hai mảng giấy đỏ/kem | Bóc góc giấy từ cạnh phải | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-8/preview?play=true) | Minh Thư / Hoàng Nam, 20/05/2025. Có một dòng “Cô dâu: Mai Anh” nằm lệch ra ngoài canvas; bìa theo tên Minh Thư hiển thị chính. Nguồn ghi Thứ Bảy và âm 28/4; đối chiếu là Thứ Ba và 23/4. |
| CL22 | Vé phim chocolate, ảnh trái và cột khách mời bên phải | Tách cuống vé khỏi ảnh | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-22/preview?play=true) | Yến Trang / Mạnh Hải, 20/08/2025. Header có “Mạnh Hài”; bìa lấy tên “Mạnh Hải” trong phần giới thiệu chú rể. Thứ Tư đúng; âm nguồn 16/7 khác 27/6 nhuận theo lịch đối chiếu. |
| CL29 | Poster chữ nghiêng xanh biển, lớp giấy màu cát, không ảnh | Poster lướt sang bên | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-29/preview?play=true) | Giữ đúng thứ tự tên Minh Châu / Huyền Anh, 20/09/2025. Các phần nguồn ghi âm 2/8 và 8/8, không thống nhất với nhau và khác 29/7 theo lịch đối chiếu. Thứ Bảy đúng. |
| CL70 | Zine đường phố, hai ảnh, tên lớn và nhãn giấy chéo | Tách hai mảng poster chéo | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-70/preview?play=true) | Lan Hương / Quang Thịnh, 29/11/2026. Giữ ngày từ dòng “16:00 / 29.11.2026”. Không phát hiện tên hoặc ngày khác trong những phần đối chiếu. |
| CL107 | Tạp chí vintage, thẻ người nhận cạnh khung ảnh | Lật bìa từ gáy phải | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-107/preview?play=true) | Minh Tuệ / Hải Anh, 28/11/2026. Nguồn ghi âm 22/10, đối chiếu là 20/10. Thông tin ghi 12h, timeline lễ cưới ghi 12h30; bìa không in giờ. |
| CL78 | Khung tem hồng/lavender, cột tên và cột người nhận | Thả tờ tem xuống | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-78/preview?play=true) | Mai Quỳnh Anh / Hà Anh Tuấn, 29/11/2026. Thứ Chủ Nhật đúng; âm nguồn 16/10 khác 21/10 theo đối chiếu. Giữ đầy đủ khoảng trắng trong tên, không nối các dòng thành một từ. |
| CL148 | Mặt thư xanh rêu, tên người nhận ở giữa, dải ảnh ở dưới | Mở hai nắp thư | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-148/preview?play=true) | Bìa theo phần tên nghi lễ: Ngọc Anh / Văn Đức. Header ghi Ngọc Anh / Mạnh Đức. Ngày 29/12/2026; nguồn ghi Chủ Nhật, âm 10/10, đối chiếu là Thứ Ba, âm 21/11. |
| CL133 | Poster chữ đỏ lớn và giấy kem nghiêng, không ảnh | Mở khe giữa bản in | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-133/preview?play=true) | Mai Tiểu Hà / Trần Văn Đức theo tên đầy đủ; header rút gọn “Trần Đức & Tiểu Hà”. Giữ 20/05/2050. Nguồn ghi Thứ Bảy, thực tế là Thứ Sáu. |
| CL162 | Giấy champagne ba cánh, ảnh buổi tiệc, người nhận phía trên | Ba cánh giấy tách mở | [Xem](http://127.0.0.1:5173/template/thiep-cuoi-162/preview?play=true) | Mei Tiểu Mai / Mạn Tiểu Mạn theo phần giới thiệu; header dùng phiên âm Mei Xiaomei / Man Xiaoman. Giữ 20/05/2050 và các mốc tương lai bên trong. Nguồn ghi Thứ Bảy, thực tế là Thứ Sáu. |

Những khác biệt trên chỉ được ghi nhận. **Không sửa dữ liệu hoặc nội dung bên trong bất kỳ thiệp nào.** SHA-256 của 11 file config nguồn trước/sau được dùng để xác minh việc giữ nguyên. Riêng âm lịch 22/4 được ghi trong CL133 và CL162 chưa được đối chiếu độc lập cho năm 2050; không tự sửa hoặc suy diễn từ lịch Trung Quốc.

Nguồn đối chiếu: [lịch 2026 của Cục Thống kê](https://www.nso.gov.vn/wp-content/uploads/2025/12/LICH_bao-cao_dan-toc-2026.pdf), [tháng 12/2026](https://amlich.org/xem-lich/2026/12), [20/05/2025](https://amlich.vn/xem-ngay-tot-xau-20-05-2025), [20/08/2025](https://xskt.com.vn/lich-am-van-nien/ngay/20-8-2025), [20/09/2025](https://xskt.com.vn/lich-am-van-nien/ngay/20-9-2025), [28/11/2026](https://xskt.com.vn/lich-am-van-nien/ngay/28-11-2026), [29/11/2026](https://amlichvn.net/ngay/2026-11-29/), [29/12/2026](https://amlich.vn/lich-am-duong-thang-12-2026). Thứ dương lịch được tính thêm bằng `Intl.DateTimeFormat` ở múi giờ Việt Nam.

## Ảnh và tên khách

Ưu tiên các ảnh nguồn đã có trong dự án. Không dùng ảnh AI. CL08 dùng đúng ảnh cắt nền có sẵn, giữ viền gốc của hình. CL29 và CL133 chuyển trọng tâm sang chữ vì ảnh có watermark rõ; không đưa các ảnh đó lên bìa hoặc thumbnail. CL148 đổi sang ảnh cùng cặp đôi có vị trí hai gương mặt phù hợp dải ảnh ngang, kiểm tra lại cằm và trán. CL162 dùng bố cục giấy đặc ở đầu để phần chữ có sẵn ở mép trên ảnh không xuất hiện trên bìa.

Tên khách nhận qua tham số `khach`, `guest` hoặc `to`, gồm cả tham số trên trang preview cha. Ví dụ [CL157 với tên riêng](http://127.0.0.1:5173/template/thiep-cuoi-157/preview?play=true&khach=Anh%20Minh%20%26%20Ch%E1%BB%8B%20Lan). Giữ cập nhật qua `v5:data`. Dùng `textContent` cho tên để không chèn HTML từ tham số.

## Kiểm tra thực tế

| Hạng mục | Kết quả |
|---|---|
| Render | 11/11 mẫu ở 320×844, 390×844 và 1440×1000. 33 ca không tràn chữ; font và ảnh bìa đã tải xong trước khi chụp. |
| Tên khách dài | Đã thử “Gia đình Anh Nguyễn Hoàng Minh và Chị Trần Thùy Dương” trên cả ba kích thước; vùng khách hiển thị đủ, chữ không nhỏ hơn 16px. |
| Font | Quartet Serif tự lưu hỗ trợ tiếng Việt; kiểm tra font tải thành công và xem bản render. CL78 dùng cách đọc dòng theo nội dung hiển thị để giữ khoảng trắng tên gốc. |
| Nút mở | Tối thiểu 44px. Đã thử Enter, Space, chuột, chạm bằng đầu vào thật của Chrome qua CDP. Không đặt chữ hoặc nút lên mặt. |
| Chỉ mở khi có thao tác | Bìa vẫn đóng khi URL có `open=true`, khi đợi trên trang, và ở demo `play=true`. Sản phẩm không dùng con trỏ hoặc cú bấm mô phỏng. |
| Chuyển động | 22/22 ca qua kiểm tra: 11 bình thường, 11 giảm chuyển động. Đã chụp lúc khoảng 250ms, 550ms và sau mở để kiểm tra nội dung xuất hiện bên dưới. |
| Kết thúc mở | Đã ẩn bìa, xóa panel tạm, gỡ trạng thái chờ, nội dung hết inert, opacity 1, filter none; focus không còn trong bìa đã ẩn. Không thấy màn trắng toàn trang hoặc lớp mờ dư trong các khung hình lấy mẫu. |
| Demo cuộn | 11/11 luồng qua trang preview thật: chưa cuộn trước khi mở; bắt đầu cuộn sau sự kiện hoàn tất khoảng 156–170ms, không cuộn sớm. |
| Kho mẫu | Chụp 11 thumbnail từ bìa thật, sau khi ảnh/font tải xong. Đồng bộ frontend/backend; kiểm tra gallery CL157 desktop và CL148 mobile, ảnh mới tải đúng. 11 URL ảnh và 11 link preview trả 200. |
| Dữ liệu | Chỉ 11 hàng danh mục đổi các trường bìa và link preview có phiên bản, không sửa 146 hàng khác. Migration V8 cập nhật 11 thumbnail/preview trong PostgreSQL cục bộ, không chỉnh lịch sử Flyway thủ công hoặc thiệp người dùng. |
| Build và lint | Build thành công; lint không lỗi, còn 7 cảnh báo cũ ngoài phạm vi này. Build còn cảnh báo chunk lớn. |
| Graphify | Đã cập nhật graph mã nguồn và xuất HTML. Giữ nguyên cảnh báo encoding `.gitignore` có sẵn. |

Kho giữ 157 mẫu, trong đó 138 mẫu có bìa/hiệu ứng mở và 19 mẫu chưa có bìa theo bộ lọc frontend.

## Tệp xem trực tiếp

- [Ảnh tổng hợp 11 bìa](covers-overview.jpg)
- [Tên khách dài trên màn hình 320px](long-names-overview.jpg)
- [Khung hình lúc mở và sau mở](opening-frames.jpg)
- [Kho mẫu CL157 trên desktop](gallery-CL157.jpg)
- [Kho mẫu CL148 trên mobile](gallery-CL148.jpg)

Các số đo chi tiết nằm trong `mobile-audit.json`, `narrow-audit.json`, `desktop-audit.json`, `interactions.json`, `demo-flow.json`, `gallery-verification.json`. Bản gốc đã render có các ảnh `*-source.jpg` và `*-ceremony.jpg`; bản thiết kế nằm trong `design.md`.

## Giới hạn và trạng thái

Kiểm tra bằng Chrome tại máy phát triển; chưa thử Safari/iPhone hoặc Android thật. Ảnh theo thời điểm lấy mẫu không chứng nhận được mọi khung hình trên mọi thiết bị/GPU. Chưa kiểm thử mọi độ dài tên, màn hình quá thấp hoặc mọi chức năng RSVP/quà mừng bên trong vì không thay đổi chúng. Các watermark/chữ gốc còn trong nội dung bên trong vẫn được giữ nguyên theo phạm vi chỉ sửa bìa.

Đã tham chiếu bộ bìa hiện có và thiệp gốc trước khi thiết kế. Các nguồn tham khảo bên ngoài được xem ở các đợt trước; không sao chép bố cục hoặc đưa nội dung tốt nghiệp/sự kiện vào thiệp cưới.

**Chưa xuất bản lên hosting.** `127.0.0.1:5173` chỉ dùng trên máy chạy dự án, chưa phải link chia sẻ cho điện thoại hoặc máy khác.
