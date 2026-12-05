# Layout QA

Từ workspace root, với FE dev server ở cổng `5183`. Đặt `BASE_URL` vì một số script lịch sử vẫn mặc định cổng cũ:

```powershell
$env:BASE_URL = 'http://127.0.0.1:5183'
node THIEP_CUOI_ONL/tests/layout-qa/verify-cinelove-regressions.js
node THIEP_CUOI_ONL/tests/layout-qa/verify-c42-typography.js
node THIEP_CUOI_ONL/tests/layout-qa/verify-template-footer.js
node THIEP_CUOI_ONL/tests/layout-qa/verify-clean-images.mjs
```

Chạy tuần tự vì dùng chung Chrome CDP port9333. Cần Chrome theo đường dẫn trong `chrome-harness.js` và Node.js có global WebSocket. Đặt `BASE_URL` để kiểm tra production preview; `C42_RUN_LABEL` đặt tên evidence.

`verify-cinelove-regressions` kiểm tra catalog animation, geometry, auto-scroll, replay, lifecycle và editor; ảnh mới ở `tests/artifacts/`. `verify-c42-typography` kiểm tra C42 tại 360/390/430/768/1280px, lưu evidence ở `../../../specs/003-animation-typography-editor/evidence/c42/`.

`layout-geometry-engine`, `layout-assertions`, `test-datasets`, `run-*-benchmark` là bộ benchmark; JSON/summary là bằng chứng lịch sử. `inspect-*`, `find-*`, `check-*` và parser/CDP probe là công cụ chẩn đoán, không phải toàn bộ suite bắt buộc. `clean-dupes-42.js` sửa file template: đọc trước khi chạy, không đưa vào lệnh test tự động.
