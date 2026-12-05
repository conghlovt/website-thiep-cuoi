# Kiểm tra gỡ đăng nhập Facebook — 04/12/2026

Đã gỡ Facebook khỏi hai trang tài khoản và toàn bộ đăng ký OAuth/profile mapping ở backend. Chỉ Google và email còn được hỗ trợ. Không xóa tài khoản, identity hoặc migration đã có; các nguồn Facebook trong nội dung đánh giá không thuộc xác thực được giữ nguyên.

## Phạm vi thay đổi

- Frontend: `SocialSignIn.tsx`, kiểu/danh sách provider trong `authService.ts`, CSS Facebook và selector nút thứ hai trong hai stylesheet tài khoản/trang public.
- Backend: `OAuthProperties`, `OAuthClientRegistry`, `OAuthAccountService`, kiểm tra provider của `OAuthSecurityConfig`; cấu hình YAML, `.env.example`, hướng dẫn và năm lớp kiểm thử liên quan.
- Tài liệu: DESIGN.md, sidecar/surface tài khoản, trang hướng dẫn HTTP và ảnh giao diện mới. Bằng chứng spec099–101 vẫn là lịch sử của các phiên bản trước.

## Kết quả thực tế

- Backend: 41 test, 0 thất bại, 0 lỗi, 0 bỏ qua; đối chiếu trực tiếp XML Surefire. Bao gồm từ chối Facebook ngay cả khi còn cấu hình cũ và callback Facebook không xử lý phiên Google đang hoạt động. Maven ghi BUILD SUCCESS; wrapper PowerShell ban đầu trả mã1 vì cảnh báo Java/Jansi trên stderr, không phải test thất bại.
- API đang chạy qua `http://localhost:5183`: metadata chỉ có Google enabled=true; Google trả302 tới accounts.google.com với callback đúng, không có secret/token trong URL. Authorization và callback Facebook cũ trả302 về lỗi `provider_unavailable` tại Lovea. Endpoint email tiếp tục kiểm tra payload và trả400 cho dữ liệu thiếu, không tạo tài khoản kiểm thử.
- Browser Chrome: 8 render cho `/dang-nhap` và `/dang-ky` tại320/390/820/1440px; chỉ một nút Google, không chữ/nút Facebook trong form, không tràn ngang, control không vượt viewport, nút Google cao ít nhất44px. Ghi chú trống được ẩn nên không có khoảng trắng dư.
- Kiểm tra tương tác: form email validation, chạm hiện/ẩn mật khẩu, Google chưa sẵn sàng và lỗi kết nối vẫn cho dùng email, thử lại thành công; API giả lập kiểu cũ trả thêm Facebook vẫn bị frontend bỏ qua. Các trạng thái giả lập chỉ kiểm tra UI, không được coi là xác thực tài khoản thật.
- Phím Tab đưa focus thật tới Google với viền focus; Enter mở domain Google. Không nhập tài khoản hoặc cấp quyền thay người dùng. Không runtime exception ở lượt cuối. Lượt đầu dùng focus lập trình sau thao tác chạm không kích hoạt focus-visible; đã sửa cách kiểm thử để dùng phím Tab thật, không sửa CSS hoặc che lỗi ứng dụng.
- `npm.cmd run build` đạt; `npm.cmd run lint` mã0, còn7 cảnh báo cũ ngoài phạm vi. Lần gọi npm đầu bị execution policy chặn npm.ps1; dùng npm.cmd và build đạt.
- Graphify cập nhật từ `THIEP_CUOI_ONL` với `--code-only` và xuất HTML sau sửa mã. Tệp Google JSON riêng ở gốc workspace không nằm trong phạm vi lập chỉ mục.

## Giới hạn và truy cập

Chưa thử trên thiết bị thật, Firefox/Safari hoặc hoàn tất consent/token exchange bằng tài khoản Google của người dùng. Không thay đổi UI các trang khác, ảnh hoặc animation thiệp. Chưa commit/push hay xuất bản. Các link localhost chỉ mở trên máy đang chạy dự án; không phải link Internet cho thiết bị khác.

Xem trực tiếp: `/dang-nhap`, `/dang-ky`. Theo yêu cầu tiếp theo của người dùng, trang hướng dẫn cấu hình đã được gỡ khỏi frontend; tài liệu backend vẫn được giữ nội bộ.
