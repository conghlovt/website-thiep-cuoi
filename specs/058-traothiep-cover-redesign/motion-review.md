# Motion review — vòng 1

> Kết luận hiện hành sau sửa: **ship** trong phạm vi motion desktop lấy mẫu. Xem verdict pass ở cuối tài liệu; phần vòng 1 dưới đây giữ lại lịch sử hai lỗi đã giải quyết.

**Disposition: fix.** Cần sửa nhịp bàn giao của CL02 và CL23 ở chế độ thường trước khi duyệt toàn bộ năm mẫu. CL39, CL01, CL16 và cả năm đường reduced-motion có thể giữ trong phạm vi bằng chứng desktop được cung cấp.

## continuity

- **CL39:** nắp tam giác thay đổi trước; giấy ảnh đi lên, túi đỏ đi xuống, sau đó nội dung thật hiện ra. Quan hệ lớp và hướng chuyển động đọc được qua filmstrip; không thấy đảo vị trí đột ngột ở các mẫu ảnh.
- **CL02:** bản in đi cùng hai cánh, đường chia giữa được giữ. Tuy nhiên khoảng mở chỉ lộ nền xanh đặc. `cl02-normal/frame-05.png` tại **666,66ms** gần như trống hoàn toàn; nội dung thật chỉ bắt đầu hiện ở ảnh sau. Cánh mở chưa giải thích trực tiếp việc đi vào thiệp.
- **CL01:** ảnh nâng/phóng nhẹ, phần ngày và lời mời rời xuống rồi mờ; ảnh biển giữ mối liên hệ với nội dung thật. Có chồng ảnh trong nhịp hòa chuyển nhưng không có khung mất nội dung hoàn toàn.
- **CL16:** viền giấy can đi lên khỏi ảnh cửa vòm, ảnh rõ hơn, tên dịch nhẹ rồi bàn giao. Chất giấy can khá kín đáo nhưng vẫn có dấu hiệu vật liệu. Tám cờ `mid-step` tại 539,995ms là các dòng tên và span con cùng dịch khoảng 19,93px trong đoạn animation có delay; filmstrip cho thấy chuyển tiếp theo cùng hướng, chưa có bằng chứng cú giật độc lập cần sửa.
- **CL23:** đai hồng được tháo trước, hai cánh mang bản in gập lệch nhịp rõ ràng. Nhưng `cl23-normal/frame-05.png` tại **906,66ms** là toàn màn hình màu hồng nhạt trống, trong khi fade của lớp phủ bắt đầu ở 1040ms. Đây là khoảng ngắt thị giác thực, đã kiểm tra ảnh riêng, không phải chỉ cảnh báo định danh DOM.

Các cờ `start-jump` (CL02: 71; CL23: 77) và `content-swap` được đối chiếu với ảnh đầu/filmstrip: bản in thay thế khớp hình nhìn thấy trước khi cánh chuyển động; không thấy cú đổi thiết kế tại lúc bắt đầu. Mỗi capture có một `end-jump` ở nút thứ bảy của body; ảnh settled cho thấy nút “Xem lại bìa” xuất hiện ngoài vùng nội dung. Có thể giữ phản hồi trạng thái này; nó không giải thích hoặc xóa lỗi nền trống ở giữa chuỗi.

## craft

Mỗi mẫu có một khoảnh khắc mở riêng từ cấu trúc giấy, không phải chuỗi reveal rải rác. Easing chính `cubic-bezier(0.22, 1, 0.36, 1)` cho hướng dừng tự nhiên. Tổng thời gian thường: CL39 1160ms, CL02 1000ms, CL01 1000ms, CL16 1080ms, CL23 1360ms. CL23 có lý do cho nhịp dài hơn nhờ đai rồi cánh, nhưng khoảng trống không tạo thêm ý nghĩa và khiến chuỗi dài cảm giác chờ. Nút mở và tên riêng rõ trong trạng thái đầu; không thấy lớp cánh tách khỏi bản in của mình.

## reduced_motion

Đã xem filmstrip và report của **cả năm** mẫu reduced. Mỗi report chỉ ghi fade opacity 160ms và filter phản hồi nút 200ms; không ghi transform. Hình ảnh xác nhận bỏ chuyển động không gian, giữ fade sang cùng đích nội dung. Chồng chữ/ảnh thoáng qua trong fade là có thể chấp nhận ở thời lượng ngắn này; tất cả đến trạng thái ổn định có nội dung. Không cần sửa đường reduced để giải quyết hai lỗi thường ở trên.

## material_fixes

1. **CL23 — bắt buộc:** để nội dung thật hoặc lớp giấy trong có nội dung xuất hiện phía sau ngay khi cánh gập; bỏ khoảng toàn màn hình hồng trống tại 906,66ms. Giữ thứ tự đai → cánh trái/phải và bản in đi cùng giấy. Không thay bằng một lượt nhấn mở thứ hai.
2. **CL02 — bắt buộc:** cho khoảng giữa hai cánh mở trực tiếp ra nội dung/giấy trong thay vì nền xanh đặc đến gần hết chuỗi. Giữ chuyển động hai cánh và bố cục bản in ban đầu.

Sau một đợt sửa, chụp lại normal và reduced cùng URL, thao tác, viewport và region cho CL02/CL23; gửi tiếp reviewer để đánh dấu từng mục resolved/partial/unresolved. Không cần mở rộng hiệu ứng ở ba mẫu còn lại.

## keep

Giữ nắp và túi độc lập của CL39; ảnh biển chuyển nhẹ của CL01; giấy can và ảnh cửa vòm CL16; bản in gắn vào cánh CL02/CL23; đai mở trước cánh CL23; fade reduced 160ms; cơ chế một thao tác vào nội dung và không hover tilt theo brief.

## Phạm vi và giới hạn bằng chứng

Đã đọc đủ **10 report.json** và xem đủ **10 filmstrip.png**, cùng hai ảnh riêng frame-05 nêu trên, trong `.impeccable/review/traothiep-motion/{cl39,cl02,cl01,cl16,cl23}-{normal,reduced}/`. Đây là ảnh lấy mẫu tại viewport **1000×760**, chín khung mỗi capture; không phải video liên tục hay đo frame-time/FPS. Không kết luận “mượt trên mọi thiết bị”.

Theo packet, proxy phát triển localhost:5190 dùng HTML/runtime thiệp thật, font/ảnh/nội dung hiện tại và chỉ đóng băng animation ngoài `[data-v5-cover]`. Vì vậy review có thể đánh giá chuỗi bìa được cô lập, chưa chứng minh phối hợp chuyển động với toàn trang sản phẩm. Không có motion profiling mobile, đường keyboard, interrupt/replay, lỗi tải ảnh/font, focus/scroll hay âm thanh trong bộ capture này. Các kiểm thử tích hợp và sửa focus do tác giả báo riêng không phải bằng chứng trực tiếp của reviewer; bản sửa focus được thông báo không thay hình ảnh/timing sau capture.

Giới hạn chung trong report: timer JavaScript không được scrub; animation nối tiếp hoặc chạy lâu có thể cần capture riêng; box của View Transition chỉ là ước lượng computed style; clip-path/mask/canvas/iframe khác origin/closed shadow roots cần xem trực quan. Không có baselineDurationMs hay dữ liệu thiết bị hiệu năng. Không có DESIGN.md chứa quy tắc motion trước đó trong packet; review dùng plan.md, surface.md và craft-floor. Không đọc/sửa mã nguồn; chỉ thêm tài liệu review này.

# Verdict pass — vòng 2

**Disposition: ship.** Cả hai material fixes đã **resolved** trong bộ bằng chứng chụp lại tại desktop 1000×760. Kết luận này thay disposition `fix` của vòng 1 đối với đúng hai mục bên dưới.

| Mục sửa | Điểm | Bằng chứng sau sửa |
|---|---|---|
| 1 — CL23: bỏ nhịp toàn màn hình hồng trống | **resolved** | Filmstrip cho thấy nội dung thật hiện sau cánh đang gập; ảnh riêng `cl23-normal/frame-05.png` tại 906,66ms đã chứa ảnh cưới, chữ và nội dung thiệp. Không còn khung toàn màu hồng ở mốc lỗi. |
| 2 — CL02: mở hai cánh trực tiếp vào nội dung | **resolved** | Nội dung xuất hiện ngay trong khoảng giữa hai cánh từ khung giữa đầu tiên. Ảnh riêng `cl02-normal/frame-05.png` tại 666,66ms đã có ảnh cưới và chữ rõ, thay cho nền xanh gần trống. |

## continuity

Đã xem lại đủ bốn filmstrip và bốn report cập nhật của CL02/CL23, thường và reduced, cùng hai ảnh frame-05 riêng. Hai chuỗi thường giữ bản in gắn với cánh; CL23 vẫn tháo đai trước khi gập lần lượt. Nội dung thật tồn tại phía sau trong lúc giấy rời đi, nên không còn phải chờ một lần fade mới thấy đích đến. Report ghi thêm `backgroundColor` 260ms từ đầu, còn timing cánh và tổng chuỗi giữ CL02 1000ms, CL23 1360ms.

Các cờ tự động vẫn gồm CL02 71 start-jump, CL23 77 start-jump, mỗi mẫu một content-swap và một end-jump. Đối chiếu ảnh cho thấy cơ chế bản in và nút replay giữ cách thể hiện đã chấp nhận ở vòng 1; các cờ này không phủ nhận việc hai khoảng trống đã được sửa.

## craft

Việc lộ nội dung qua khe cánh làm quan hệ bìa → thiệp rõ hơn, giữ được vật liệu và thứ tự mở. Không cần thêm lượt nhấn hay tăng độ phức tạp của chuỗi. Vòng này chỉ đối soát hai mục sửa, không mở rộng đánh giá thiết kế.

## reduced_motion

Hai filmstrip reduced chụp lại vẫn hòa chuyển ngắn sang nội dung ổn định. Report chỉ ghi opacity 160ms và filter nút 200ms, không transform hoặc backgroundColor mới. Giữ kết luận reduced của vòng 1 ở cùng phạm vi.

## material_fixes

Không còn mục partial hoặc unresolved trong **hai mục được giao đối soát**. Không yêu cầu vòng capture tiếp theo cho hai mục này.

## keep

Giữ bản in trên cánh, thứ tự đai → cánh của CL23, timing mở hiện tại và fade reduced. Kết luận chấp nhận CL39/CL01/CL16 và các đường reduced khác của vòng 1 tiếp tục giữ ở phạm vi bằng chứng ban đầu; vòng 2 không tái đo ba mẫu đó.

Giới hạn còn nguyên: proxy phát triển cô lập animation ngoài cover; viewport/region cố định `[0,0,1000,760]`, click `.v5-open`, chín khung mỗi capture. Chưa có video liên tục, frame-time/FPS, mobile profiling hoặc kiểm chứng trực tiếp keyboard/focus/replay/toàn trang từ reviewer. Các đường dẫn CL02/CL23 đã được ghi đè bằng capture mới, nên mô tả ảnh cũ trong vòng 1 là lịch sử phát hiện. Không thay mã nguồn trong review.
