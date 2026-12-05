# Frontend applications

- [web](web/README.md): Lovea public website, account area, invitation editor and renderer.
- [admin](admin/README.md): independent administration application.

Each app owns its package-lock.json, node_modules and dist. No shared/hoisted install is introduced. Run commands from the application root (one level up) using npm run dev:web, dev:admin, build and lint.
