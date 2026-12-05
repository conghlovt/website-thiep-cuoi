# Nghiệm thu browser Homepage106 — 04/12/2026

Source sau sửa FAQ/editor/final CTA, không build hoặc sửa source ứng dụng trong lượt đo. Browser profile QA riêng; không sử dụng phiên đăng nhập thật.

## Kết quả cuối

| Kiểm tra | Kết quả |
|---|---|
| Chrome |22/22,0 runtime exception |
| Microsoft Edge |22/22,0 runtime exception |
| Viewport mỗi engine |320/375/390/430/768/1024/1280/1440/1920px |
| Layout |Không tràn ngang toàn trang;1 H1; font loaded; không ảnh tải lỗi trong snapshot; không mục Trang chủ trong header nav |
| Marquee |2 hàng ngược hướng; intent chỉ pause1hàng; wheel không pause hai hàng; con trỏ đứng yên sau scroll không nối chuỗi preview; giữ DOM/animation instance |
| Bảo toàn source |19 file frozen byte-identical: component marquee, interaction, ShowcaseVisual, railsCSS, card-preview và engine animation |
| Mobile |Tap chỉ kích hoạt1preview; swipe dọc cuộn trang, ngang pan đúng hàng; không preview ngoài ý muốn; touchcancel giải phóng tương tác |
| Reduced motion |Giữ2hàng, animation chuyển none, dùng cuộn ngang native |
| Link |HTTP HEAD các URL nội bộ đều thành công; kiểm tra này không thay thế kiểm tra nội dung/router SPA |
| FAQ bổ sung |8/8: Enter mở,Space đóng,focus visible ở1440/390; editor link44px |

## So sánh performance

Đo riêng Chrome sau khi hai harness đã kết thúc, cùng1440×1000 và `--disable-gpu`, cùng3s; không có build/integrity/Graphify chạy đồng thời.

| Chỉ số | Trước | Sau |
|---|---:|---:|
| rAF samples |182 |181 |
| Median frame gap |16.7ms |16.7ms |
| p95 frame gap |16.7ms |16.7ms |
| Frame gap>50ms |0 |0 |
| LayoutCount |0 |0 |
| TaskDuration delta |0.398795s |0.407110s |

File gốc: quick-baseline.json / quick-final.json. Đây là smoke sample ngắn trong môi trường headless/software rendering; không chứng minh FPS hay GPU dropped frames trên thiết bị thật. Không diễn giải thay đổi task time nhỏ thành cải thiện hoặc regression có ý nghĩa.

Chrome còn có DevTools trace riêng2.2s:7451events,0Layout,0Paint,0RunTask>50ms,0DroppedFrame event ghi được. Trace tại final-chrome.trace.json có thể mở trong Chrome Performance; không xem event0 như bảo đảm không dropped frames ngoài khoảng đo. Trong đo fullsuite trước đó, có3layout nhỏ khi nguồn ảnh settle; standalone so sánh không có layout.

## Ảnh đã mở xem

- final-chrome-home-desktop-full.jpg / final-chrome-home-390-full.jpg: bố cục đầy đủ, font/ảnh đã tải.
- final-chrome-faq-1440.jpg / final-chrome-faq-390.jpg: sau sửa, copy ở dưới trái và arrow dưới phải; hai gương mặt không còn bị button che. Final CTA hiện hoa hai góc.
- capture-smoke.jpg: baseline hero cũ hợp lệ, đã mở xem.

Các ảnh cuối còn có1920px/768px và editor ở1440px/390px để root review. Không thay nội dung ảnh hoặc dữ liệu mẫu để capture.

## Các lượt thử và giới hạn

PNG/GPU capture ban đầu timeout; `fromSurface:false` tạo ảnh đen. Đã giải quyết ở launcher QA bằng `--disable-gpu` + JPEG `fromSurface:true`, không sửa ứng dụng để che lỗi. Lượt matrix đầu bị chờ decode ảnh marquee ở ngoài viewport ngang; đã sửa bộ lọc hai trục và timeout trong harness rồi chạy lại đủ hai engine đạt. Các lần này không được tính là nghiệm thu ứng dụng thành công.

Chưa kiểm tra Safari/Firefox/physical iOS/Android, nhiều vòng marquee tự nhiên dài hàng phút, GPU dropped frames, hoặc toàn bộ auth/payment/editor workflow. Root kiểm tra riêng các luồng ngoài phạm vi harness này.
