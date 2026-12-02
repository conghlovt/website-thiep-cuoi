# Rà soát tên khách mời trên các bìa mới

Đã kiểm tra **79 mẫu bìa mới**: 78 mẫu V5 và bìa sách CL83. Đã sửa **58 mẫu**, gồm 27 mẫu thiếu vùng khách mời, CL83 đang ẩn lời mời mặc định và 30 mẫu cần nới bố cục để tên dài dễ đọc trên điện thoại. 21 mẫu còn lại đã có vùng khách mời phù hợp và giữ nguyên bố cục.

Các mẫu được kiểm tra bằng Chrome thực tế ở **320×844, 390×844 và 1440×1000**. Cả ba lượt đều đạt 79/79 về việc có tên khách hiển thị; không phát hiện tràn chữ trong các chuỗi thử nghiệm. Tên dài dùng để thử: “Gia đình Anh Nguyễn Hoàng Minh và Chị Trần Thùy Dương”. Chữ tên khách V5 sau cập nhật nhỏ nhất 14,6px ở màn hình 320px trong ca này; CL83 được kiểm tra riêng ở mức 12px.

## Thay đổi

- Thêm hoặc chuyển vùng “Trân trọng kính mời” và tên khách xuống phần giấy phía dưới trên 57 bìa V5 cần sửa. Khu vực mới dùng khoảng riêng, không đặt lên gương mặt, tên cô dâu chú rể, ngày hoặc nút mở. CL122 dùng đỏ son và chữ kem; CL129 dùng giấy kem; CL153 dùng tờ giấy ngà hơi nghiêng.
- CL83 luôn hiện khách mời, kể cả lời mời mặc định. Điều chỉnh vùng chữ để tên dài xuống dòng, thêm lời mời rõ ràng và dùng nền đặc che chữ mặc định có sẵn trong ảnh bìa.
- V5 nhận tên từ `khach`, `guest`, `to`; đọc thêm tham số ở trang cha cùng nguồn để link preview của ứng dụng truyền được tên vào iframe. Chuẩn hóa Unicode NFC và khoảng trắng, dùng `textContent`. Sự kiện `v5:data` vẫn cập nhật khách mời và cho phép trả về “Quý khách” khi chuỗi rỗng.
- Giữ nguyên ảnh nguồn, vùng ảnh, tên cô dâu chú rể, ngày lễ và cấu hình chuyển động. So sánh 78 profile với bản chụp trước sửa: chỉ thêm cờ `recipientPanel` ở các profile cần sửa. Metadata danh mục trước/sau giống nhau khi bỏ qua hai trường ảnh đại diện.
- Chụp lại 58 ảnh đại diện từ bản render, đồng bộ danh mục frontend/backend. Thêm migration V6 và áp dụng SQL vào PostgreSQL cục bộ: cập nhật đúng 58 trường `thumbnail_url`; danh mục vẫn có 157 mẫu. Không sửa thiệp người dùng.
- Phạm vi lần này là 79 bìa mới. 39 bìa nguyên bản và 39 mẫu chưa có bìa không thuộc lượt rà soát này. CL135 vẫn thuộc danh sách đã gỡ ở đợt trước.

## Kiểm tra và bằng chứng

| Hạng mục | Kết quả |
|---|---|
| Render 79 mẫu trên ba kích thước | Đạt; dữ liệu trong `mobile-audit.json`, `narrow-audit.json`, `desktop-audit.json` |
| Tên mặc định, tên ngắn, tên dài trên V5 | Đạt; không tràn, không co tên dài xuống dưới 12px trong các ca thử |
| Tên riêng CL83 trên màn hình 320px | Đạt; tên đủ, xuống hai dòng, không che mặt hoặc nút mở |
| Tham số `khach`, `guest`, `to` | Đạt trên các mẫu đại diện; `interactions.json` ghi từng trường hợp |
| Tham số từ trang preview cha vào iframe | Đạt với CL122 và tên “Anh Minh & Chị Lan” |
| Enter, Space, chuột, chạm | Đạt trên nhóm đại diện V5; chạm thực qua CDP trên CL122 |
| Giảm chuyển động | Đạt trên các ca đại diện xen kẽ trong `interactions.json` |
| Kết thúc mở | 9 bìa V5 đại diện đã ẩn bìa, gỡ trạng thái chờ, không còn panel tạm, không giữ focus trong bìa đã ẩn; canvas hoạt động lại |
| Link preview và ảnh đại diện | 79 link preview và 58 URL ảnh trả HTTP 200, ảnh trả đúng kiểu nội dung |
| Kho mẫu đã render | CL122 desktop và CL83 mobile hiển thị đúng URL ảnh mới, ảnh tải thành công; `gallery-verification.json` |
| Build | `npm run build` thành công; còn cảnh báo kích thước chunk lớn |
| Lint | Không lỗi; 7 cảnh báo có sẵn ngoài các dòng sửa ở lượt này |
| Graphify | Đã extract mã nguồn và xuất HTML; 1711 node, 3923 cạnh. Có cảnh báo encoding `.gitignore` cũ |

Ảnh tổng hợp: [79 bìa](covers-overview.jpg), [trang 1](covers-overview-1.jpg), [trang 2](covers-overview-2.jpg), [trang 3](covers-overview-3.jpg), [trang 4](covers-overview-4.jpg).

Kho mẫu thực tế: [CL122 desktop](gallery-CL122.jpg), [CL83 mobile](gallery-CL83.jpg). Ảnh trước sửa nằm trong `before/`; ảnh sau sửa trong `after-mobile/`, `after-narrow/`, `after-desktop/`.

## Giới hạn và trạng thái

**Cục bộ, chưa xuất bản.** Các link `127.0.0.1:5173` chỉ dùng trên máy đang chạy dự án; không phải link chia sẻ cho thiết bị khác. Không kiểm tra Safari/iOS hoặc Android thật. Tên dài hơn chuỗi thử nghiệm, cửa sổ rất thấp và toàn bộ nội dung tương tác bên trong không được kiểm thử lại trong lượt này. CL83 được kiểm tra render và cá nhân hóa; không kiểm thử lại hiệu ứng sách bằng bàn phím trong lượt này. Không đo từng khung hình để chứng nhận tuyệt đối việc không lóe trắng hoặc thời điểm tự cuộn; logic mở và tự cuộn không thay đổi.

Ảnh nguồn được giữ nguyên. Ví dụ CL96 vẫn có chữ trong ảnh cũ; lượt này chỉ xử lý vùng khách mời, không làm sạch hoặc thay ảnh đó. Dữ liệu ngày/thứ/âm lịch bên trong được giữ nguyên, kể cả năm tương lai; không thực hiện một đợt đối chiếu lịch mới.

## Danh sách từng mẫu

| Mã mẫu | Thiết kế bìa | Hiệu ứng mở | Link demo cục bộ | Khác biệt dữ liệu |
|---|---|---|---|---|
| CL164 | Nới vùng tên dài | autumn (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-164/preview) | Giữ tên/ngày nguồn |
| CL49 | Nới vùng tên dài | doors (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-49/preview) | Giữ tên/ngày nguồn |
| CL03 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-3/preview) | Giữ tên/ngày nguồn |
| CL015 | Nới vùng tên dài | vellum (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-15/preview) | Giữ tên/ngày nguồn |
| CL75 | Nới vùng tên dài | ribbon (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-75/preview) | Giữ tên/ngày nguồn |
| CL87 | Nới vùng tên dài | tag (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-87/preview) | Giữ tên/ngày nguồn |
| CL96 | Nới vùng tên dài | diptych (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-96/preview) | Giữ tên/ngày nguồn |
| CL17 | Nới vùng tên dài | doors (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-17/preview) | Giữ tên/ngày nguồn |
| CL19 | Nới vùng tên dài | album (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-19/preview) | Giữ tên/ngày nguồn |
| CL60 | Nới vùng tên dài | blush-envelope (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-60/preview) | Giữ tên/ngày nguồn |
| CL52 | Nới vùng tên dài | rose-seal (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-52/preview) | Giữ tên/ngày nguồn |
| CL77 | Nới vùng tên dài | silver-vellum (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-77/preview) | Giữ tên/ngày nguồn |
| CL84 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-84/preview) | Giữ tên/ngày nguồn |
| CL39 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-39/preview) | Giữ tên/ngày nguồn |
| CL02 | Đã đủ, giữ bố cục | album (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-2/preview) | Giữ tên/ngày nguồn |
| CL01 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-1/preview) | Giữ tên/ngày nguồn |
| CL16 | Nới vùng tên dài | vellum (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-16/preview) | Giữ tên/ngày nguồn |
| CL23 | Đã đủ, giữ bố cục | album (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-23/preview) | Giữ tên/ngày nguồn |
| CL28 | Nới vùng tên dài | vellum (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-28/preview) | Giữ tên/ngày nguồn |
| CL30 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-30/preview) | Giữ tên/ngày nguồn |
| CL55 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-55/preview) | Giữ tên/ngày nguồn |
| CL20 | Đã đủ, giữ bố cục | album (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-20/preview) | Giữ tên/ngày nguồn |
| CL34 | Đã đủ, giữ bố cục | album (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-34/preview) | Giữ tên/ngày nguồn |
| CL09 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-9/preview) | Giữ tên/ngày nguồn |
| CL68 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-68/preview) | Giữ tên/ngày nguồn |
| CL103 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-103/preview) | Giữ tên/ngày nguồn |
| CL76 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-76/preview) | Giữ tên/ngày nguồn |
| CL80 | Đã đủ, giữ bố cục | album (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-80/preview) | Giữ tên/ngày nguồn |
| CL108 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-108/preview) | Giữ tên/ngày nguồn |
| CL105 | Nới vùng tên dài | vellum (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-105/preview) | Giữ tên/ngày nguồn |
| CL24 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-24/preview) | Giữ tên/ngày nguồn |
| CL54 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-54/preview) | Giữ tên/ngày nguồn |
| CL101 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-101/preview) | Giữ tên/ngày nguồn |
| CL79 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-79/preview) | Giữ tên/ngày nguồn |
| CL92 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-92/preview) | Giữ tên/ngày nguồn |
| CL91 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-91/preview) | Giữ tên/ngày nguồn |
| CL65 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-65/preview) | Giữ tên/ngày nguồn |
| CL59 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-59/preview) | Giữ tên/ngày nguồn |
| CL147 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-147/preview) | Giữ tên/ngày nguồn |
| CL160 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-160/preview) | Giữ tên/ngày nguồn |
| CL139 | Đã đủ, giữ bố cục | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-139/preview) | Giữ tên/ngày nguồn |
| CL140 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-140/preview) | Giữ tên/ngày nguồn |
| CL149 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-149/preview) | Giữ tên/ngày nguồn |
| CL151 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-151/preview) | Giữ tên/ngày nguồn |
| CL131 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-131/preview) | Giữ tên/ngày nguồn |
| CL132 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-132/preview) | Giữ tên/ngày nguồn |
| CL137 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-137/preview) | Giữ tên/ngày nguồn |
| CL146 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-146/preview) | Giữ tên/ngày nguồn |
| CL130 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-130/preview) | Giữ tên/ngày nguồn |
| CL142 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-142/preview) | Giữ tên/ngày nguồn |
| CL152 | Nới vùng tên dài | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-152/preview) | Giữ tên/ngày nguồn |
| CL46 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-46/preview) | Giữ tên/ngày nguồn |
| CL38 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-38/preview) | Giữ tên/ngày nguồn |
| CL36 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-36/preview) | Giữ tên/ngày nguồn |
| CL57 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-57/preview) | Giữ tên/ngày nguồn |
| CL11 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-11/preview) | Giữ tên/ngày nguồn |
| CL04 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-4/preview) | Giữ tên/ngày nguồn |
| CL14 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-14/preview) | Giữ tên/ngày nguồn |
| CL31 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-31/preview) | Giữ tên/ngày nguồn |
| CL18 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-18/preview) | Giữ tên/ngày nguồn |
| CL37 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-37/preview) | Giữ tên/ngày nguồn |
| CL32 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-32/preview) | Giữ tên/ngày nguồn |
| CL33 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-33/preview) | Giữ tên/ngày nguồn |
| CL35 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-35/preview) | Giữ tên/ngày nguồn |
| CL81 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-81/preview) | Giữ tên/ngày nguồn |
| CL106 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-106/preview) | Giữ tên/ngày nguồn |
| CL74 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-74/preview) | Giữ tên/ngày nguồn |
| CL71 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-71/preview) | Giữ tên/ngày nguồn |
| CL93 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-93/preview) | Giữ tên/ngày nguồn |
| CL90 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-90/preview) | Giữ tên/ngày nguồn |
| CL86 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-86/preview) | Giữ tên/ngày nguồn |
| CL165 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-165/preview) | Giữ tên/ngày nguồn |
| CL51 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/phong-bi-do/preview) | Giữ tên/ngày nguồn |
| CL128 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-128/preview) | Giữ tên/ngày nguồn |
| CL136 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-136/preview) | Giữ tên/ngày nguồn |
| CL122 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-122/preview) | Giữ tên/ngày nguồn |
| CL129 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-129/preview) | Giữ tên/ngày nguồn |
| CL153 | Thêm vùng khách mời | fold (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-153/preview) | Giữ tên/ngày nguồn |
| CL83 | Hiện lời mời mặc định, nới vùng tên | book (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/thiep-cuoi-83/preview) | Giữ tên/ngày nguồn |
