# Local checks

Use existing npm scripts and scripts/backend.ps1 for Java27/Maven. Start local PostgreSQL as needed; apply additive Flyway to an isolated test schema first. Do not print .env values. Run backend unit/security/DB tests, web+admin lint/build, browser390/768/1440 and scripts/verify-workspace.py. Provider simulation uses isolated test records, no production mock paid route. Live receiver/tunnel/SePay verification remains an external deployment check.
