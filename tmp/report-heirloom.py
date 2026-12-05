from pathlib import Path
r=Path('specs/068-twelve-source-matched-covers')
rows=[
(35,'Trắng đỏ tươi, tên lớn và khung ảnh ngang','Tách ba mép bản in','Mai Thu Trang & Nguyễn Hoàng Minh','25/12/2025','Ngày đầu và ngày lễ khớp; nguồn ghi thứ Tư nhưng ngày dương lịch này là thứ Năm.'),
(81,'Thư ảnh vườn trên giấy ngà, nền xanh tự nhiên','Nâng thư ảnh lên','Quỳnh Anh & Hoàng Bách','28/11/2026','Ngày khớp. Nguồn ghi 10/10 âm lịch năm Bính Ngọ.'),
(106,'Khung đỏ rượu vát góc trên giấy be, ảnh trong xe cưới','Gập cả tờ thư theo mép trên','Ammy & Jonh','28/11/2026','Ngày nguồn viết bằng tiếng Anh November 28, 2026. Giữ chính tả Jonh trong nguồn, không tự đổi thành John.'),
(74,'Nếp giấy lệch, ảnh đứng và tên xếp dọc','Lật tờ giấy quanh mép phải','Lê Yến Kim & Nguyễn Hoàng Minh','28/11/2026','Đầu thiệp 28/12/2026; phần wedding information ghi 28 tháng11 năm 2026. Dùng ngày buổi lễ; nguồn ghi 22/10 âm lịch.'),
(71,'Khối đen trắng, ảnh studio và tên kèm biệt danh','Tách bản in thành hai nửa trên dưới','Ngọc Anh (Nury) & Quốc Huy (Ken)','29/11/2026','Đầu ghi khoảng 28–29/11; hai tiệc đều ghi 28/11, lễ thành hôn ghi 29/11/2026. Nguồn gọi lễ là thứ Ba nhưng ngày này là Chủ nhật. Giữ nguyên nội dung bên trong.'),
(93,'Dải tên đỏ trên giấy ngà, ảnh không gian tối','Vén hai cánh ảnh như rèm','Lê Mai Anh & Trần Tuấn Kiệt','28/11/2026','Ngày khớp; tên đầy đủ từ hồ sơ từng người. Nguồn ghi 22/10 âm lịch.'),
(90,'Ảnh hoàng hôn lớn trên giấy nâu hồng','Tách chéo hai mảng bản ảnh','Thùy Dương & Anh Khoa','28/11/2026','Ngày khớp. Nguồn ghi 16/10 âm lịch ở lễ và hai tiệc.'),
(86,'Chân dung tách nền trên giấy ngà olive','Trượt cả bản in sang phải','Ngân Hà & Minh Đức','29/11/2026','Đầu chỉ ghi 29/11, năm 2026 lấy từ lễ thành hôn. Nguồn ghi 16/10 âm lịch.'),
(165,'Tên lớn, chỉ vàng đồng và ảnh ngang','Vén cả tờ thư vàng','Mei Tiểu Mai & Mạn Tiểu Mạn','20/05/2050','Giữ năm mẫu 2050. Nguồn ghi thứ Bảy nhưng ngày này là thứ Sáu; không sửa dữ liệu trong thiệp.'),
(51,'Ảnh studio đỏ bên trái, tên đầy đủ bên phải','Mở chéo hai phần bản in đỏ','Trần Thị Phương Anh & Vu Quang Huy','19/09/2026','CL051 được ánh xạ tới phong-bi-do theo hồ sơ batch036. Đầu và tiệc mừng ghi 20/09; lễ thành hôn ghi 19/09 nên bìa dùng 19/09. Nguồn ghi Chủ nhật cho 19/09 nhưng ngày này là thứ Bảy. Giữ chính tả Vu không dấu như hồ sơ nguồn.'),
(128,'Khung ảnh góc vát màu đồng trên giấy trắng','Mở mép khung bản in theo đường chéo','Lê Bạch Mai & Đặng Hồng Đức','04/06/2028','Lịch ở phần Time, node TvhFDaX9It, chọn 2028-06-04; cuối thiệp ở RSVP ghi 2050.05.20. Ưu tiên lịch trong thông tin buổi lễ, giữ cả hai giá trị gốc trong nội dung.'),
(136,'Ảnh studio, chuỗi ngọc trai gốc và chữ màu đồng olive','Hạ cả tờ thư xuống','Lan Anh & Anh Đức','29/01/2027','Lễ thành hôn ghi 29/01/2027, nhưng gọi là Chủ nhật; ngày này là thứ Sáu. Lịch đầu chọn 31/01/2027, lịch đếm ngược cuối chọn 30/06/2028; tiệc riêng ghi 25/01/2027. Bìa dùng ngày lễ thành hôn.')]
s='''# Bàn giao 12 bìa theo màu và dữ liệu thiệp gốc

Đã triển khai trong dự án cục bộ; chưa xuất bản lên máy chủ. Chỉ thay bìa, chuyển động mở, thumbnail và trường liên quan trong danh mục của 12 mã. Cấu hình thiệp gốc giữ nguyên theo kiểm tra hash. CL51 dùng slug phong-bi-do, không tạo hoặc thay bằng thiep-cuoi-51.

| Mẫu / demo | Bìa | Hiệu ứng | Tên | Ngày lễ |
| --- | --- | --- | --- | --- |
'''
for n,design,motion,names,date,note in rows:
 slug='phong-bi-do' if n==51 else f'thiep-cuoi-{n}';s+=f'| [CL{n}](http://127.0.0.1:5173/template/{slug}/preview?play=true) | {design} | {motion} | {names} | {date} |\n'
s+='\n## Khác biệt dữ liệu\n\n'+'\n'.join(f'- **CL{n}:** {note}' for n,design,motion,names,date,note in rows)
s+='''

Bìa chỉ ghi ngày dương lịch; không tự sửa thứ, giờ, âm lịch hoặc năm tương lai trong nội dung thiệp. Các thứ dương lịch được kiểm tra bằng Python datetime. Chưa xác minh toàn bộ phép đổi ngày âm; các mẫu có cùng ngày 28/11/2026 đang ghi ngày âm khác nhau (CL81 10/10, CL71 11/10, CL74/93 22/10, CL90 16/10). Báo cáo giữ các giá trị này làm dữ liệu nguồn, không coi chúng là ngày đã xác thực. source-audit.json lưu node, tên, ngày chữ, lịch và bảng màu nguồn để đối chiếu.

## Kiểm tra

- Xem 12 bản gốc trong Chrome với giảm chuyển động để lấy đúng màu đã hiện rõ, tránh đối chiếu ảnh ở giữa chuyển mờ. originals-contact.jpg là ảnh tổng hợp nguồn.
- Mobile 390×844, desktop 1440×900 và desktop reduced motion: bìa chờ thao tác, mở một lần, không con trỏ giả, không cuộn sớm; Enter/Space luân phiên và focus chuyển vào nội dung.
- Ngày bìa được kiểm tra theo giá trị kỳ vọng của từng nguồn, gồm ngày tiếng Anh CL106 và lịch buổi lễ CL128. Ngày/nút từ 16px, nút tối thiểu 44px; kiểm tra chữ không tràn.
- Lấy trạng thái phần đầu ở 0/50/180/400ms sau mở: không bật cl-opening-hero lần nữa, các lớp đã chuẩn bị giữ opacity 1. Chỉ chuẩn bị phần đầu; giữ hiệu ứng cuộn phía dưới.
- Chụp và xem khung hình 180/450/1050ms trong quá trình mở ở mobile/desktop. Chuyển động mang theo bản in hoàn chỉnh, không tách hết ảnh rồi để lại tấm nền trắng.
- Xem bìa render để kiểm tra mặt, chữ và nút. Sửa vùng cắt CL35, khoảng cách tên/khung CL128, tiêu đề CL71/136 sau vòng đầu. Chuẩn hóa khoảng trắng và biệt danh chỉ trên bìa mới, không sửa tên nguồn.
- Thumbnail chụp sau khi ảnh/font và lớp tải hoàn tất. Hai danh mục frontend/backend đồng bộ đúng 12 dòng; các dòng khác và 12 cấu hình gốc giữ nguyên (scope-verification.json).
- Build frontend và Graphify được kiểm tra sau lần sửa cuối. Cảnh báo chunk lớn của bundle và cảnh báo mã hóa cp1252 trong frontend/.gitignore được giữ nguyên ngoài phạm vi.

Bằng chứng: manual-open-verification.json, desktop-normal.json, desktop-reduced.json, catalog-verification.json, verification-summary.json, screenshots/, contact-sheet.jpg và motion-contact-*.jpg.

Giới hạn: Chrome mô phỏng kích thước, chưa kiểm tra thiết bị thật hoặc Safari. Chưa cập nhật cơ sở dữ liệu backend đang chạy; đã cập nhật hai tệp danh mục nguồn. Link demo và ảnh báo cáo cần máy chạy frontend ở cổng 5173.

## Tham khảo

Đã truy cập [Trao Thiệp](https://traothiep.vn/mau-thiep/thiep-tot-nghiep), tham khảo ý tưởng chuyển động theo tầng giấy và cấu trúc bìa, không dùng nội dung tốt nghiệp. [Invella](https://invella.vn/templates) không truy cập được qua công cụ; [HappyWeddingDay](https://happyweddingday.vn/) chỉ trả trạng thái đang tải. Không nhận là đã xem đầy đủ thiết kế hai trang này. Ảnh, tên và màu dùng cho từng mẫu đều dựa trên thiệp gốc trong dự án.
'''
(r/'report.md').write_text(s,encoding='utf8')
