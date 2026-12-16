# Operations audit — Lovea Control Center

Audit date: 2026-12-06 (Asia/Saigon). Scope: repository infrastructure, deployment, configuration, migration setup and test execution prerequisites. This report records the starting state before the Control Center implementation. Read-only inspection of source; no application data or environment configuration was changed. Credential files and secret values were not inspected.

## Findings

| Area | Evidence | Status | Missing / risk | Priority |
|---|---|---|---|---|
| Local service layout | `THIEP_CUOI_ONL/README.md:5`, `package.json:6`, `docker-compose.yml:2` | PARTIAL | Separate web/admin/API commands exist; Compose starts PostgreSQL only. No packaged deployment for API or either frontend. | P1 |
| Java toolchain | `be/pom.xml:20`, `be/README.md:12` | PARTIAL | Java 27 and Maven installed locally. `mvnw.cmd` is a machine-specific launcher rather than a portable wrapper distribution. | P1 |
| Environment separation | `be/src/main/resources/application.yml:1` | PARTIAL | Environment variables exist, but no separate development/testing/staging/production profile files were found. Default database and OAuth cookie configuration are intended for localhost; require production validation. | P0 |
| PostgreSQL / Flyway | `application.yml:11`, `application.yml:18`, migrations V1–V17 | PARTIAL | JPA validates; Flyway enabled. Migration chain execution on a clean disposable schema and upgrades must be checked for each release. `baseline-on-migrate: true` should be an explicit deployment decision, not an accidental production baseline. | P0 |
| Migration conventions | `V1__init_schema.sql:4`, `:38`, `:102`; V12–V16 | PARTIAL | UUID keys, timestamptz, foreign keys, monetary NUMERIC and useful indexes exist. New security/payment/finance tables and their integrity constraints are absent from the starting migration chain. Never rewrite applied migrations. | P0 |
| CI/CD | root and app `.github/` contain `modernize/`; no `.github/workflows/` found | MISSING | No executable install/lint/build/test/migration/security/deploy pipeline or Owner approval gate identified. | P0 |
| Backup and restore | no backup/deploy scripts or backup service found in active scripts/Compose | MISSING | No scheduled database/media backup, retention, encryption, restore exercise, RPO/RTO evidence, alerting or rollback automation. | P0 |
| Runtime monitoring | `be/pom.xml` dependencies and configuration | MISSING | No actuator/health/readiness, structured alert pipeline, metrics or operational dashboard integration identified. Container has no configured healthcheck. | P1 |
| CORS / secure cookies | `application.yml:33`, `:45`; `common/config/SecurityConfig.java:94` | PARTIAL | Configurable origins exist. Security config adds broad localhost/LAN patterns independent of production. OAuth secure cookie defaults false; production must enforce HTTPS. | P0 |
| JWT secret | `application.yml:48`, `common/security/JwtSecretIsolationTest.java` | PARTIAL | Secret required from environment; no committed fallback in application config. Existing access-token expiry defaults to 7 days. No refresh/session lifecycle in starting state. | P0 |
| Object storage / media backup | `application.yml:50`, `MediaService` | PARTIAL | Local upload directory configured. No production object-storage/CDN configuration or disaster-recovery evidence found. | P1 |
| Backend unit/security tests | `be/src/test/java/`; `be/pom.xml:81` | PARTIAL | Existing JUnit/Spring tests for auth/OAuth, invitation ownership/revisions, media, RSVP, template catalog. No payment/finance/Admin coverage in starting state. Execution results handled separately by root agent. | P0 |
| Database integration tests | `EditorDatabaseFlowTest.java:23`, `LoveaBrandDatabaseTest.java:25` | PARTIAL | Explicit opt-in tests migrate isolated UUID-named schemas and exercise API flows. Default `mvn test` skips them unless `LOVEA_DB_QA=true`; skipped is not a pass. | P0 |
| Browser regression | `tests/layout-qa/README.md:3` | PARTIAL | Existing Chrome CDP scripts cover templates, animation, preview, editor, geometry and public pages. Shared CDP port 9333 requires sequential execution; no automated Control Center E2E suite identified. | P1 |
| Performance/load | `tests/layout-qa/run-*-benchmark*`, historical evidence | UNVERIFIED | Existing browser geometry/animation benchmarks do not establish production throughput or a business-volume database baseline. | P1 |
| Workspace preservation | `scripts/verify-workspace.py` | PARTIAL | Executed successfully below. It protects archives/catalog routes and historical path policy; it is not a backend or Admin feature acceptance test. | P0 |

Paths in the table are relative to `THIEP_CUOI_ONL/` except root `.github/` and `scripts/verify-workspace.py`.

## Executed baseline

Executed in `D:/developer/Website`; commands did not change application data:

| Command | Result |
|---|---|
| `java -version` | Java 27.0.1.1, Oracle JDK, available. |
| `mvn -version` | Apache Maven 3.9.9, Java 27.0.1.1, Windows 11 amd64. |
| `node --version` | v24.14.1. |
| `npm --version` | 11.11.0. |
| `docker version --format '{{.Client.Version}} / {{.Server.Version}}'` | 29.9.3 / 29.9.3; daemon available. |
| `docker compose -f THIEP_CUOI_ONL/docker-compose.yml ps --format json` | Existing PostgreSQL 16 Alpine container running; database port bound to `127.0.0.1:15433`. This checks container presence only, not migration correctness or recovery. |
| `python scripts/verify-workspace.py` | Exit 0, 5 original archives, 157 catalog demos, FE/BE catalogs equal, zero failures. Four historical artifact warnings accepted by existing retention policy. |
| Graphify query `deployment docker CI migration testing configuration operations` | 3294-node shared graph; identified Compose, V1 schema and security/test connections. Broad query output truncated; direct source inspection supplied evidence. |

Workspace warnings refer to historically removed `chungdoi.com.zip`, `tools/investigation`, its reference stylesheet and historical baseline directory. These were not restored or represented as current assets. Strict-history verification was not requested or run.

Backend, frontend build/lint, browser tests, database migrations, load tests and restore tests were not executed by this audit agent. Other feature reports must record their actual results separately. No status above is marked COMPLETE.

## Commands for controlled verification

Use the installed Java 27/Maven toolchain. From application root:

```powershell
npm run lint
npm run build
npm run test:be
npm run catalog:check
npm run test:catalog
```

For database integration, use a designated disposable test database and explicit safe configuration, then opt in:

```powershell
$env:LOVEA_DB_QA = 'true'
mvn -f be/pom.xml test
```

Do not populate test configuration with live customer database credentials. Existing database tests use isolated schemas, but they still connect to the database configured by the environment. `EditorDatabaseFlowTest` currently leaves its uniquely named test schema for evidence; unlike `LoveaBrandDatabaseTest`, it has no final schema cleanup. CI should use an ephemeral test database or add bounded cleanup in a separately reviewed change.

For existing browser regression, first start web locally on port 5183 and run CDP scripts sequentially as documented in `tests/layout-qa/README.md`. Use admin port 5184 for the forthcoming Control Center browser suite. Historical screenshot artifacts are not evidence that a new change passed.

## Release blockers and dependencies

1. Implement security boundaries, Owner bootstrap, real session lifecycle and the backend Admin contract before exposing Control Center to the internet.
2. Add isolated profile configuration with explicit origins, strong JWT/MFA secrets and secure cookies. The local database defaults are development conveniences; no external credential was requested or read during this audit.
3. Add repeatable CI including clean/upgrade migration checks, anonymous/USER/OWNER authorization cases and payment webhook concurrency/idempotency tests.
4. Package frontend/API release artifacts with verified environment injection, approved migration execution, healthchecks, smoke tests and versioned rollback artifacts.
5. Define a backup destination/retention policy and prove database plus media restoration in an isolated environment. A successful `pg_dump` alone does not satisfy recoverability.
6. Obtain staging/production host access, domain/TLS, production database/media storage, OAuth redirect setup and SePay webhook configuration through the Owner's established secret-management process. Their actual availability is UNVERIFIED; do not invent production results or use unrelated workspace secrets.
7. Add monitoring for API errors, failed jobs, webhook reconciliation, backup failure and storage usage. Record measured baseline environment/data volumes before setting production load claims.

This audit does not authorize production merge/deployment; the master prompt requires explicit Owner approval for those actions.
