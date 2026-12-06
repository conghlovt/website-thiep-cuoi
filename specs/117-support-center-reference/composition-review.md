# Đối chiếu bố cục trang hỗ trợ Lovea

Nguồn: master prompt đính kèm `e302f0bf-33e1-4d58-87d0-501e86907d06`, bố cục tham chiếu 1024×1536; source `SupportPage`, các component `support/*` và `lovea-support-reference.css`. **Ảnh tham chiếu inline không có bản raster cục bộ**, vì vậy không có pixel-diff/overlay hợp lệ với ảnh gốc và không tuyên bố giống 100%.

## Chín vùng, giữ nguyên thứ tự

Cột tham chiếu chép tọa độ gần đúng do prompt cung cấp. Cột render lấy từ lượt chụp cuối trong `browser-checks/renders.json` ở chiều rộng 1024px, làm tròn đến pixel; đây là tọa độ trang thật, không phải giá trị hard-code. Header nằm chồng trong Hero, nên hai hệ tọa độ không tách Header/Hero giống nhau.

| Vùng | Y tham chiếu / cao (px) | Bố cục triển khai và render 1024px |
|---|---|---|
| 01 — Header | 0–44 / 44 | Header dùng chung, overlay Hero; logo điều hướng trang chủ, Hỗ trợ active, giữ luồng tài khoản hiện có. Không thêm menu Trang chủ. |
| 02 — Hero | 44–286 / 242 | Y0–298, cao khoảng 298px, gồm vùng dưới header. Cột chữ 45%, tổ hợp ảnh bên phải, tìm kiếm HTML; nền nhung, ảnh/phong thư/hoa và lớp lụa riêng. |
| 03 — Chủ đề | 286–486 / 200 | Y298–533, cao khoảng 235px. Năm card cùng hàng trên desktop; bốn chủ đề lọc bài viết, Gói dịch vụ dẫn đến bảng giá thực tế. |
| 04 — Quy trình | 486–730 / 244 | Y533–799, cao khoảng 266px. Cột giới thiệu khoảng 24% ở 1024px, tab/panel ở phần còn lại; đủ bốn bước, ảnh sản phẩm riêng và khung thiết bị CSS. |
| 05 — Bài viết | 730–1055 / 325 | Y799–1169, cao khoảng 370px. Năm bài hiện có, thumbnail riêng, nhãn/thời gian đọc và link vào hướng dẫn; loading/empty/error là trạng thái thật. |
| 06 — FAQ | 1055–1214 / 159 | Y1169–1343, cao 174px. Tiêu đề/minh họa bên trái, năm hàng accordion bên phải; mặc định đóng, chữ và vùng thao tác đủ lớn. |
| 07 — Tài khoản/chính sách | 1214–1277 / 63 | Y1343–1411, cao khoảng 68px. Icon outline, nội dung và nút đến `/phap-ly`; xuống hàng ở màn hình nhỏ. |
| 08 — Final CTA | 1277–1398 / 121 | Y1411–1556, cao 145px. Nền Ivory/Champagne, hoa/lụa ở mép; chữ HTML ở giữa, hai CTA đến kho mẫu và đăng ký. |
| 09 — Footer | 1398–1536 / 138 | Sau CTA đến cuối trang khoảng Y1556–1734, cao 178px (suy ra từ tổng chiều cao, không có phép đo footer riêng trong `regions`). Footer Burgundy dùng chung; năm nhóm trên desktop, thu cột trên tablet/mobile. |

Render 1024px đi qua ba lượt **2470 → 2148 → 1734px**, giảm tổng cộng **736px**. Bản cuối vẫn cao hơn mốc tham chiếu 1536px khoảng **198px**. Các chênh lệch chiều cao gần đúng còn lại: Hero gồm header +12px; chủ đề +35px; quy trình +22px; bài viết +45px; FAQ +15px; policy +5px; CTA +24px; footer khoảng +40px. Đây là so sánh số đo với các mốc gần đúng của prompt, không phải sai số pixel đo trên ảnh gốc.

Theo `verdict-final.md`, sau T052 cả **F1 — nhịp dọc 1024** và **F2 — phone che caption** đều **resolved**; disposition **ship chỉ trong phạm vi hai finding này**. Nhịp cuối giữ chín vùng đúng thứ tự, chữ và CTA đọc được, không còn phần kéo dài làm mất bố cục như hai lượt trước. Không còn F1 mở trong phạm vi review đó; chênh lệch 198px vẫn được công khai và không được diễn giải thành đạt pixel-perfect, đã kiểm lại mọi hành vi hoặc đã triển khai production.

## Nhận diện và lớp hình

- Dùng token riêng của trang: Dark `#2f060b`, Wine `#80051f`, Heading `#790b22`, Champagne `#f3d8ad`, Ivory `#fdf6ed`, footer `#4d0914`; serif nghiêng Lovea Display cho tiêu đề, Inter cho nội dung tiếng Việt.
- Container 86%, tối đa 1280px; canh lề giữa Hero, topic, quy trình, bài viết, FAQ và footer. Cấu trúc trang được giới hạn bởi `.lovea-support-page`; shell chung chỉ đổi kiểu trong phạm vi trang này.
- Hero tái sử dụng ảnh tổ hợp sạch hơn thay vì tách riêng mọi vật thể trong tham chiếu. Hoa, phong thư, ảnh và ruy băng nằm trong cùng raster; chuyển động không thể độc lập cho từng vật thể. Chữ và điều khiển vẫn là HTML.
- Final CTA tái sử dụng nền hoa/lụa có sẵn và crop stationery mobile; vị trí từng bông hoa không trùng tuyệt đối bản tham chiếu. FAQ dùng ảnh tĩnh trang trí, không thêm UI giả.

## Responsive và chuyển động

Desktop giữ hai cột Hero/quy trình, năm chủ đề và năm bài. Dưới 900px, chủ đề chuyển ba cột, quy trình/FAQ xếp lại; dưới 768px, Hero đặt ảnh dưới chữ, chủ đề hai cột với card cuối tràn hai cột, tab quy trình cuộn ngang. Bài viết về một cột dưới 480px. Mobile giữ input 16px và các điều khiển chính tối thiểu 44px; không thu nhỏ nguyên bản desktop.

Parallax chỉ dịch nền/tổ hợp Hero nhẹ theo chuột, dừng khi Hero ngoài viewport hoặc tab trình duyệt ẩn. Reveal chạy một lần khi phần tử vào màn hình; nội dung mặc định vẫn hiện khi JavaScript/chuyển động không sẵn sàng. Hover card, chuyển panel và mở FAQ dùng transform/opacity; `prefers-reduced-motion` tắt parallax và các animation chính. Không cuộn cưỡng bức toàn trang, không tự chuyển bước.

Tab hỗ trợ ArrowLeft/Right/Home/End, kích hoạt theo focus; panel giữ chiều cao theo panel cao nhất, panel không chọn bị inert và ẩn khỏi cây truy cập. Bằng chứng render cuối bốn bước ở **1440px** ghi cùng chiều cao **261,4375px** trong `renders.json`; không suy ra chiều cao panel ở 1024px hoặc mọi viewport từ con số này. Caption đã được đưa ra dưới wrapper cụm thiết bị, đọc đủ ở cả bốn bước và không bị phone che; F2 được chấm **resolved** trong `verdict-final.md`.

## Bằng chứng và phạm vi kết luận

`browser-checks/after/support-{1024,1440,1920,768,390,360}.png` và `renders.json` ghi sáu kích thước, một H1, không ảnh lỗi/fallback ở lượt chụp. Chỉ số overflow bằng 0 trên mobile, âm 15px trên desktop có scrollbar, không có tràn ngang dương trong phép đo này. Bốn ảnh `support-process-{1,2,3,4}.png` ghi các trạng thái quy trình. Đây là bằng chứng render của dự án, không phải kiểm thử pixel với ảnh tham chiếu hoặc kiểm chứng Safari/thiết bị thật.

`browser-checks/extras.json` ghi **12/12** kiểm tra bổ sung đạt, gồm loading thật, parallax chỉ di chuyển trang trí, dừng ngoài viewport, reduced-motion tắt parallax/reveal mà vẫn dùng được tab/FAQ, metadata và bốn route không đổi geometry/style sau khi CSS hỗ trợ tải. Đây là phạm vi kiểm tra được ghi lại, không suy rộng thành bảo đảm mọi trình duyệt hoặc mọi trạng thái.

Tài liệu này đối chiếu composition và giới hạn hình ảnh. Kết quả tương tác, hiệu năng, regression, build và trạng thái cục bộ/đã xuất bản được ghi trong báo cáo nghiệm thu riêng; không suy diễn đạt Core Web Vitals hoặc sẵn sàng production từ screenshot.
