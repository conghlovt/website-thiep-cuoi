# Kiểm tra trình duyệt Homepage106

Chạy từ gốc workspace; không build trong khi browser đang chạy. Helper tạo Chrome CDP9374 hoặc Edge9375 bằng profileQA riêng trong thư mục này; không dùng phiên trình duyệt người dùng.

```powershell
node specs/106-home-reference/browser-checks/check.cjs
$env:QA_BROWSER='edge'
node specs/106-home-reference/browser-checks/check.cjs
Remove-Item Env:QA_BROWSER
```

`QA_CAPTURE=true` bật JPEG viewport/fullpage, chờ font và ảnh. Mặc định tắt capture để có thể chạy tương tác độc lập. Headless Windows cần `--disable-gpu` để capture surface hợp lệ; `fromSurface:false` đã tạo ảnh đen nên không dùng cách này. Capture JPEG hợp lệ được mở xem tại evidence/capture-smoke.jpg, ghi lại giao diện cũ trước thay đổi.

Lượt final đầu dừng ở1024px do harness chờ decode cả ảnh marquee nằm ngoài viewport ngang. Đã sửa điều kiện nhìn thấy theo cảhai trục và giới hạn thời gian chờ decode2.5s; không thay source ứng dụng để bỏ kiểm tra.

Baseline hợp lệ: quick-baseline.json (3s,1440×1000,cùng renderer/software flags với final). `frozen-source-hashes.json` có19 file: marquee component/interaction, ShowcaseVisual, railsCSS, card-preview và engine animations. `baseline-chrome.json` là một lượt capture ban đầu thất bại ở môi trường browser, không phải bằng chứng kiểm thử ứng dụng thành công.

Harness final kiểm tra9 viewport320/375/390/430/768/1024/1280/1440/1920, tràn ngang, H1/font/ảnh, không có Trang chủ ở nav, source frozen,2 hàng ngược hướng, hover có chủ đích chỉ pause một hàng, wheel/cursor đứng yên, giữ nguyên DOM/animation instances, touch tap/ngang/dọc/cancel và reduced-motion. Link check chỉ xác nhận HTTP HEAD; SPA trả200 không tự chứng minh mọi nội dung route đúng.

Performance:3s rAF gaps + Performance.getMetrics; Chrome có trace2.2s riêng tại final-chrome.trace.json. Đây là smoke test headless bằng software rendering; không phải benchmark GPU hay số dropped frames trên thiết bị vật lý. Chưa kiểm tra Safari/Firefox/physical iOS/Android hoặc nhiều vòng lặp marquee tự nhiên dài hàng phút.

Không sửa source ứng dụng, nội dung thiệp, API hay dữ liệu tài khoản để chạy harness.
