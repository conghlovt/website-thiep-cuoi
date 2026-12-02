# Java 27 compatibility maintenance

Date: 2026-11-30

## Requirement and clarification

Update the existing wedding invitation backend to build and run on the installed JDK 27.0.1.1. Scope includes Maven, Windows launchers, necessary dependency compatibility changes, and development documentation. Preserve existing API contracts, business behavior, and unrelated working-tree changes. No preview language features are required.

## Acceptance criteria

- Maven compiles for Java 27 and all existing tests pass.
- Windows backend launchers use the installed JDK 27 rather than JDK 25.
- The packaged backend starts against PostgreSQL; Flyway, catalog JSON loading, authentication, invitation persistence, and API documentation work.
- Verification uses an isolated database and leaves the application database unchanged.

## Constraints review

The workspace constitution is an unfilled template, so no additional concrete architectural constraints can be inferred from it. Follow AGENTS.md: query Graphify before code inspection, preserve existing edits, verify source, refresh the graph after changes.
