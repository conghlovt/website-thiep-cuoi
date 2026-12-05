# Compatibility contract

- Web 5183, admin 5184, API 8093, PostgreSQL host 15433.
- Public URLs, route paths, OAuth callback/proxy origins and upload URLs unchanged.
- Compose working directory/project/volume unchanged; no down -v, DB reset or migration.
- Existing start-all.bat/start-frontend.bat/start-backend.bat entry filenames retained.
- Application source imports and feature/domain ownership preserved.
- Static HTML preparation, secret-file/path traversal guards preserved in extracted plugin.
- Legacy cleanup operation destinations are mapped through an explicit path translation; historical evidence itself is not modified and missing paths are not waived.
- Verification scripts return real nonzero status on failure; no baseline suppression.
