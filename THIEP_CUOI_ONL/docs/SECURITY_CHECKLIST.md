# Bảo mật

Đã có: ownership từ principal; lock users trước quota; quota guest theo thiệp; known feature allowlist; public DTO whitelist; snapshot bất biến; owner MFA/reason/audit; webhook Apikey so sánh hằng thời gian, dedup provider/reference và xác minh receiver/amount/currency; late/stale review; atomic rollback. Free không nhận token hoặc analytics cá nhân trong guest DTO. Trang hết hạn không trả thông tin thanh toán.

File khách: chỉ .xlsx/CSV UTF-8, tối đa 2 MB, 500 dòng mỗi lượt, 20 cột; không thực thi công thức/liên kết. ExcelJS nhập giá trị và xuất workbook thật, CSV xuất trung hòa công thức. Hạn mức kỹ thuật mỗi request không phải giới hạn tổng khách trả phí.

Trước Production còn cần: kiểm tra traffic và giới hạn tài nguyên giải nén XLSX trên thiết bị yếu; xác minh cấu hình SePay/receiver/tunnel TLS thật; kiểm tra browser owner/MFA/CSRF end-to-end; kiểm tra restore backup và legacy reconciliation trên bản sao dữ liệu thật. Không đặt secret/chứng từ trong fixture hoặc tài liệu.

Không có route production giả trạng thái PAID phục vụ kiểm thử. Các bộ fixture thay fetch trong chính phiên Chrome kiểm thử; bộ pricing-http chỉ chuyển request sang backend QA thật; backend dùng schema cô lập và key QA riêng.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.

Kiểm tra npm audit --omit=dev: admin 0; web sau override unzipper0.12.5/uuid11.1.1 còn 5 cảnh báo mức vừa trong nhánh archiver/glob/rimraf của ExcelJS, 0 high/critical. Nhánh này dành cho Node filesystem; ứng dụng chỉ dùng browser bundle của ExcelJS. Không ép glob đời mới vào các API callback cũ để che audit. Cần rà soát lại dependency trước Production. Nguồn: https://github.com/advisories/GHSA-2756-j7rr-9464 ; https://github.com/advisories/GHSA-w5hq-g745-h8pq ; https://github.com/advisories/GHSA-c6wh-w8c3-cv3g .
