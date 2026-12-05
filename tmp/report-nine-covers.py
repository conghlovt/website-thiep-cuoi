from pathlib import Path
from PIL import Image,ImageDraw
r=Path('specs/065-nine-atelier-covers')
(r/'report.md').write_text('''# Bàn giao chín bìa thiệp

Đã cập nhật bìa và hiệu ứng mở trong dự án. Nội dung gốc trong cấu hình/HTML không sửa. Ảnh đại diện render thật đã cập nhật cho cả danh mục frontend và backend (chưa triển khai lên máy chủ).

| Mẫu | Thiết kế và điểm nhấn | Hiệu ứng | Tên trên bìa | Ngày lễ và lưu ý |
| --- | --- | --- | --- | --- |
| CL149 | Ảnh studio lớn, dải giấy đỏ rượu, tên dưới ảnh | Tấm ảnh và giấy trượt sang phải | Ngọc Nhi & Quang Hải | 29/12/2026; tiệc chung vui riêng là 28/12 |
| CL151 | Khung ảnh olive với hai tên đặt hai đầu | Hai cánh giấy trượt ngang | Như Quỳnh & Hải Đăng | 29/12/2026; đầu thiệp 26/12, tiệc chung vui 28/12 |
| CL131 | Chữ lớn trên nền đỏ, ảnh đứng phụ bên phải | Hai mảng bản in tách lên và xuống | Bích Nguyệt & Mạnh Tuấn | 28/12/2026, khớp phần đầu |
| CL132 | Ảnh đồng cỏ chiếm phần lớn bìa, chân giấy trắng và dải xanh vàng | Ảnh mở rộng từ khung | Minh Châu & Bảo Đức | 20/05/2050; giữ năm mẫu 2050 |
| CL137 | Tên xếp dọc bên ảnh vườn, nền giấy sáng | Hai mảng tách chéo nhẹ | Trần Thu Hà & Lê Hồng Đức | 20/05/2050; giữ năm mẫu 2050 |
| CL146 | Tên phía trên, ảnh studio ngang và giấy xanh ngà | Tấm giấy nâng lên | Ngọc Oanh & Văn Mạnh | 29/12/2026, khớp phần đầu |
| CL130 | Ảnh studio nghiêng nhẹ trong viền đỏ kép | Hai phần bản in tách dọc | Mei Tiểu Mai & Mạn Tiểu Mạn | 28/12/2026; đầu thiệp ghi 20/12/2026; giữ tên phiên âm đang có ở hồ sơ từng người |
| CL142 | Ảnh vườn tràn mép trên chân giấy nâu | Bìa kéo lên theo mép ảnh | Hải Anh & Văn Mạnh | 30/01/2027; đầu thiệp và tiệc chung vui ghi 29/01 |
| CL152 | Ảnh biệt thự trên nền xanh rừng, tên cân giữa phía trên | Mở hai cánh theo chiều sâu | Ngọc Anh & Hoàng Đức | 20/05/2050; hai phần thông tin tiệc cùng ngày; giữ năm mẫu 2050 |

## Demo cục bộ

Các link cần máy đang chạy frontend tại localhost:5173.

'''+'\n'.join(f'- [CL{n}](http://localhost:5173/template/thiep-cuoi-{n}/preview?play=true)' for n in [149,151,131,132,137,146,130,142,152])+'''

## Kiểm tra

- Chrome mô phỏng điện thoại 390×844: click/chạm thật qua CDP, đủ 9 mẫu; bìa chờ thao tác, không con trỏ mô phỏng, không cuộn khi đóng, một sự kiện mở và cuộn sau mở.
- Chrome desktop 1440×900: đủ 9 mẫu, cùng các điều kiện trên; kiểm tra vùng nội dung không display:none, visibility:hidden, opacity thấp hoặc filter mờ sau mở.
- Chrome desktop reduced motion: đủ 9 mẫu mở bằng Enter; chuyển cảnh 160ms, không chuyển động lớn. Nội dung rõ và cuộn sau mở.
- Kiểm tra kho mẫu 390px và 1280px: 18/18 lượt dùng đúng preview.jpg mới, ảnh tải được, có trong bộ lọc có hiệu ứng mở và không có trong bộ lọc không hiệu ứng.
- Xem ảnh render trên desktop/mobile, sửa tỷ lệ bìa để tránh cắt người, sửa riêng vùng cắt CL130 để giữ cả hai gương mặt. Đã xem contact sheet và ảnh CL130 sau sửa. Thumbnail lấy từ bìa render thật, chờ lớp tải biến mất.
- npm run build thành công. Còn cảnh báo dung lượng chunk trên 500kB từ cấu trúc bundle chung.
- Graphify đã cập nhật và xuất lại graph.html. CLI cảnh báo frontend/.gitignore dùng cp1252; không thay file ngoài phạm vi.

Đây là kiểm tra Chrome bằng kích thước mô phỏng, chưa kiểm tra trên thiết bị iPhone/Android thật hoặc Safari. Chưa xác minh kho dữ liệu của backend đang chạy; đã đồng bộ hai tệp dữ liệu nguồn trong dự án.

## Đối chiếu dữ liệu

Ngày bìa lấy từ các node ở phần lễ thành hôn, không lấy ngày mở đầu nếu khác. CL130 dùng ngày trong đoạn thông tin địa điểm/thời gian cưới. Một số mẫu gốc có thứ hoặc ngày âm không khớp ngày dương lịch, gồm các năm 2050 và các đoạn CL131, CL130, CL142, CL146, CL149; bìa chỉ ghi ngày dương lịch, giữ nội dung bên trong theo yêu cầu. Không diễn giải các năm 2050 thành năm hiện tại.

## Tham khảo

Đã truy cập [Trao Thiệp](https://traothiep.vn/mau-thiep/thiep-tot-nghiep), tham khảo cách chuyển động đi theo cấu trúc giấy và mở các tầng thiệp; không dùng nội dung tốt nghiệp cho thiệp cưới. Invella trả lỗi không truy cập được, HappyWeddingDay chỉ trả màn hình đang tải, nên chưa dùng hai trang này làm bằng chứng thiết kế. Ảnh và bảng màu bìa lấy từ chín thiệp gốc trong dự án.

Tài liệu: spec.md, plan.md, tasks.md. Bằng chứng: screenshots/, contact-sheet.jpg, manual-open-verification.json, desktop-normal.json, desktop-reduced.json, catalog-verification.json.
''',encoding='utf8')
p=r/'tasks.md';p.write_text(p.read_text(encoding='utf8').replace('- [ ]','- [x]'),encoding='utf8')
out=Image.new('RGB',(1500,1350),'white');draw=ImageDraw.Draw(out)
for i,n in enumerate([149,151,131,132,137,146,130,142,152]):
 p=Path(f'THIEP_CUOI_ONL/frontend/public/images/covers/v5/CL{n}/preview.jpg');im=Image.open(p);im.thumbnail((360,410));x=(i%4)*375;y=(i//4)*450;out.paste(im,(x,y+25));draw.text((x+10,y+5),f'CL{n}',fill='black')
 target=Path(f'THIEP_CUOI_ONL/frontend/dist/images/covers/v5/CL{n}/preview.jpg')
 if target.parent.exists():target.write_bytes(p.read_bytes())
out.save(r/'contact-sheet.jpg')
