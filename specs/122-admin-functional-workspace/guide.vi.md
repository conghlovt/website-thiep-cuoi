# Hướng dẫn vận hành Lovea Control Center

Mở `http://localhost:5184/admin/login` và dùng tài khoản Owner hiện có. Sau mật
khẩu, nhập mã Authenticator; lần thiết lập đầu cần cất riêng các mã khôi phục chỉ
hiển thị một lần. Mỗi mã khôi phục dùng được một lần. MFA luôn bắt buộc.

Các thao tác lưu đi qua backend và PostgreSQL. Thông báo thành công xuất hiện
sau khi máy chủ xác nhận; tải lại trang hoặc đăng nhập ở trình duyệt khác để xem
dữ liệu đã lưu. Không có workspace mẫu hoặc nút chuyển sang bản thiết kế.

## Điều hướng

Tám mục menu giữ 19 đường dẫn nghiệp vụ, tính cả chuyển hướng Cài đặt:

| Mục | Đường dẫn |
|---|---|
| Tổng quan | `/admin` |
| Mẫu thiệp | `/admin/templates`, `/admin/templates/new`, `/admin/templates/:id` |
| Thiệp của khách | `/admin/invitations`, `/admin/invitations/:id` |
| Đơn hàng | `/admin/orders`, `/admin/orders/:id` |
| Khách hàng | `/admin/customers`, `/admin/customers/:id` |
| Gói & giá | `/admin/plans`, `/admin/plans/:code` |
| Tài chính | `/admin/finance`, `/admin/finance/expenses`, `/admin/finance/funding` |
| Cài đặt | `/admin/settings` → `/admin/settings/general`, `/admin/settings/payments`, `/admin/settings/security` |

`/admin/security` vẫn chuyển tới trang bảo mật. Dùng **Ctrl+K** để tìm nhanh,
**Escape** để đóng hộp tìm kiếm/menu; trên điện thoại mở nút menu ở thanh đầu.
Các bảng có phân trang cho phép chọn 20/50/100 dòng. **Xuất CSV** xuất toàn bộ
danh sách đang lọc, không chỉ trang đang xem; tệp UTF-8 mở được bằng Excel.

## Mẫu thiệp và hỗ trợ khách

Tại **Mẫu thiệp**, tìm/lọc, mở chi tiết hoặc chọn **Tạo mẫu mới**. Nhập lý do cho
thao tác lưu, ẩn, xuất bản hoặc nhân bản. Mẫu tạo mới trong Admin cho phép chỉnh
bìa, ảnh, thứ tự phần nội dung và hiệu ứng; ảnh tải lên là JPEG/PNG tối đa 8 MB.
Kiểm tra khung xem trước rồi lưu nháp hoặc xuất bản. Backend kiểm tra cấu hình
trước khi đưa mẫu vào danh mục công khai.

Các mẫu nguồn đã nhập từ kho hiện hữu được đánh dấu bảo vệ: có thể quản lý thông
tin danh mục và trạng thái, còn bố cục/ảnh/hiệu ứng nguồn được giữ nguyên. Bản sao
của mẫu nguồn cũng giữ bảo vệ này. Tạo mẫu mới khi cần cấu hình thiết kế riêng.
Mỗi lần lưu tạo phiên bản; các thiệp khách đang dùng giữ snapshot hiện hữu.

Tại **Khách hàng**, mở hồ sơ để lưu ghi chú, khóa/mở tài khoản hoặc điều chỉnh gói
kèm lý do. Điều chỉnh gói thủ công không tạo chứng từ thanh toán hay doanh thu.
Tại **Thiệp của khách**, kiểm tra URL, trạng thái, lượt mở và RSVP; nhập lý do
khi hỗ trợ đổi đường dẫn, lưu nháp, lưu trữ hoặc xuất bản lại. Đường dẫn đã xuất
bản được giữ cố định. Backend đối chiếu revision trước khi thay đổi và dùng luồng
lịch sử bản nháp hiện có. Nếu báo 409, tải lại dữ liệu rồi xem lại thay đổi trước
khi lưu; giao diện Admin không thay thế trình chỉnh sửa nội dung chi tiết của khách.

## Đối soát, hoàn tiền và gói giá

Mở chi tiết **Đơn hàng** để đối soát. Nhập mã giao dịch ngân hàng, số tiền thực
nhận, tài khoản nhận, chứng từ/tham chiếu sao kê và lý do. Chỉ xác nhận khi đã
kiểm tra chuyển khoản thực tế. Số tiền phải khớp chính xác đơn và tài khoản nhận
đã chụp; mã ngân hàng trùng không được ghi thu lần nữa. Thanh toán cấp quyền lợi
một lần, không tự xuất bản thiệp. Đơn chưa thanh toán có thể hủy kèm lý do.

Để ghi hoàn tiền, thực hiện chuyển khoản hoàn ngoài ứng dụng, sau đó nhập số tiền,
mã giao dịch, chứng từ và lý do trong chi tiết đơn. Có thể ghi từng phần đến tối
đa số đã thanh toán. Ứng dụng lưu chứng từ và bút toán; **không chuyển tiền ngân
hàng**. Đơn hoàn một phần vẫn cho ghi phần còn lại; nhập lại cùng chứng từ không
làm phát sinh khoản hoàn thứ hai.

**Gói & giá** lưu cấu hình có phiên bản. Giá PREMIUM khởi tạo là **299.000đ cho
đơn mới**; đơn cũ, kể cả đơn 399.000đ, giữ nguyên số tiền và snapshot quyền lợi.
Đổi giá/giới hạn áp dụng cho lần mua tiếp theo. Các đơn lịch sử thiếu bằng chứng
không tự được biến thành doanh thu đã xác minh.

## Tài chính và điều chỉnh

**Chi phí vận hành** lưu khoản dự kiến hoặc đã chi, ngày và chứng từ. Khoản dự
kiến có thể xác nhận đã chi khi có bằng chứng. Khoản đã ghi sổ được điều chỉnh
bằng lý do và bút toán đảo; lịch sử vẫn còn. Khi cần sửa số tiền/nội dung, đảo
bản ghi sai rồi tạo bản ghi đúng.

**Vốn đưa vào dự án** ghi riêng góp vốn/hoàn vốn có chứng từ. Vốn không tính vào
doanh thu hoặc lợi nhuận. Tổng quan tài chính dùng thu đã ghi nhận trừ hoàn tiền,
phí thực tế và chi phí đã chi; dòng tiền cộng thêm góp vốn rồi trừ hoàn vốn. Phí
ước tính trong cấu hình không tự tạo bút toán phí thực tế. Đây là sổ quản trị nội bộ.

## Cài đặt và bảo mật

**Thương hiệu & Chung** lưu thông tin hỗ trợ, tên miền và watermark miễn phí.
Watermark công khai được quyết định từ quyền lợi đã mua còn hiệu lực. Bật bảo trì
sẽ chặn cả hai luồng tạo thiệp mới (`POST /invitations` và `POST /invitations/drafts`);
các thiệp đã xuất bản và khu vực Owner tiếp tục hoạt động.

**Kênh thanh toán** cần thông tin ngân hàng thực đã được Owner kiểm tra, gồm BIN,
tài khoản và chủ tài khoản. Ban đầu không có tài khoản ngân hàng mẫu. SePay chỉ
cho bật khi đủ cấu hình nhận webhook và secret riêng trên máy chủ. Dashboard
SePay, tài khoản ngân hàng và chuyển khoản thật **chưa được kiểm chứng live**;
trạng thái đã cấu hình không xác nhận ngân hàng đã kết nối. Xem cách cấp biến môi
trường và hợp đồng API tại [commerce-contract.md](commerce-contract.md).

**Bảo mật chủ sở hữu** quản lý hồ sơ, mật khẩu, mã khôi phục, phiên và nhật ký.
Đổi email cần mật khẩu hiện tại và TOTP; đổi mật khẩu kết thúc mọi phiên Admin.
Thay bộ mã khôi phục làm các mã cũ mất hiệu lực. Nhật ký gộp thao tác nghiệp vụ
với đăng nhập/MFA/đăng xuất và lần xác thực bị từ chối.

Xác nhận thu, ghi hoàn tiền, đổi gói giá và cấu hình thanh toán yêu cầu MFA gần
đây. Khi quá 15 phút, nhập mã Authenticator mới trong hộp xác thực lại rồi chủ động
thực hiện lại thao tác. Nếu mã vừa dùng bị từ chối, đợi mã kế tiếp; không gửi lặp
một mã. Thu hồi phiên hoặc đăng xuất sẽ mất quyền quản trị sau yêu cầu tiếp theo.
