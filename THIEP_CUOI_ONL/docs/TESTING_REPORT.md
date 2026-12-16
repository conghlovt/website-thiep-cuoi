# Báo cáo kiểm thử 08/12/2026

Kết quả cuối: LOVEA_DB_QA=true ./mvnw.cmd test đã chạy toàn bộ 246 kiểm thử với PostgreSQL thật, 0 failure, 0 error, 0 skipped; BUILD SUCCESS trong 2 phút 53 giây. Các fixture lịch sử, owner MFA/CSRF, editor/guest và migration đều nằm trong lượt này.

Các lượt kiểm tra bổ sung đã chạy:

- Backend ./mvnw.cmd test: 246 tests, 0 failure/error, 21 skipped (các test phụ thuộc môi trường/DB). Maven BUILD SUCCESS.
- LOVEA_DB_QA=true ./mvnw.cmd -Dtest=AdminCommerceDatabaseTest,GuestPaginationTest test: 14 tests, 0 failure/error, 0 skipped ở lượt ban đầu; lượt tập trung cuối mở rộng gồm 34 tests (commerce, phân trang, policy, canvas, guard), 0 failure/error/skipped. PostgreSQL thật, schema cô lập, Flyway V1..V24. Giá 149/259/110k, pending dedup, webhook replay/mismatch/late/stale, activation rollback, ledger/refund, Free72h không reset, race quota thiệp, phân trang.
- Web và admin npm run build cuối đều thành công sau mọi thay đổi mã nguồn. Lint không có error; web còn cảnh báo hooks/set-state effects; admin đã lint lại, không có cảnh báo. Không gọi lint là hoàn toàn sạch.
- node --test THIEP_CUOI_ONL/tests/editor/guest-csv.test.mjs: 6/6.
- tests/brand/pricing-entitlements.browser.cjs: giá/báo giá/QR/trạng thái PAID-REVIEW-EXPIRED/public hết hạn tại 390/768/1440; HTTP fixtures, không phải ngân hàng thật.
- tests/editor/pricing-assets.browser.cjs: đọc XLSX thật/từ chối công thức; mở CL08, footer cuối nội dung và gỡ footer; xuất PNG CL08 thật, authorization HTTP được mock.
- tests/brand/no-public-tier-labels.browser.cjs: catalog không có tier badge ở 390/1440. Giá/tên gói được phép ở pricing/account theo yêu cầu mới.
- tests/brand/pricing-owner.browser.cjs: owner plan/metrics/support queue và lịch sử/điều chỉnh khách tại 390/1440; phiên owner/HTTP fixture.
- tests/brand/pricing-account.browser.cjs: usage, lịch sử mua, hỗ trợ VIP và thống kê nâng cao tại 390/768/1440; HTTP fixture.
- tests/brand/pricing-http.browser.cjs: backend mới 8095 + schema pricing_live_20261208 + browser thật. Đăng ký, giá/quote, quota thiệp, race giới hạn20 khách, ẩn token, chặn xuất ảnh Free, xuất bản72h, tài khoản 390/1440, ngừng public khi hết hạn và giữ dữ liệu chủ. Browser chỉ chuyển request tới backend QA; không giả response. Đã dừng backend QA và xóa đúng schema QA sau lượt chạy.
- python scripts/verify-workspace.py: exit0, 157 demo và hai catalog giống nhau; 4 cảnh báo artifact lịch sử đã thiếu từ trước.

Ảnh kiểm tra nằm specs/111-codebase-cleanup/browser-checks/after/pricing-*.png, free-footer-cl08.png và all-template-access-*.png. Đã chạy riêng AdminWorkspaceDatabaseTest với phiên owner/MFA/CSRF thật, tạo đơn/xác nhận lặp và bỏ logo sau trả phí. Chưa kiểm tra giao dịch ngân hàng thật, mọi mẫu thiệp, mọi cấu hình typography/font/CORS khi xuất PNG. Chưa chạy restore dữ liệu Production. Xem tasks.md để theo dõi phần chưa nghiệm thu; chưa tuyên bố sẵn sàng Production.


Cập nhật 08/12/2026. Phạm vi: specs/123-pricing-entitlements. Đây là báo cáo triển khai cục bộ; chưa triển khai Production hoặc xác minh ngân hàng thật.

Bổ sung hồi quy ảnh: template-artwork.browser.cjs qua kiểm tra cleanup provider, refresh catalog lặp, ảnh mẫu tạo từ admin, 9 mẫu scrapbook ở desktop/mobile và CL08 mở thiệp bằng bàn phím. retired-template-images.test.mjs cùng 6 test CSV qua 7/7.

Graphify đã extract lại và xuất HTML (bản đồ dùng chung). Parser Graphify báo một vùng TSX trong ChineseLuxuryInvitation.tsx chỉ lập chỉ mục một phần; TypeScript/Vite vẫn build thành công. Các quan hệ liên quan đã được đối chiếu mã nguồn trực tiếp.

Lượt đầy đủ ban đầu phát hiện lỗi footer Free không đọc cấu hình owner và các fixture cũ giả định bán Premium/nhãn trả phí đủ quyền/phân nhóm khách. Đã sửa lỗi sản phẩm, cấp snapshot lịch sử rõ ràng trong fixture, cập nhật assertion cho migration bổ sung và chạy lại toàn bộ 246/246 thành công. Không giảm quyền cũ hoặc sửa migration lịch sử để làm test qua.

## Hồi quy bổ sung lỗi mở editor

Sau phản hồi người dùng, đã sửa hai điểm: khởi tạo canvas không phụ thuộc window.load của tài nguyên phụ; giữ cùng cây workspace khi chuyển /editor-template sang /editor và giữ bản đang sửa khi lưu cục bộ thất bại. Đã mở toàn bộ 157 mẫu trên desktop1440 Chrome và mobile390 Edge: 314/314 lượt qua, không có lỗi JavaScript/canvas trống. Kiểm tra riêng ảnh pending vẫn sửa được tên và lỗi QuotaExceededError vẫn giữ editor. Build/lint/workspace integrity đã chạy lại. Chi tiết: ../../specs/123-pricing-entitlements/editor-open-verification.md. Không áp dụng kết quả mở editor thành khẳng định đã kiểm tra xuất bản mọi mẫu.

Bổ sung kiểm tra theo URL LAN của người dùng: đã tái hiện và sửa lỗi thiếu crypto.randomUUID trên HTTP IP bằng fallback getRandomValues. Sau sửa, 157/157 mẫu mở trên mobile390 tại http://192.168.1.2:5183, 0 lỗi JavaScript; CL42 giữ canvas khi đổi desktop/tablet/mobile. Hai kiểm thử UUID qua; build/lint/integrity chạy lại. Chi tiết editor-open-verification.md.
