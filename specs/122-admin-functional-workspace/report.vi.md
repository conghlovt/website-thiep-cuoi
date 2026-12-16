# Nghiệm thu chức năng Admin — 07–08/12/2026

Phạm vi là tám nhóm chức năng và 19 đường dẫn hiện có của FE Admin. Giữ giao diện
Liquid Glass, đăng nhập Owner/MFA và việc gỡ bản thiết kế theo yêu cầu. Các module
CMS/đối tác/marketing/backup tương lai trong spec119 không thuộc lần triển khai này.

## Các luồng đã nối với PostgreSQL

| Nhóm | Hành vi |
|---|---|
| Tổng quan | Số liệu và việc cần xử lý từ dữ liệu thật; liên kết tới hồ sơ/giao dịch |
| Mẫu thiệp | Tạo/sửa/nhân bản, ảnh JPEG/PNG, phiên bản, ẩn/xuất bản; renderer thật cho mẫu mới |
| Thiệp khách | Lý do hỗ trợ, revision, bảo vệ link đã gửi, lưu trữ/ngừng xuất bản/xuất bản lại |
| Khách hàng | Ghi chú, khóa/mở tài khoản, chỉnh gói có lịch sử; không hạ dưới quyền đã mua còn hiệu lực |
| Đơn hàng | Đối soát đúng tiền/tài khoản/tham chiếu/chứng từ, hủy đơn chờ, hoàn một phần/toàn bộ |
| Gói & giá | Phiên bản gói, checkout đọc DB, PREMIUM 299.000đ cho đơn mới; giữ snapshot đơn cũ |
| Tài chính | Thu/hoàn/phí/chi/vốn, bút toán đảo, CSV và phân trang; vốn tách khỏi doanh thu |
| Cài đặt | Thương hiệu/kênh hỗ trợ, bảo trì tạo mới, ngân hàng/webhook, hồ sơ/mật khẩu/mã khôi phục/audit/phiên |

Migration V21–V23 bổ sung schema; không sửa migration V1–V20. Workspace lấy dữ liệu
qua API, chỉ lưu theme trên trình duyệt. Lỗi tải/ghi/409 không thay bằng dữ liệu mẫu.
MFA mới có hiệu lực 15 phút cho thao tác nhạy cảm; hết thời gian phải xác thực lại
và chủ động thử lại thao tác. Đổi mật khẩu thu hồi mọi phiên.

Ảnh được kiểm tra kiểu/nội dung/kích thước. Mẫu nguồn nhập sẵn giữ tài nguyên và
cấu trúc gốc, khóa các điều khiển trình bày không hỗ trợ thay đổi; metadata và trạng
thái vẫn chỉnh được. Mẫu tạo mới có bìa, ảnh, phần nội dung và chuyển động thực;
thiệp đã xuất bản giữ phiên bản document/manifest đã chọn.

Giá, quyền lợi và tài khoản nhận được chụp trong đơn. Unique reference, khóa giao
dịch và ledger bất biến bảo vệ thanh toán/hoàn tiền đồng thời. Ghi thu một lần
không tự xuất bản thiệp. Không tạo doanh thu/chứng từ giả cho đơn PAID lịch sử.

Website công khai đọc giá, danh mục xuất bản và cấu hình chung từ DB. Thương hiệu,
khẩu hiệu/kênh hỗ trợ và watermark được nối tới nơi hiển thị; watermark dựa trên
quyền lợi đã cấp. Chế độ bảo trì chặn cả hai API tạo thiệp mới, giữ thiệp cũ hoạt động.
Document mẫu mới chỉ cho iframe cùng origin; các route khác giữ chính sách DENY.

## Kiểm tra đã thực hiện

- Backend `LOVEA_DB_QA=true .\mvn.cmd verify`: **206 PASS**, không bỏ qua kiểm thử.
  Bao gồm migration, bảo mật Owner/customer/Origin/CSRF, replay OTP, mật khẩu có
  khoảng trắng, giá/snapshot/receiver bất biến, payment/refund races, ledger,
  sửa đồng thời thiệp và regression editor/khách mời/RSVP/OAuth.
- Admin Chrome với API và schema PostgreSQL cách ly, không mock route: **18 nhóm
  kiểm tra, 195 HTTP responses**; 19 đường dẫn ở 1440/390px, ảnh/xuất bản/ẩn mẫu,
  lưu qua reload, thanh toán/hoàn một phần, chi/vốn/đảo bút toán, step-up 403 → OTP
  → thử lại, hồ sơ/audit, cấp lại mã khôi phục, đổi mật khẩu/đăng nhập lại/đăng xuất.
  Axe không phát hiện vi phạm trong các màn hình đã quét.
- Admin lint/build/`verify:production`: PASS; không có demo store/preview/customer
  JWT storage trong bundle. Web TypeScript/build/lint: PASS.
- Node regression: 63 PASS về brand/catalog/CSV, thêm 1 PASS registry về ẩn mẫu,
  đổi phiên bản, đổi slug/code và giữ identity của mẫu gốc/bản sao; thêm 2 PASS
  về tổng chi tiêu có chứng từ và khấu trừ hoàn tiền.
- `npm run catalog:check`: 157 mẫu khớp. `python scripts/verify-workspace.py`:
  không có failures; bốn bằng chứng lưu trữ cũ không còn trong checkout được báo
  riêng, không dựng lại bằng placeholder.

- Public Chrome với API/schema thật: **8 nhóm dữ liệu thật / 77 phản hồi HTTP**
  và 2 kiểm tra mất kết nối có chủ đích bằng abort, không giả lập phản hồi thành
  công. Giá, thương hiệu/hỗ trợ, mẫu mới/ảnh, modal và preview trực tiếp đạt ở
  1440/390px; không có lỗi JS hoặc tràn trang/iframe. Xem [báo cáo public](browser-checks/public-live/report.vi.md).
- Các lượt backend tập trung sau chỉnh sửa cuối đạt: 12, 11 và 5 kiểm thử; đây là
  các tập con được chạy lại, không cộng dồn vào 206. Regression mới xác nhận
  catalog chỉ trả metadata/config phiên bản đã xuất bản, không lộ bản nháp mới
  hoặc bản sao nguồn chưa xuất bản. Mẫu nguồn có snapshot trước lần sửa đầu.
- Đã sửa và xem lại footer ở 1440/390px. Kiểm tra khoảng cách này dùng riêng
  fixture phản hồi cấu hình cho giao diện; không tính thành bằng chứng API thật
  và không thay cài đặt của DB đang sử dụng.
- Build/lint/production guard cuối đều đạt. Web còn cảnh báo chunk lớn của thư
  viện hiệu ứng hiện hữu; không có lỗi build. Graph đã cập nhật và xuất HTML:
  4.228 nodes / 12.161 edges.

## Áp dụng và bảo toàn bản local

Đã khởi động lại backend bằng `start-local.ps1 -Offline`, áp dụng V20 → V23 và
kiểm tra API qua cả hai proxy frontend. Mở **http://localhost:5184/admin**. Tài
khoản Owner, mật khẩu và MFA hiện có được giữ nguyên; không thiết lập lại.

So sánh hash chuẩn hóa trước/sau của các cột nghiệp vụ cũ trên mười bảng đều khớp:
5 users, 87 thiệp, 157 mẫu, 2 đơn, 11 revision, 1 phản hồi, 1 cấu hình MFA và 10 mã
khôi phục; bảng khách mời/media hiện không có dòng. Chỉ xuất kết quả so sánh/count,
không xuất dữ liệu riêng hoặc khóa/hash đăng nhập. Xem [đối chiếu](browser-checks/local/preservation.json).

[Smoke bản local](browser-checks/local/results.json) xác nhận bảo vệ truy cập,
đăng nhập desktop/mobile, giá 299.000đ, catalog và khoảng cách footer sau sửa.
Các server/schema kiểm thử đã kết thúc; backend local được giữ chạy.

## Ranh giới vận hành

Đối soát/hoàn tiền thủ công ghi nhận tiền đã chuyển ngoài ứng dụng; nút Admin không
chuyển tiền ngân hàng. Ngân hàng nhận ban đầu chưa cấu hình. SePay chỉ bật khi đủ
receiver/BIN/URL HTTPS và khóa environment hợp lệ; kiểm thử provider dùng payload
cách ly, chưa xác nhận giao dịch ngân hàng live hoặc cấu hình dashboard SePay thật.

Snapshot workspace được kiểm tra với kho 157 mẫu và dữ liệu thử nghiệm hiện có;
không tuyên bố kiểm thử tải lớn. Hệ thống từ chối rõ khi vượt giới hạn snapshot,
không âm thầm cắt danh sách. Không triển khai production trong lần làm việc này.

Xem [hướng dẫn vận hành](guide.vi.md), [hợp đồng commerce/provider](commerce-contract.md),
[kết quả Admin browser](browser-checks/live/results.json) và [đặc tả](spec.md).
