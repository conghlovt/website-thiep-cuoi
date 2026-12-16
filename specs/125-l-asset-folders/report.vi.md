# Đổi thư mục CL → L và dọn dữ liệu preview cũ

Đã đổi các tên thư mục phù hợp, giữ nguyên kiểu chữ: `CL08 → L08`, `cl08 → l08`, `cl17-flat → l17-flat`. Danh sách ban đầu gồm331 đường dẫn, có cả các cây snapshot/alias trỏ về cùng tài nguyên. Kiểm tra cuối không còn thư mục khớp tiền tốCL/cl trong phạm vi workspace đã duyệt; không sửa thư viện phụ thuộc, repository lồng, dữ liệu PostgreSQL hoặc uploads riêng tư.

Mã mẫu như `CL-008`, identity `cl-thiep-cuoi-8`, node ID, nội dung thiệp và dữ liệu tài khoản được giữ nguyên. Các tên không liên quan như `class`/`cloud` không thuộc phép đổi tên.

## Đường dẫn và tương thích

- Cập nhật đường dẫn tĩnh trong profile/manifest/cấu hình, script, kiểm thử và tài liệu tham chiếu.
- Cập nhật cách dựng đường dẫn động của bìaV5, collection cover, ảnh poster bìa, OpenGraph và catalog generator. Chỉ chuyển giá trị dùng làm tên thư mục; code metadata phục vụ hiệu ứng vẫn giữ nguyên.
- `canonicalLoveaAssetPath` hỗ trợ URL ảnhCL cũ trong bản nháp đã lưu. Editor và bộ giải quyết ảnh dùng cùng quy tắc; middleware local/Vite preview chuyển URL cũ sang URL mới bằng302. Đã kiểm tra bìaV5, entry cover và ảnh sửaCL08.
- Một số thư mục Windows từ chối rename trực tiếp: bản mới được sao chép và từng file được kiểm traSHA256 trước khi xóa bản trùng ở tên cũ. Không ghi đè đích có sẵn.

Chi tiết: [rename-inventory.json](rename-inventory.json), [original-folders.json](original-folders.json), [final-folder-audit.json](final-folder-audit.json).

## Đã xóa

| Phần không còn dùng | Số file | Dung lượng |
|---|---:|---:|
| `fe/web/public/images/card-interiors` — ảnh strips của preview cũ |1.233|55.362.244bytes|
| `fe/web/public/images/interiors` — poster/sidecar của preview cũ |314|4.959.988bytes|
| `THIEP_CUOI_ONL/frontend` — cây thư mục rỗng của cấu trúc cũ |0|0|

Tổng1.547 file,60.322.232bytes (57,53MiB). Đã xác minh renderer live hiện hành không còn đọc các captures này và bỏ nhánh tạo poster cũ trong script refreshCL08. Production build đã được tạo lại từ public sau cleanup.

Không xóa ảnh nguồn, bìa đang dùng, font, animation, nhạc, media tải lên, archive được yêu cầu giữ, ảnh tham khảo hoặc bằng chứng kiểm thử lịch sử. Không gỡ dependency vì không có package nào chỉ phục vụ các captures vừa bỏ.

Chi tiết: [cleanup-inventory.json](cleanup-inventory.json).

## Kiểm tra

-498 tài nguyên sau đổi tên trả200 và nội dung HTTP khớp chính xác file trên đĩa;0 lỗi.3 URLCL cũ chuyển302 sang đường dẫnL đúng: [asset-results.json](asset-results.json).
-4 kiểm thử frontend và51 kiểm thử brand/metadata qua; gồm khả năng đọc URL cũ, giữ identity và kiểm tra ảnh bìa của mọi profile còn tồn tại.
-Web/admin lint, TypeScript và production build qua. Web còn12 cảnh báo lint có sẵn và cảnh báo chunk lớn; không có lỗi build mới.
-Rà soát tất cả157 mẫu bằng tài liệu renderer thật:157/157 qua; kết quả tổng hợp và lượt kiểm tra lại nằm trong [all-templates-final.json](all-templates-final.json), kết quả gốc được giữ riêng. Một lượtCL14 bị gián đoạn trong đợt devserver hot reload; kiểm tra riêng khi code ổn định đã qua.
-Workspace integrity không có failure; giữ nguyên4 cảnh báo archive/tài liệu lịch sử đã thiếu từ trước.
-Đã cập nhật Graphify và xuất HTML:4.508nodes/13.488edges. Graphify báo157 sidecarJSON bị xóa không có nodeAST tương ứng để prune; đây là dữ liệu capture không được lập chỉ mục thành symbol, không phải import lỗi.

BackendJava và schema không thay đổi trong đợt này, không cần migration database. Chỉ triển khai/kiểm tra local; chưa deploy production. Khi phục vụ build bằng máy chủ static khác Vite, cần mang theo quy tắc redirectCL→L nếu muốn các URL ảnh cũ mở trực tiếp ngoài ứng dụng vẫn hoạt động.
