# Đăng nhập Google cho Lovea

Đã tích hợp luồng Authorization Code phía backend bằng Spring Security. Không dùng SDK đăng nhập giả, không gửi Client Secret xuống frontend. Nút Google chỉ hoạt động khi backend có đủ cấu hình. Đăng nhập/đăng ký Facebook đã được gỡ; đăng nhập bằng email vẫn hoạt động. File `.env.example` chỉ là mẫu biến môi trường, **Spring không tự nạp file này**.

## 1. Cổng và địa chỉ chính xác

| Thành phần | Cục bộ |
|---|---|
| Frontend | `http://localhost:5183` |
| Backend | `http://localhost:8093` |
| Google redirect URI | `http://localhost:5183/login/oauth2/code/google` |
| Frontend sau đăng nhập | `http://localhost:5183/dang-nhap?oauth=success` |

Chọn cùng hostname `localhost` cho trình duyệt, FE và BE; không trộn với `127.0.0.1`. `OAUTH_FRONTEND_URL` và `OAUTH_CALLBACK_ORIGIN` phải là origin tuyệt đối, không có path/query/fragment. Callback đi qua public origin frontend rồi Vite proxy tới backend; nó được tạo từ cấu hình, không suy ra từ Host/header do trình duyệt gửi. Vite proxy `/api`, `/oauth2` và `/login/oauth2` giúp trình duyệt chỉ dùng một public origin. Backend vẫn chạy cổng 8093. Cookie phiên dùng tên `LOVEA_SESSION` để tránh đụng `JSESSIONID` của ứng dụng khác trên cùng hostname `localhost` (cookie không phân biệt cổng).

## 2. Tạo khóa Google

1. Mở [Google Cloud Console](https://console.cloud.google.com/), tạo hoặc chọn dự án của bạn.
2. Trong Google Auth Platform, cấu hình Branding/Audience: tên Lovea, email hỗ trợ, domain và liên kết chính sách thật khi có. Ở chế độ thử nghiệm, thêm tài khoản vào danh sách test users theo yêu cầu của Google.
3. Tạo OAuth client loại **Web application**. Đặt Authorized JavaScript origin là `http://localhost:5183`; Authorized redirect URI là URL Google trong bảng trên, khớp hoàn toàn.
4. Lưu Client ID và Client Secret vào môi trường backend. Không gửi secret qua chat, commit, ảnh chụp hoặc biến `VITE_*`.

Tài liệu gốc: [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect). Thư viện Spring xác minh ID token, issuer/audience/nonce qua OIDC; tài khoản mới cần email được xác minh.

## 3. Nạp cấu hình và chạy backend

Trong cửa sổ PowerShell riêng, nhập **giá trị thật của bạn** vào biến môi trường rồi chạy Maven từ thư mục backend. Không ghi secret trong lịch sử shell chia sẻ hoặc file có thể commit; có thể dùng trình quản lý secret/service environment thay cho lệnh minh họa.

```powershell
$env:OAUTH_FRONTEND_URL = 'http://localhost:5183'
$env:OAUTH_CALLBACK_ORIGIN = 'http://localhost:5183'
$env:GOOGLE_CLIENT_ID = '<Google Web Client ID>'
$env:GOOGLE_CLIENT_SECRET = '<Google Client Secret>'
$env:OAUTH_COOKIE_SECURE = 'false' # chỉ HTTP localhost
$env:CORS_ALLOWED_ORIGINS = 'http://localhost:5183,http://127.0.0.1:5183'
.\mvnw.cmd spring-boot:run
```

Bỏ trống khóa Google khi chỉ dùng đăng nhập email. Dừng backend đang chạy cổng8093 trước khi chạy lại; khi đổi khóa phải khởi động lại tiến trình để nhận biến mới. Production: dùng origin HTTPS thật, redirect allowlist tương ứng, `OAUTH_COOKIE_SECURE=true` và `CORS_ALLOWED_ORIGINS` chứa origin HTTPS thật, phân cách bằng dấu phẩy nếu có nhiều origin. Session OAuth cần stickiness/shared session nếu chạy nhiều backend instance; cấu hình hiện tại dành cho một instance.

## 4. Luồng và hợp đồng API

### Khởi động bằng tệp Google JSON cục bộ

Có thể đặt tệp Web client tải từ Google Console tại gốc workspace `D:\developer\Website`, rồi chạy từ thư mục backend:

```powershell
.\start-local.ps1
```

Script tự nhận khi có đúng một tệp `client_secret*.json` tại gốc workspace, chỉ nạp Client ID/Secret vào môi trường tiến trình backend. Nếu có nhiều tệp, truyền `-GoogleCredentialsFile '<đường dẫn tệp>'`. `-ValidateOnly` chỉ kiểm tra cấu hình, không chạy server và không in khóa. `-Offline` dùng cache Maven đã có trên máy. Dừng backend cũ trước khi khởi động lại.

Tệp JSON không được commit, không đặt trong fe/web/public và không dùng làm tham số chứa giá trị secret. Script đọc dữ liệu JSON, không thực thi nội dung tệp; biến môi trường trước đó được khôi phục khi backend kết thúc. Khi dùng cấu hình môi trường thủ công, tiếp tục chạy `mvnw.cmd` như phần trên.

- `GET /api/v1/auth/oauth/providers`: `data` là mảng chỉ có Google, dạng `{id:"google",enabled,authorizationUrl}`. Thiếu một trong hai khóa: `enabled:false`, `authorizationUrl:null`. Không có key/token trong phản hồi.
- Bấm nút → `/oauth2/authorization/google` → Google; backend kiểm tra `state`, Google OIDC xác minh identity. Các URL authorization/callback của Facebook cũ trả về lỗi `provider_unavailable`, không chuyển sang Facebook hoặc xử lý tài khoản.
- Backend resolve Google theo cặp `(provider,subject)`, không tự nối với tài khoản đang có dựa vào email. Xung đột email trả `email_conflict`; người dùng dùng phương thức đã đăng ký. Thiếu email trả `email_required`, không dựng email giả. Dữ liệu tài khoản và identity đã có không bị xóa khi gỡ luồng Facebook.
- Backend đổi session ID khi xác thực, lưu UUID người dùng vào session HttpOnly tối đa 60 giây rồi chuyển tới callback frontend cố định. Provider token không được giữ lâu dài; không có provider/app JWT trong URL.
- Frontend gọi `POST /api/v1/auth/oauth/exchange` với cookie (`credentials:include`). Header Origin phải khớp chính xác `OAUTH_FRONTEND_URL`. Handoff chỉ dùng một lần, sau đó session bị hủy. Trả `AuthResponse` Bearer giống đăng nhập email.
- API cũ tiếp tục stateless JWT. OAuth session chỉ nằm trong luồng xác thực; nó không cho phép gọi API riêng nếu thiếu Bearer token.

Các mã callback lỗi hữu hạn: `access_denied`, `provider_unavailable`, `email_required`, `email_unverified`, `email_conflict`, `session_expired`, `oauth_failed`. Không đưa thông báo thô từ nhà cung cấp vào URL/log UI. Exchange sai Origin trả 403; hết hạn, thiếu hoặc dùng lại session trả 401.

## 5. Kiểm tra sau khi có khóa

1. Mở endpoint providers: chỉ có Google, đã cấu hình thì `enabled:true`.
2. Từ `http://localhost:5183/dang-nhap`, bấm Google. Kiểm tra domain Google và màn hình consent của ứng dụng bạn.
3. Thử thành công bằng tài khoản test mới, đăng xuất rồi đăng nhập lại: phải về cùng tài khoản; JWT chỉ nằm trong phản hồi exchange và cơ chế session frontend có sẵn.
4. Thử hủy consent, thiếu quyền email, email trùng tài khoản cũ, reload callback hoặc chờ quá 60 giây: phải có lỗi hữu ích và không đăng nhập nhầm.
5. Kiểm tra trực tiếp bằng thiết bị/browser thật và HTTPS trước khi chuyển Live. Không công bố luồng đăng nhập production đã hoạt động chỉ vì unit/filter tests chạy đạt.

Việc nạp khóa và mở được trang Google chưa thay thế kiểm thử consent/token exchange bằng tài khoản test của bạn. Giữ các bước kiểm tra ở trên trước khi mở công khai.

## 6. Avatar và khu vực tài khoản

Sau email hoặc Google thành công, frontend vào `/dashboard`. Header hiển thị ảnh hồ sơ Google hợp lệ hoặc initials khi thiếu/hỏng ảnh; `/api/v1/auth/me` và AuthResponse bổ sung `avatarUrl` nullable. Ảnh chỉ nhận HTTPS Googleusercontent tối đa2048ký tự; không nhận URL có userinfo/fragment/port ngoài443. Tài khoản Google đã có từ trước cần đăng nhập Google lại để lưu ảnh mới; không giữ provider token để tự truy xuất ảnh.

Dashboard dùng owner-list thiệp và private RSVP theo JWT hiện tại. Private RSVP kiểm tra đúng chủ; public wishes chỉ trả id/tên/lời chúc/thời gian. Hướng dẫn cấu hình này ở backend, không được phục vụ thành trang đăng nhập cho khách.
