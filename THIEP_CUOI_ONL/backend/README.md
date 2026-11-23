# Backend

Spring Boot, Java 25, Maven; mã nguồn theo domain dưới `src/main/java/vn/thiepcuoi`.

Các module `auth`, `user`, `invitation`, `template`, `guest`, `rsvp`, `media`, `order` nhóm controller, DTO, service, entity và repository theo nghiệp vụ. `common` chứa cấu hình, bảo mật và xử lý lỗi. Spring tự phát hiện các thành phần nên thiếu import trực tiếp không đồng nghĩa file thừa.

```powershell
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```

`mvnw.cmd` hiện là launcher Maven cục bộ, dùng Java/Maven cài trên máy này, chưa phải Maven Wrapper với phân phối riêng. Có thể dùng `mvn test` và `mvn spring-boot:run` khi Java25/Maven đã có trên PATH.

`src/main/resources/application.yml` cấu hình ứng dụng; `db/migration` chứa migration Flyway. Biến môi trường: `DB_URL`, `DB_USER`, `DB_PASSWORD`, `SERVER_PORT`, `CORS_ALLOWED_ORIGINS`, `JWT_SECRET`, `UPLOAD_DIR`. Bật PostgreSQL từ app root: `docker compose up -d postgres`.

`uploads/` chứa media, `target/` là đầu ra Maven. Catalog backend ở `src/main/resources/data/fullTemplateCatalog.json`; cần đồng bộ file này khi sinh lại catalog frontend.
