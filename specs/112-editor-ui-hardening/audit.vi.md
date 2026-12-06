# Rà soát chi tiết giao diện chỉnh sửa thiệp Lovea

Ngày05/12/2026. Trạng thái: sửa và kiểm tra cục bộ; chưa đẩy GitHub/xuất bản trong đợt này. Đối tượng chính `/editor-template/thiep-cuoi-122`, workspace `/editor/:pageId` và các hộp thoại. Giữ nhận diện Inter/Wine/giấy sáng trong DESIGN riêng của editor.

## Kết luận kỹ thuật

Các lỗi nằm ở bố trí của file input ẩn, đường đi giữa hai bảng compact, điều khiển thiếu semantics/vùng bấm, nhóm thao tác không thích ứng màn hình thấp và phản hồi bất đồng bộ chưa đầy đủ. Không cần thay thiết kế bên trong iframe để sửa các lỗi này.

Đã chạy Impeccable detector, xem render thực tế và kiểm tra độc lập accessibility/responsive. Đánh giá định tính sau sửa: accessibility3/4, performance3/4, theming3/4, responsive4/4, integrity3/4 =16/20. Điểm là đánh giá phạm vi shell đã kiểm tra, không phải chứng nhận WCAG hay benchmark toàn bộ sản phẩm.

| Hạng mục | Điểm | Kết luận |
|---|---|---|
| Accessibility |3/4| Điều khiển có tên, pressed state, bàn phím và vùng bấm; chưa kiểm tra screen reader/thiết bị vật lý đầy đủ |
| Performance |3/4| Giữ iframe qua tương tác, timer có cleanup, không thêm thư viện; chưa đo CPU/paint toàn bộ nội dung mẫu |
| Theming |3/4| Shell nhất quán Inter/Wine, input/focus/feedback theo nhận diện; font bên trong mẫu giữ riêng |
| Responsive |4/4|10 viewport và touch tổng hợp đạt, demo/dock và panel có đường thao tác đầy đủ |
| Implementation integrity |3/4| Loading/error/retry và phản hồi trung thực; còn7 warning lint có sẵn |
| Tổng |16/20| Tốt trong phạm vi đã kiểm chứng |

## Lỗi và cách xử lý

| ID | Mức | Bằng chứng trước sửa | Cách sửa / kiểm tra |
|---|---|---|---|
| UI01 | P1 | Desktop1440px có `scrollHeight8216px`; màn hình1200px cao8330px, xuất hiện scrollbar ngang và vùng trắng | File input `sr-only` có absolute positioning nhưng label không là containing block. Đặt `position:relative` tại label upload và root `w-full`; sau sửa root đúng kích thước viewport |
| UI02 | P1 | Mobile bấm “Đổi phông/màu”, căn khung, slot ảnh chỉ chọn node, bảng Thuộc tính vẫn ẩn | Tách `handleOpenNodeInspector` khỏi chọn node khi focus textarea; Enter/Space/chạm mở đúng inspector |
| UI03 | P1 | Checklist trong inspector chỉ đổi `leftTab`, trên mobile vẫn bị dialog inspector che | `handleOpenLibrary` đổi cả tool và bảng đang mở; kiểm tra cả6 shortcut |
| UI04 | P1 | Chọn layer, ảnh, bản đồ, QR, lịch bằng div click không dùng bàn phím được | Dùng nút native có tên; không lồng control tương tác; thêm tên cho nút ẩn/hiện layer và xóa tìm kiếm |
| UI05 | P1 | Shortcut phông/màu cao16,5px, swatch20px, nút ẩn layer rộng22px | Vùng bấm compact44px cho các action này, desktop36px; tên từng màu/ngữ cảnh có trong accessibility tree |
| UI06 | P2 | Các lựa chọn hiệu ứng, âm nhạc, font/căn lề, thiết bị preview chỉ có màu thể hiện lựa chọn | Bổ sung `aria-pressed`/`aria-expanded` và tên cho lựa chọn; giữ keyboard native |
| UI07 | P1 | Ô giờ lễ320px chỉ hiện `10:3`/`11:3` trước biểu tượng đồng hồ | Chuyển nhóm giờ sang một cột trong panel hẹp; đọc trọn10:30/11:30 |
| UI08 | P2 | Nhãn tải QR bị ép khoảng6 dòng cạnh ảnh80px | Preview QR wrap, vùng chữ đủ chiều rộng ở màn hình hẹp |
| UI09 | P1 | Demo320px có nút dừng vượt ra tớix342,88; màn hình thấp chỉ còn100–107px canvas | Nhóm thao tác wrap; nút tốc độ44px; khi thấp ẩn shortcut ảnh/hint trong lúc chạy, ngang thấp dùng hàng công cụ gọn. Sau sửa canvas205px ở320×568 và187px ở844×390; cả7 nút trong viewport và hit-test đạt |
| UI10 | P1 | Mạng lỗi/null document làm iframe opacity0, thông báo chuẩn bị tồn tại mãi | Tải chậm8s, timeout20s, lỗi cụ thể, Retry bằng bàn phím/chạm; dọn timer và giữ bản nháp. Chỉ retry mới thay iframe |
| UI11 | P1 | Sao chép báo thành công trước khi Clipboard promise hoàn thành | Await/catch; quyền bị từ chối có hướng dẫn chọn link sao chép thủ công; test cả thành công và từ chối |
| UI12 | P2 | Toast nằm dưới native dialog, không có live status và có thể che thao tác | Toast manual popover không lấy focus, `role=status`, `pointer-events:none`, giới hạn chiều rộng mobile |
| UI13 | P2 | Ảnh gốc cũng báo “Đã thay ảnh”; số nhạc giữ cứng; “Feed Preview” không rõ mở nguồn nào | Phân biệt ảnh mẫu/ảnh cá nhân, lấy số bài từ danh sách, đổi nhãn “Xem mẫu gốc” và giải thích đây là mẫu chưa chỉnh |
| UI14 | P2 | Thanh cỡ chữ tối đa96 nhưng nút tăng cho phép120 | Dùng cùng giới hạn120; giữ giá trị font và màu gốc của mẫu |
| UI15 | P2 | Form/tiêu đề và các action nhỏ thiếu nhịp, heading gợi ý sát nhau | Đồng nhất kích thước input, typography/heading, focus Wine, field-heading wrap, dialog actions44px; giảm màu/chuyển động trang trí trong thanh chạy thử |
| DATA01 | P1 | CL122 suy cô dâu đứng trước `&` thành chú rể; lấy16/12/2025 ở lịch đầu thay vì28/12/2026 ở thông tin lễ, rồi ghi vào bìa khi chưa sửa | Ưu tiên binding tên/vai/ngày lễ đã đối chiếu; không phát dữ liệu mặc định chưa được xác nhận vào bìa. Theo dõi các trường người dùng chủ động sửa; không tự di trú bản nháp cũ hoặc sửa ngày trong template gốc |

## Phần giữ nguyên

Iframe và document ổn định khi resize, mở/đóng bảng hoặc sửa nội dung thông thường. Không thay ảnh mẫu, node HTML gốc, font/animation gốc, engine mở bìa, backend, auth hoặc cơ chế đồng bộ/xuất bản. Metadata về trường đã cá nhân hóa phục vụ đồng bộ bìa, không sửa dữ liệu người dùng cũ tự động.

Các trạng thái lưu trên thiết bị, xác nhận máy chủ và snapshot xuất bản vẫn tách biệt. Bộ kiểm thử sử dụng API fixture; không tạo tài khoản hoặc xuất bản thiệp khách thật.

## Detector và ngoại lệ có chủ đích

Detector trước sửa trả212 mục:201 advisory và11 warning. Các warning font chủ yếu thuộc chuỗi Google Fonts/CSS chèn vào nội dung thiệp và cảnh báo “overused Inter”; bộ font này có chủ đích, DESIGN shell cũng quy định Inter. Không xóa font thiệp để làm sạch số cảnh báo. Advisory cỡ chữ/bán kính/màu trong TSX còn phản ánh utility di sản; kết luận responsive dùng computed geometry và render, không chỉ đếm chuỗi class.

## Bằng chứng và giới hạn

- Trước sửa: `browser-checks/before/`; sau sửa: `browser-checks/after/` và `after-edge/`.
- Responsive:117/117 kiểm tra mỗi engine trong `responsive-chrome.json` / `responsive-edge.json`, bao gồm10 viewport, công cụ cơ bản/nâng cao, AX names, Enter/Space, touch tổng hợp, reduced motion, tên dài, dock và demo.
- Hồi quy:53/53 mỗi engine trong `regression-chrome.json` / `regression-edge.json`, gồm503/401/offline/quota, local/cloud acknowledgement, snapshot xuất bản, clipboard và modal focus.
- Loading:9/9 Chrome trong `loading-recovery-chrome.json`: lỗi mạng, Enter/Space Retry, giữ document,8s chậm,20s timeout và hồi phục.
- Smoke template: CL1/66/157 tải thật, có ảnh và form, không overflow. Dữ liệu:47/47 Chrome trong `data-truth-results.json` trên CL122/66/157/1/20, gồm tên ghép, sửa/tải lại, ngày2029 và bảo toàn bản nháp cũ.
- Chưa kiểm tra Firefox, WebKit/Safari, thiết bị vật lý, bàn phím ảo iOS, consent tài khoản thật, giao dịch hoặc xuất bản production. Chưa benchmark CPU/paint toàn bộ157 nội dung thiệp; không tuyên bố đã audit mọi nội dung riêng của157 mẫu.

## Lệnh kiểm tra lại

Từ gốc workspace: `node specs/112-editor-ui-hardening/browser-checks/checks.cjs`, `node specs/112-editor-ui-hardening/browser-checks/regression.cjs`. Đặt `QA_BROWSER=edge` để kiểm tra Edge. Các harness dùng profile cô lập và đóng browser trong `finally`.

Từ `THIEP_CUOI_ONL/fe/web`: `npm run build`, `npm run lint`. Build/lint log và Graphify log nằm trong hồ sơ này. Lint có các cảnh báo React Compiler đã ghi trong log; cần đọc cùng exit code, không coi warning là build failure hoặc âm thầm bỏ kiểm tra.

## Khác biệt dữ liệu nguồn cần biết

CL122 có ngày28/12/2026 ở phần lễ nhưng lịch đầu tiên ghi16/12/2025. Dòng lễ gốc còn ghi CHỦ NHẬT, trong khi28/12/2026 là Thứ Hai. Editor ưu tiên ngày lễ được đối chiếu và hiển thị thứ tính theo ngày; không sửa dòng chữ, lịch hoặc âm lịch nguyên bản của mẫu. Các bản nháp cũ được giữ nguyên dữ liệu đã lưu để tránh ghi đè chỉnh sửa của khách; có thể cần đối chiếu thủ công nếu từng lưu dữ liệu suy đoán sai trước đợt này.
