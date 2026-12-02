# Java 27 upgrade plan

1. Inspect the Graphify map and actual Maven/launcher configuration.
2. Set the Maven Java release to 27. Spring Boot 3.5.16 documents compatibility only through Java 25; move to the maintenance release 4.0.10, which documents Java 27 support.
3. Adopt the Boot 4 webmvc and Flyway starters, springdoc 3.0.3 for Boot 4, and Jackson 3 imports in the catalog initializer and its test. Keep application DTOs and routes intact.
4. Point local launchers to the installed JDK 27.0.1.1 and route start-backend.bat through the same launcher. Retain the existing local Maven installation.
5. Run clean verify, then run the packaged JAR on port 18080 against a disposable PostgreSQL database. Exercise catalog, OpenAPI, auth/JWT, invitation creation, Instant deserialization, and JSONB editor save/read. Stop the verification process and remove only its database.
6. Update setup documentation and regenerate graphify-out once.

## References

- https://docs.spring.io/spring-boot/3.5/system-requirements.html
- https://docs.spring.io/spring-boot/4.0/system-requirements.html
- https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide
- https://springdoc.org/index.html
