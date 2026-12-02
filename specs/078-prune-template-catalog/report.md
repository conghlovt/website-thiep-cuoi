# Gỡ CL135 và nhóm mẫu ngoài thiệp cưới chưa có bìa

Đã gỡ **31 mẫu** khỏi kho đang hoạt động: CL135, 10 mẫu sinh nhật, 9 mẫu tốt nghiệp/họp lớp, 11 mẫu sự kiện. Các mẫu không phải thiệp cưới được chọn theo điều kiện `eventType != WEDDING && hasEnvelope == false` trong danh mục frontend trước khi sửa. Không gỡ thêm mẫu thiệp cưới nào ngoài CL135.

Kho hiện còn **157 mẫu thiệp cưới**, gồm **118 mẫu có bìa/hiệu ứng mở** và **39 mẫu chưa có bìa/hiệu ứng mở** theo bộ lọc frontend.

Kho chưa có bìa: http://127.0.0.1:5173/mau-thiep/cinelove?opening=without

## Thay đổi

- Xóa đúng 31 mục khỏi `fullTemplateCatalog.json` ở frontend/backend, ánh xạ mã tham chiếu và ánh xạ ảnh riêng; không sửa trường nào của 157 mẫu còn lại.
- Gỡ profile bìa CL135, CSS riêng không còn dùng và 31 profile chuyển động mồ côi.
- Chuyển 94 đường dẫn nguồn gồm config, preview, detail của 31 mẫu và thư mục bìa CL135 ra ngoài public, vào `removed-public/` trong thư mục báo cáo này. Kiểm tra tuyệt đối toàn bộ nguồn/đích trước khi di chuyển; giữ nguyên tài nguyên ảnh/font dùng chung và các archive gốc. Đây là dữ liệu khôi phục, không được đưa vào bản build.
- Thêm `retiredTemplateSlugs.json` và bộ lọc trong script tạo danh mục để không tái đưa các mẫu bị gỡ vào kho khi chạy lại script.
- Preview HTML không tồn tại trả 404. Các route preview/chọn mẫu trong SPA kiểm tra mẫu còn trong kho trước khi mở, chuyển về kho khi mẫu đã bị gỡ, tránh hiển thị nhầm mẫu mặc định hoặc tạo nháp mới.
- Thêm migration `V5__remove_cl135_and_uncovered_non_wedding_templates.sql`, áp dụng cùng SQL trong transaction vào PostgreSQL cục bộ. Migration có điều kiện không xóa template được một thiệp người dùng tham chiếu. Trước khi gỡ, 31 mẫu có **0** tham chiếu trong DB hiện hành. Không chỉnh Flyway history thủ công; câu lệnh có thể chạy lặp an toàn.
- Script kiểm tra workspace tính số mẫu đang hoạt động bằng 188 trừ danh sách mẫu đã gỡ; vẫn giữ các kiểm tra khác.

## Kiểm tra đạt

- Hai nguồn danh mục đều còn 157 mục WEDDING; từng mục còn lại bằng nguyên bản snapshot trước khi sửa. Các file cấu hình/profile còn lại giữ hash, ba profile quartet CL122/129/153 giữ nguyên.
- DB xóa đúng 31 dòng, giữ nguyên toàn bộ 157 dòng còn lại. Hash/số lượng `wedding_invitations` không đổi; kiểm tra chạy lặp migration trong transaction rollback.
- **31/31 API chi tiết trả 404**. API danh sách kiểm tra bốn trang trả tổng 157 mẫu, tất cả WEDDING.
- **31/31 preview gốc trả HTTP 404**. Bản build không chứa preview/config của các mẫu bị gỡ và không còn thư mục ảnh bìa CL135.
- Kiểm tra thực tế Chrome ở 390px và 1280px: tổng 157, bộ lọc có bìa 118 và chưa có bìa 39, ảnh mẫu còn lại tải được, không có mẫu bị gỡ trong các thẻ hiển thị.
- **38 đường dẫn SPA bị gỡ chuyển về kho**, gồm toàn bộ 31 preview, năm đường chọn mẫu/editor và hai alias của CL135. Snapshot localStorage nháp không đổi sau các kiểm tra; route chọn mẫu bị gỡ không tạo nháp mới.
- CL122, CL129 và CL153 vẫn mở được preview với đúng profile bìa của chúng.
- **Build TypeScript/Vite thành công**, còn cảnh báo chunk lớn của dự án. **Lint exit 0**, còn 7 cảnh báo có sẵn tại các file ngoài phạm vi sửa.
- Graphify đã extract code-only đúng THIEP_CUOI_ONL và export lại HTML. Extractor không mô hình hóa symbol cho migration SQL; tác động SQL đã được xác minh trực tiếp bằng DB và snapshot.

## Kiểm tra toàn workspace còn lỗi cũ

`scripts/verify-workspace.py` xác nhận 157 demo và archive chính, nhưng vẫn exit 1 do năm mục đã có từ trước/phạm vi ngoài đợt sửa:

1. Metadata giữa frontend/backend khác nhau. Hai snapshot **trước** đợt gỡ đã khác; đã giữ nguyên metadata của mọi mẫu còn lại thay vì chuẩn hóa ngoài yêu cầu. Ví dụ, trường hasEnvelope backend đã khác frontend trước khi sửa; số 118/39 là số của kho frontend.
2. Thiếu đường dẫn lưu trữ `reference-assets/archives/chungdoi.com.zip`.
3. Thiếu `tools/investigation`.
4. Thiếu `tools/investigation/reference/mehappy_rules.css`.
5. Thiếu `tools/investigation/baselines/20261111`.

Các đường dẫn thiếu không nằm trong bất kỳ thao tác di chuyển nào của đợt này. Xem `workspace-verification.log`.

## Bằng chứng và trạng thái

`removed-templates.json` là danh sách 31 mẫu và dữ liệu trước khi gỡ; `move-plan.json` ghi các đường dẫn chính xác. `scope-verification.json`, `database-verification.json`, `api-verification.json`, `api-list-verification.json`, `removed-link-verification.json`, `build-removal-verification.json` và `browser-verification.json` lưu kiểm tra. Ảnh mobile/desktop nằm trong `screenshots/`.

Thay đổi đã áp dụng **cục bộ**, chưa xuất bản Internet. Link 127.0.0.1 chỉ truy cập trên máy chạy dự án. Kiểm tra trình duyệt bằng Chrome Windows/viewport giả lập; chưa kiểm tra thiết bị vật lý hoặc Safari/iOS. Không chạy lại toàn bộ Java test vì không sửa mã Java; migration đã kiểm tra trực tiếp trên PostgreSQL.
