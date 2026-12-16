# Sửa khởi động Maven trực tiếp — 08/12/2026

`mvn spring-boot:run` trước đây không nạp khóa của launcher local nên dừng ở
`Could not resolve placeholder 'JWT_SECRET'`. Đã sửa plugin Maven để truyền vị trí
`be/.env` vào JVM, chỉ khi dùng các goal chạy ứng dụng của plugin. Cấu hình chính
`application.yml` vẫn yêu cầu khóa được cấp; không thêm khóa mặc định vào source.

`start-local.ps1 -PrepareOnly` chuẩn bị `.env` riêng bằng các khóa local hiện có,
cookie HTTP, origin Admin và OAuth local đã cấu hình. File được Git bỏ qua, áp
quyền truy cập riêng trước khi ghi nội dung; không đóng gói vào JAR. Cấu hình người
dùng hiện hữu không bị ghi đè; không xuất các khóa môi trường được cấp riêng vào
file local. Biến môi trường vẫn ưu tiên hơn giá trị trong file.

Máy hiện tại đã chuẩn bị file, do đó chạy từ thư mục `be`:

```powershell
mvn spring-boot:run
```

Kiểm tra thực tế:

- Dừng instance chạy bằng launcher và khởi động lại bằng đúng lệnh trên, trong
  terminal không có `JWT_SECRET` hoặc `ADMIN_MFA_KEY` được export. Backend chạy
  tại 8093, PostgreSQL kết nối và 23 migration được xác nhận, không cần migrate mới.
- API bảng giá, OAuth providers và phiên Admin: HTTP 200; workspace ẩn danh: 401;
  CORS preflight PUT từ `localhost:5184`: 200.
- `LocalMavenConfigurationTest` và `JwtSecretIsolationTest`: 3 PASS, bao gồm nạp
  file không có phần mở rộng, cookie HTTP và ưu tiên biến môi trường.
- Chuẩn bị lại không thay `.env`; JWT/MFA khớp hai file khóa gốc. Hai file khóa
  giữ nguyên thời gian sửa; không đổi tài khoản, mật khẩu hoặc MFA Owner.

Tham khảo cơ chế [cấu hình Maven của Spring Boot](https://docs.spring.io/spring-boot/maven-plugin/run.html)
và [cấu hình ngoài ứng dụng](https://docs.spring.io/spring-boot/reference/features/external-config.html).
Chạy JAR/staging/production tiếp tục dùng cấu hình bảo mật riêng của môi trường.
