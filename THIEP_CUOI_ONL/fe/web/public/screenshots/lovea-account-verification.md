# Đồng bộ thanh menu theo Về Lovea

Đã đồng bộ `/dang-nhap` và `/dang-ky` với header của `/ve-lovea` theo yêu cầu mới. Header dùng cùng nguồn CSS được nạp trực tiếp bởi component Header, nên truy cập thẳng trang tài khoản vẫn có đủ kiểu dáng; không phụ thuộc tải trang About trước.

Chung logo, khung89%/max1280px, cỡ chữ, nút pill, biểu tượng UserRound/Sparkles, chiều cao60–78px desktop/64px mobile. Trên điện thoại dùng logo và nút menu Burgundy44px, popup240px với bốn liên kết public và dòng đăng nhập. Đã bỏ biến thể nút chuyển tài khoản/popup264px riêng trong header; form vẫn có liên kết đăng nhập/đăng ký. Nền sáng của tài khoản dùng màu paper/Wine tương ứng trạng thái About sau cuộn; About giữ màu trên hero tối và chuyển màu khi cuộn.

Files: `Header.tsx`, `lovea-reference-header.css` mới, `lovea-about-reference.css` chuyển các quy tắc header sang file chung, `lovea-account-header.css` chỉ còn palette nền sáng, `lovea-account-compact.css` căn top theo chiều cao chung; DESIGN.md/sidecar/surface brief cập nhật hợp đồng hiện hành. Không sửa OAuth hoặc dữ liệu thiệp.

Chrome cục bộ:15 render ở320/390/820/1024/1440px cho cả ba route,12 assertion đạt, không runtime exception. Kiểm tra cùng chiều cao/logo/chữ/bo nút, popup và liên kết, vùng chạm44px, Escape trả focus, chạm ngoài đóng, vẫn đổi sang đăng ký và thấy form/provider, reduced-motion vẫn mở menu. Không tràn ngang. Độ rộng khung desktop có thể lệch theo scrollbar15px của từng trang; cả ba dùng đúng cùng công thức.

TypeScript/oxlint Header/build đạt, build mã thoát0. Detector không có lỗi/cảnh báo, còn2 gợi ý về cỡ chữ được giữ theo mẫu About tham chiếu. Tài liệu scoped đồng bộ và Graphify đã cập nhật/xuất HTML. Workspace gate vẫn có5 lỗi catalog/archive/tool path đã có từ trước, giữ ngoài phạm vi. Chưa kiểm thử thiết bị vật lý hoặc Safari/Firefox; không nhận định toàn bộ WCAG/hiệu năng từ lượt kiểm tra hẹp này.

Preview cục bộ tại `http://localhost:5183/dang-nhap` và `/dang-ky`; chỉ dùng trên máy chạy dự án, chưa xuất bản. Các báo cáo099 là bằng chứng lịch sử; hợp đồng header100 này thay phần menu264px/alternate-header trước đó.


---

# Bàn giao tài khoản Lovea — 04/12/2026

Đã làm lại menu mobile, thu gọn đăng nhập/đăng ký và chuẩn bị tích hợp Google/Facebook thật theo lựa chọn của bạn: **chưa có khóa, làm sẵn mã và hướng dẫn tạo khóa**. Trạng thái cục bộ, chưa xuất bản.

## Giao diện

- Menu tài khoản riêng trên `/dang-nhap`, `/dang-ky`: logo, nút chuyển phương thức tài khoản, menu264px, vùng chạm44px, dấu trang hiện tại; Escape/chạm ngoài/chuyển focus đóng đúng.
- Mobile bỏ ảnh cao và nội dung quảng bá dài; form lên gần đầu trang. Desktop giữ ảnh cưới sạch trong khung gọn, footer ngắn.
- Giữ nhập email/mật khẩu, kiểm tra tên và đồng ý điều khoản khi đăng ký email, hiện/ẩn mật khẩu, trạng thái đang gửi, lỗi và focus. Ô nhập16px, cao44px.
- Nút Google/Facebook phản ánh trạng thái API. Chưa có khóa thì vô hiệu hóa với thông báo rõ; lỗi kết nối có nút thử lại. Không giả lập đăng nhập thành công trong mã sản phẩm.
- Đồng bộ mẫu chữ/màu Lovea; logo Google chính thức và font nút Google Sans tự phục vụ, subset10.272byte kèm OFL. Các trang/thiệp khác giữ phạm vi hiện có.

## OAuth và API

Backend dùng Spring OAuth2 Authorization Code, Google OIDC và Facebook Graph v27.0. Provider secret nằm ở môi trường backend. Không gửi provider token hoặc JWT trong URL. Tra tài khoản theo provider+subject, không tự ghép tài khoản dựa trên email. Lỗi email thiếu/trùng, hủy hoặc hết phiên có mã hữu hạn và lời nhắc rõ.

Sau consent, backend lưu UUID trong session HttpOnly60giây, đổi session ID rồi chuyển về frontend cố định. Frontend đổi phiên một lần qua POST `/api/v1/auth/oauth/exchange`, Origin phải khớp chính xác. API thông thường vẫn dùng Bearer JWT. Đã sửa cấu hình CORS cũ để origin HTTPS được khai báo thực sự có hiệu lực, giữ các pattern phát triển hiện có.

Endpoint providers hiện chạy thật qua `http://localhost:5183/api/v1/auth/oauth/providers`, trả Google/Facebook `enabled:false` vì chưa có khóa. Backend cổng8093 đã kết nối PostgreSQL của dự án cổng15433; migrationV10 bổ sung bảng identity đã chạy. Không tạo ứng dụng hoặc thực hiện consent Google/Meta thay cho bạn.

## Kiểm tra

| Kiểm tra | Kết quả |
|---|---|
| Render hai form | 10/10 tại320,360,390,820,1440px; không tràn ngang; một H1; input44px/16px |
| Menu riêng | 6/6 trường hợp login/register tại320/390/820px, sau tích hợp kiểm tra chạm thật và Escape lại |
| Frontend | 17/17: menu, mode, mật khẩu, pending, lỗi/focus, consent, thành công, retry, hủy, reason lạ, hết hạn, callback, một exchange, trạng thái configured, start route và reduced motion |
| Runtime | Không exception trong lượt browser QA |
| Backend | 39 test đạt; compile đạt |
| API thật qua Vite | 7/7: register, login, me, providers, thiếu handoff401, sai Origin403, provider chưa bật chuyển về lỗi cố định |
| Dữ liệu QA | Tài khoản tạm tạo cho kiểm thử API thật đã xóa đúng một dòng bằng cả UUID và email test; không giữ password/token trong báo cáo |
| Frontend source | TypeScript/build đạt, mã thoát0; lint phần thay đổi sạch |
| Lint toàn app | Không lỗi, còn7 cảnh báo có sẵn ngoài phạm vi |
| Review độc lập | Giao diện: ship; audit bảo mật đã sửa finding CORS và bổ sung3 regression |
| Graphify | Cập nhật2386node/5796cạnh/125cộng đồng; xuất lại HTML |

17 kiểm tra frontend có dùng phản hồi API có kiểm soát cho những trạng thái như callback thành công, provider enabled và lỗi mạng; chúng không thay thế consent với dịch vụ Google/Meta. Bốn ảnh bàn giao chính sau cùng chụp với backend thật đang chạy. Tại390px, ô email login y423px và nút gửi y560px; register email y503px, nút gửi y693px. Input/font/ảnh đã tải trước khi chụp.

## File chính

Frontend: `AccountPage.tsx`; `features/marketing/account/{SocialSignIn,useSocialSignIn,AccountFooter}`; `authService.ts`; Header/Footer/AppRouter; `lovea-account-compact.css`, `lovea-account-header.css`; proxy OAuth trong Vite; font/logo và tài liệu thiết kế scoped.

Backend: `auth/oauth/` gồm client registry, security chain, handlers, profile/identity service, handoff, controller và entity/repository; `SecurityConfig`, `application.yml`, `pom.xml`, migrationV10, sáu lớp test OAuth. Hướng dẫn: `THIEP_CUOI_ONL/backend/OAUTH_SETUP.md`; mẫu biến: `backend/.env.example` không tự nạp.

Spec/plan/tasks và bằng chứng: `specs/099-account-social-auth/`. Không commit/push hoặc xuất bản trong đợt này.

## Còn cần để bật Google/Facebook

1. Tạo Google Web OAuth client và ứng dụng Meta/Facebook Login của bạn.
2. Khai báo đúng callback: `http://localhost:5183/login/oauth2/code/google` và `/facebook` tương ứng. Không trộn hostname localhost/127.0.0.1.
3. Đặt `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` ở môi trường backend; dừng backend cục bộ đang chạy rồi khởi động lại để nhận biến mới. Không đưa Secret vào frontend hoặc chat.
4. Kiểm tra tài khoản test/consent thật, domain HTTPS, policy và yêu cầu của dashboard trước khi mở cho người dùng công khai. Hướng dẫn chi tiết có nguồn chính thức trong `OAUTH_SETUP.md`.

## Giới hạn

Chưa có app credentials nên chưa xác minh consent/token trên Google và Meta thật; đây là bước kích hoạt sau bàn giao theo lựa chọn của bạn. Browser QA bằng Chrome headless và mô phỏng mobile, chưa kiểm thử thiết bị thật/Safari/Firefox hoặc production.

Workspace gate vẫn có5 lỗi cũ: catalog frontend/backend khác nhau; thiếu `reference-assets/archives/chungdoi.com.zip`, `tools/investigation`, `tools/investigation/reference/mehappy_rules.css`, `tools/investigation/baselines/20261111`. Đã giữ chúng ngoài phạm vi.

Preview: localhost5183, API8093; chỉ dùng trên máy chạy dự án. Chưa xác minh từ thiết bị khác.
