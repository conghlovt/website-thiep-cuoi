# Backend

Spring Boot 4.0.10, Java 27 (JDK 27.0.1.1), Maven; mã nguồn theo domain dưới `src/main/java/vn/thiepcuoi`.

Các module `auth`, `user`, `invitation`, `template`, `guest`, `rsvp`, `media`, `order` nhóm controller, DTO, service, entity và repository theo nghiệp vụ. `common` chứa cấu hình, bảo mật và xử lý lỗi. Spring tự phát hiện các thành phần nên thiếu import trực tiếp không đồng nghĩa file thừa.

```powershell
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```

`mvnw.cmd` hiện là launcher Maven cục bộ, dùng JDK tại `C:\Program Files\Java\jdk-27.0.1.1` và Maven cài trên máy này, chưa phải Maven Wrapper với phân phối riêng. Có thể dùng `mvn test` và `mvn spring-boot:run` khi Java 27/Maven đã có trên PATH và `JAVA_HOME` trỏ tới JDK 27. Spring Boot 4 sử dụng Jackson 3 và starter Flyway riêng.

`src/main/resources/application.yml` cấu hình ứng dụng; `db/migration` chứa migration Flyway. Biến môi trường: `DB_URL`, `DB_USER`, `DB_PASSWORD`, `SERVER_PORT`, `CORS_ALLOWED_ORIGINS`, `JWT_SECRET`, `UPLOAD_DIR`. Bật PostgreSQL từ app root: `docker compose up -d postgres`.

`uploads/` chứa media, `target/` là đầu ra Maven. Catalog chuẩn là `../fe/web/src/services/fullTemplateCatalog.json`; bản backend ở `src/main/resources/data/fullTemplateCatalog.json` phải giống nguyên byte. Từ app root, chạy `npm run catalog:sync` để đồng bộ từ bản FE đã review, `npm run catalog:check` để kiểm tra mà không ghi file, và `npm run test:catalog` để chạy kiểm thử. Lệnh sync không tái sinh metadata hoặc sửa database đã seed; initializer chỉ dùng JSON khi chưa có template.

Cổng local mặc định: API `8093`, PostgreSQL `127.0.0.1:15433` (database `wedding_invitation`). Frontend dùng `5183`, admin dùng `5184`; CORS trong `application.yml` và cấu hình MVC dùng chung danh sách origin. Các biến môi trường đã đặt sẽ ghi đè giá trị mặc định này.
