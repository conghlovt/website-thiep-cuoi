# Phân tích trang giới thiệu Lovea

Ngày: 03/12/2026. Chỉ phân tích/tài liệu theo lựa chọn của người dùng. Không thay đổi trang đang chạy.

## 1. Bằng chứng đã xem

- Ảnh tham chiếu do người dùng gửi: layout dài, nền kem, mực đỏ rượu vang, serif nghiêng, thiết bị bên phải hero; phản hồi/cẩm nang/FAQ ở cùng hàng gần cuối.
- Render thật `/` tại 1440×1000 và 390×844: `evidence/home-1440-top.jpg`, `evidence/home-390-top.jpg`, cùng ảnh toàn trang. Trang hiện có 12 section trong main, chiều cao khoảng 10.809px/16.936px theo hai viewport lúc chụp; đây là phép đo hiện trạng, không phải mục tiêu chiều dài mới.
- Đã bấm logo từ `/bang-gia`: về `/`, H1 là “Làm thiệp cưới online miễn phí”. Logo/wordmark/alt vẫn là CineLove.
- Không tràn ngang toàn trang ở hai viewport đã xem. Sau khi cuộn hết trang mobile và chờ decode, 34/34 phần tử ảnh trong main tải được; những ảnh chưa tải trong ảnh chụp đầu là lazy-load, không kết luận là ảnh hỏng.
- Đã mở ảnh hero cũ ở kích thước gốc: vẫn thấy chữ CineLove trong nền; hai màn hình cũng không mô tả đúng mẫu CL42 mà vùng hero mở khi click.
- Đã xem bốn bìa CL122, CL66, CL74, CL149 và ảnh gốc sạch CL122 đề xuất trong `media-plan.md`. Không phát hiện logo CineLove bằng quan sát ở các ảnh lựa chọn này; hồ sơ quyền quảng bá ảnh là kiểm tra riêng, chưa có bằng chứng pháp lý trong repo được xác minh.

## 2. Bố cục mục tiêu — đủ phần như ảnh, không sao chép dữ liệu minh họa

| Vùng | Trong ảnh tham chiếu | Đề xuất cho Lovea | Mobile / hành vi |
|---|---|---|---|
| R01 | Header Lovea + menu + đăng nhập/CTA | Dải nền giấy, logo Lovea → `/`; Trang chủ, Về Lovea, Mẫu thiệp, Bảng giá, Hỗ trợ | Logo + CTA + menu; đích tài khoản hiện tại gọi “Thiệp của tôi” |
| R02 | Hero chữ trái, thiết bị phải, ba lợi ích | H1 “Tạo thiệp cưới online đẹp, kể câu chuyện tình yêu theo cách của bạn”; mô tả ngắn; hai CTA; mockup CL122 thật | Chữ/CTA trước, thiết bị sau; ba lợi ích gọn, không video nền |
| R03 | Lovea là gì? + ảnh + 3 chỉ số | Giới thiệu ngắn; 157 mẫu lấy động; hai ô phi số “Tùy chỉnh nội dung”, “Chia sẻ bằng đường dẫn” khi chưa có thống kê | Một cột; số không tự đếm chạy |
| R04 | Bộ sưu tập 4 mẫu có nút play | CL122, CL66, CL74, CL149 từ danh mục; ảnh đúng preview; “Xem mẫu” thay play nếu chỉ mở preview | Scroll-snap, không auto-rotate; giữ trọn bìa dọc |
| R05 | 6 lý do bên trái, editor + CTA bên phải | Sáu lợi ích: gửi link, giảm in ấn, cập nhật thông tin, RSVP, lưu kỷ niệm, cá nhân hóa; ảnh editor thật + “Thử thiết kế” | Sáu mục 2 cột nếu đủ chỗ; editor nằm sau lợi ích |
| R06 | 8 tính năng + media hiệu ứng mở | Album, video kỷ niệm, lịch cưới, RSVP, bản đồ, QR mừng cưới, lời chúc, nhạc nền; xác nhận chức năng trước quảng bá; video V01 hoặc preview CL122 | Lưới 2×4; một trình phát chủ động |
| R07 | Quy trình 4 bước | Chọn mẫu → Cá nhân hóa → Xem trước → Xuất bản & chia sẻ | Danh sách theo bước; không thêm bước vào luồng ứng dụng chỉ để khớp minh họa |
| R08 | 3 thẻ giá: miễn phí/cao cấp/đối tác | 3 thẻ cùng bố cục nhưng dùng Free/Basic/Premium: 0/199.000/299.000đ theo cấu hình | Xếp dọc; Basic là lựa chọn phổ biến theo cấu hình, không tự gắn khuyến mãi |
| R09 | Khách hàng nói về Lovea | Chỉ dùng đánh giá có chứng cứ; trước mắt đặt khối “Trải nghiệm thiệp mẫu” ở đúng vị trí nếu chưa có dữ liệu đáng tin | Không giả tên/avatar/rating |
| R10 | 3 bài cẩm nang | Chọn bài thật: cách ghi nội dung, lập danh sách khách mời, đổi mẫu giữ thông tin; ảnh đúng đề tài | Các bài đọc dọc, đích `/huong-dan` hoặc bài thật nếu route tồn tại |
| R11 | FAQ accordion | 5 câu về thiệp online, gói miễn phí, kinh nghiệm thiết kế, sửa sau xuất bản, hỗ trợ; trả lời dựa chức năng đã xác nhận | Disclosure bàn phím; không bắt buộc chỉ mở một câu |
| R12 | CTA ảnh cưới ngang cuối trang | “Tình yêu của bạn xứng đáng với lời mời thật đặc biệt”; CTA kho mẫu/preview; ưu tiên ảnh ngang mới hoặc nền giấy đỏ | Chữ trên nền riêng; không cắt ảnh dọc cho đủ banner |
| R13 | Footer đỏ đậm, link/social | Logo/giới thiệu, sản phẩm, hướng dẫn, pháp lý, liên hệ thật; không bịa email Lovea hoặc tài khoản mạng xã hội | 2 cột rồi xếp dọc; link về đầu trang có nhãn |

R09/R10/R11 chia một hàng ba cột ở desktop như ảnh; không phải ba dải dài tách biệt. R05 và R06 là các nhóm có cấu trúc bất đối xứng, tránh biến toàn trang thành một chuỗi card giống nhau.

## 3. Nhận định Impeccable theo mức ưu tiên

| ID | Mức | Phát hiện có bằng chứng | Quyết định |
|---|---|---|---|
| UI-01 | P1 | Header/H1/footer đang ghi CineLove; logo đã về `/` | Đổi bộ mặt công khai sang Lovea, không đổi dữ liệu/mã nguồn thiệp |
| UI-02 | P1 | `hero-phones-clean.png` còn chữ CineLove và mismatch với click mở CL42 | Thay bằng màn hình chụp CL122, mockup thiết bị độc lập |
| UI-03 | P1 | CTA “Đăng nhập” hiện dẫn `/pages`, chưa phải một luồng xác thực | Giữ đích hiện có nhưng đổi nhãn hoặc chỉ dùng đăng nhập khi chức năng thật được xác nhận |
| UI-04 | P1 | Ảnh tham chiếu có 200+/50.000+/4,9 và tier Đối tác, không trùng dữ liệu dự án | Dùng count động, nguồn giá hiện có, trust fallback không số |
| UI-05 | P2 | Trang cũ có nhiều dải lớn và khoảng cách dài; khác mật độ ảnh tham chiếu | Gom nội dung theo 13 vùng, giữ ba cột cuối desktop và khoảng thở đủ đọc |
| UI-06 | P2 | Hero float và các bộ xoay nội dung dùng timer; CSS giảm motion không tự dừng timer JavaScript | Trang mới không auto-carousel; motion có chủ ý, tắt logic tự chuyển ở reduced motion |
| UI-07 | P2 | Băng coverflow 3D và hover pan làm bìa chuyển động, khó đọc tên mẫu | Bốn thẻ đứng yên, giữ trọn ảnh, thao tác cuộn/nút chủ động |
| UI-08 | P2 | Video YouTube có title CineLove, chưa xác minh chủ kênh/nội dung/quyền dùng cho Lovea | Đề xuất quay lại V02 từ editor thật, chưa có thì dùng screenshot + link editor |
| UI-09 | P2 | Nguồn review trong HomePage là dữ liệu tĩnh, link Google/Facebook chung | Không coi là bằng chứng rating Lovea; cần dữ liệu xác minh hoặc fallback product demo |
| UI-10 | P3 | Không thấy một số vùng như giới thiệu/CTA cuối đúng ảnh tham chiếu | Thêm vùng theo spec trong lần triển khai, chưa thêm code ở đợt này |

Đây là đánh giá có phạm vi, không phải kiểm định WCAG toàn ứng dụng. Chưa chạy screen reader, bàn phím toàn bộ hiện trạng, tốc độ mạng giả lập hoặc gửi dữ liệu RSVP/editor end-to-end.

## 4. Quyết định và phương án đã cân nhắc

### D1 — Trang đích là `/`

Chọn tái cấu trúc HomePage hiện có thay vì tạo route `/about` rồi đổi logo đến đó. Logo trên website marketing hợp lý khi trở về trang chủ; bằng chứng route hiện tại cũng đã vậy. “Về Lovea” dùng anchor `#ve-lovea`, không tạo trang kể lịch sử thương hiệu khi chưa có nội dung.

### D2 — Kế thừa bố cục ảnh, thay dữ liệu minh họa bằng dữ liệu thật

Chọn nền giấy kem/đỏ rượu vang và bố cục thiết bị theo ảnh. Không tổ chức một vòng chọn phong cách mới: người dùng đã cung cấp ảnh và xác nhận cách hiểu này. Các con số/giá/khách hàng trong ảnh là minh họa, không tự trở thành thông tin sản phẩm.

### D3 — Mockup có màn hình thật thay ảnh hero vẽ nguyên khối

Ưu tiên HTML/CSS để dựng thiết bị, ghép bìa/ảnh editor thật. Ảnh AI chỉ có thể bổ sung vật liệu trang trí không chữ nếu được sản xuất sau. Ảnh raster chứa nguyên UI/CTA bị loại vì khó đọc, không responsive và dễ sai dữ liệu.

### D4 — Media phục vụ minh chứng sản phẩm

Chọn hai video ngắn: mở thiệp CL122 và chỉnh sửa một thiệp trong editor. Không dùng ba clip `video-bg` sẵn có làm hero chỉ vì có sẵn: chúng là nền thiệp, không chứng minh được thao tác thiết kế. Không hotlink một video cưới stock để người xem hiểu nhầm đó là khách hàng Lovea.

### D5 — Hệ thiết kế scoped

Giữ nguyên root PRODUCT/DESIGN đang phục vụ admin. Tạo PRODUCT.md và DESIGN.md trong frontend, ghi rõ trạng thái đề xuất. CSS tương lai giới hạn trong lớp marketing để không thay font/màu của editor và thiệp khách.

## 5. Nguồn kỹ thuật đã đối chiếu

- [Định dạng DESIGN.md](https://raw.githubusercontent.com/google-labs-code/design.md/main/docs/spec.md): token YAML và mô tả cùng một tài liệu; dùng 8 phần chuẩn theo playbook Impeccable.
- [MDN video](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video): dùng poster, controls và preload; không dùng autoplay cho video minh chứng trong đề xuất.
- [WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): chuẩn hóa tương phản 4,5:1 cho chữ thường, 3:1 cho chữ lớn.
- [Metadata Noto Serif Display](https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifdisplay/METADATA.pb): có normal/italic và subset Vietnamese; các file subset tương ứng đã tìm thấy trong repo.
- URL GitHub dạng thư mục font không truy cập được qua công cụ web; đã dùng file metadata raw chính chủ thay thế. Không lấy video/ảnh ngoài để bổ sung trong đợt này.

## 6. Trạng thái cần có trước khi xuất bản

Không cản việc hoàn tất tài liệu, nhưng phải đóng trước khi xuất bản media tương ứng: vector logo Lovea chuẩn; quyền dùng ảnh quảng bá; video V01/V02; ảnh editor; thông tin liên hệ thật; bằng chứng đánh giá/số khách nếu muốn hiển thị. Tất cả đều có fallback trong spec, không ghi “đã sẵn sàng xuất bản”.
