# Ngôn ngữ thiết kế từ ảnh tham chiếu Lovea

Nguồn: ảnh người dùng gửi lại ngày 03/12/2026. Mục đích: ghi lại các đặc điểm thị giác cần giữ khi triển khai. Đây là phân tích ảnh tĩnh; không xác nhận font gốc, mã màu chính xác, kích thước CSS, chuyển động hoặc hành vi của một website đang chạy.

## 1. Tính cách thị giác

Trang mang tinh thần thiệp cưới trang trọng và lãng mạn: giấy kem, mực đỏ rượu vang, hoa thật, vải lụa và ánh sáng ấm. Bố cục có nhịp của một trang tạp chí cưới: đoạn lớn dẫn cảm xúc, nhóm nhỏ giải thích và những khung sản phẩm cụ thể giúp người xem quyết định.

Độ sang đến từ sự nhất quán của chất liệu, ánh sáng, kiểu chữ và bố cục. Những vùng chức năng vẫn đơn giản: nút dễ nhận biết, icon nét mảnh và nội dung ngắn.

## 2. Màu và vật liệu

- Nền chính là trắng ngà/kem pha hồng rất nhẹ; các vùng tiếp nối mềm, ít cảm giác bị chia thành những khối màu riêng biệt.
- Đỏ rượu vang xuất hiện ở logo, tiêu đề, CTA và một số mảng lớn có chủ đích: phong bì, thẻ giá nổi bật và footer.
- Hình ảnh mang các màu phụ cùng nhiệt độ: champagne, hồng phấn, hoa ivory, nâu gỗ và ánh vàng dịu. Màu phụ nằm chủ yếu trong ảnh, không biến thành một bảng icon nhiều màu.
- Hoa, giấy và vải có vai trò tạo không gian ở mép ảnh, chân vùng hoặc cạnh thiết bị. Vùng chữ giữ bề mặt sáng, yên và đủ tương phản.
- Token triển khai đã đề xuất ở DESIGN.md; không ghi các mã đó như kết quả lấy mẫu trực tiếp từ ảnh.

## 3. Phân cấp chữ

- Wordmark và tiêu đề dùng serif có tương phản nét; H1 và CTA cuối có chữ nghiêng, tạo cảm giác lời mời cá nhân.
- Heading các vùng ngắn, đỏ sẫm, đậm tương đối so với phần mô tả; chúng tạo trục đọc thống nhất từ đầu đến cuối.
- Nội dung, menu, nhãn nút và mô tả tính năng dùng sans-serif gọn. Chữ trang trí dành cho các màn hình thiệp minh họa, không lan sang toàn bộ nội dung website.
- Bản ảnh thu nhỏ có chữ nhỏ và mật độ cao; khi triển khai vẫn giữ body 16px và hỗ trợ đọc trên điện thoại. Không giảm cỡ chữ để ép tỷ lệ toàn trang giống ảnh.

## 4. Nhịp bố cục và khoảng cách

- Hero và banner CTA cuối tràn ngang; phần lớn nội dung ở giữa dùng cùng trục container. Trong ảnh tham chiếu, lề nội dung vào khoảng 7–8% bề ngang; đây là ước lượng quan sát, không phải thông số bắt buộc cho mọi viewport.
- Hero tạo một điểm nhìn chính ở cụm thiết bị và phong bì bên phải, cân bằng bằng khối chữ/CTA bên trái. Không có nhiều hình ngang sức cạnh tranh trong cùng viewport.
- Các nhóm thông tin có mật độ tương đối gọn: tiêu đề gắn với nội dung ngay bên dưới; khoảng nghỉ giữa nhóm lớn hơn khoảng cách trong nhóm.
- Bố cục đổi nhịp: giới thiệu + chỉ số, bốn mẫu, lợi ích + editor, dải icon + media, quy trình, giá và ba cột trợ giúp. Không lặp cùng một lưới card ở mọi vùng.
- Phản hồi, cẩm nang và FAQ tạo một hàng ba cột gần cuối; chia chúng thành ba section rất cao sẽ làm mất nhịp của ảnh tham chiếu.

## 5. Hình ảnh và chiều sâu

- Hero là một cảnh tĩnh vật cưới: thiết bị, phong bì đỏ, hoa và vải cùng ánh sáng, phối cảnh và mặt phẳng đặt đồ. Cần sự đồng nhất này khi ghép tài nguyên.
- Tablet là vật thể chính; điện thoại là lớp phụ ở phía trước, phong bì/hoa neo ở phần đáy. Thiết bị chồng lớp có kiểm soát và bóng đổ có hướng.
- Screenshot trong thiết bị phải đọc được như sản phẩm thật. Không tạo cả hình thiết bị, chữ trên thiệp và nút tương tác thành một ảnh AI nguyên khối.
- Hình vòm ở phần giới thiệu là một điểm nhấn riêng; các thumbnail còn lại dùng hình chữ nhật bo góc vừa phải. Không biến toàn bộ hình ảnh thành vòm hoặc blob.
- Ảnh người giữ nước da tự nhiên, trang phục và hoa trong tông ấm; tránh pha các ảnh quá lạnh, quá rực hoặc khác ánh sáng vào cùng cụm thiết bị.
- CTA cuối dùng cảnh ngang và khoảng trống dành cho chữ; không cắt cưỡng bức ảnh dọc đến mất mặt để lấy đúng tỷ lệ banner.

## 6. Chi tiết thành phần

| Thành phần | Đặc điểm cần kế thừa |
|---|---|
| Header | Dải sáng mỏng, logo bên trái, menu cân giữa, hai mức hành động bên phải; không capsule kính nổi |
| CTA | Pill gọn, đỏ sẫm, chữ sáng, mũi tên nhỏ; CTA phụ nền sáng có viền và cùng chiều cao |
| Card | Nền giấy/hồng rất nhạt, viền nhẹ, bo vừa; màu và nội dung phân cấp thay cho bóng lớn |
| Icon | Outline một màu đỏ rượu vang, nét thống nhất; không phối emoji, icon đặc và icon gradient |
| Bộ sưu tập | Ảnh chiếm phần chính, tên thông tin gọn, điều khiển không che nội dung; bìa thật cần được đặt vừa khung |
| Thẻ giá | Một thẻ đỏ tạo trọng tâm, hai thẻ sáng giữ nền; không tự tạo dữ liệu gói để giống ảnh |
| FAQ | Hàng nhỏ gọn, đường viền mảnh, câu hỏi rõ và dấu mở ở mép phải |
| Footer | Mảng đỏ đậm kết trang; chữ sáng, cột link gọn, logo và thông tin liên hệ có căn cứ |

## 7. Chuyển động chưa thể suy ra từ ảnh

Ảnh cho thấy hình nút phát, mũi tên và dấu accordion; không cho biết video có tự phát, slider có tự chạy hay section có animation. Khi triển khai, dùng quy tắc đã đề xuất: khách chủ động mở, hover/focus nhẹ, không tự xoay carousel và hỗ trợ reduced motion. Không mô tả đây là chuyển động đã quan sát từ trang gốc.

## 8. Checklist giữ đúng phong cách

1. Bỏ logo đi vẫn nhận ra giấy kem, mực đỏ, serif và ánh sáng cưới ấm.
2. Cụm hero có một điểm nhìn chính; chữ và CTA không tranh chỗ với gương mặt.
3. Nội dung nằm trên cùng trục container; có nhóm gọn và vùng nghỉ, không khoảng trống lớn vô cớ.
4. Ảnh thiết bị/editor là sản phẩm thật; ánh sáng và phối cảnh của phần trang trí đồng nhất.
5. Độ đậm, màu và cỡ chữ tạo phân cấp rõ; không dùng một font chữ cưới cho mọi nhãn.
6. Mobile giữ cảm giác và thứ tự quyết định; không thu nhỏ cả bố cục desktop thành một ảnh.
7. Các con số, giá, review và tên/ngày trong mẫu lấy từ dữ liệu hợp lệ, không học theo nội dung minh họa.
8. Màu nền và serif chỉ là một phần của hệ thiết kế; nhịp bố cục, vật liệu ảnh và chi tiết tương tác phải được đối chiếu cùng lúc.
