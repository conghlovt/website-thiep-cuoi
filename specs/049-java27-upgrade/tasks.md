# Java 27 upgrade tasks

- [x] Query Graphify and inspect affected configuration and source.
- [x] Review requirements, compatibility constraints, and implementation plan.
- [x] Update Maven release, compatible dependencies, and Jackson imports.
- [x] Update Windows launchers and Java setup documentation.
- [x] Run mvnw.cmd clean verify: BUILD SUCCESS, 12 tests, zero failures/errors/skips.
- [x] Start packaged JAR with JDK 27.0.1.1 and isolated PostgreSQL database java27_verification_20261130.
- [x] Verify Flyway migrations 1, 2, 3, catalog seeding (188 templates), catalog API, OpenAPI, registration/login, authenticated /auth/me, invitation creation, Instant input, and JSONB editor save/read.
- [x] Stop verification process and drop disposable database.
- [x] Refresh Graphify and inspect final scoped diff; git diff --check passed.

Verification artifacts: backend/target/surefire-reports/ and backend/target/java27-smoke.log (ignored build outputs). Browser/UI verification is outside this backend runtime maintenance scope.
