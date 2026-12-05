# Implementation Plan: Compact account and OAuth

## Summary
Retain current identity while making account tasks compact and immediately accessible. Add real server-owned Google/Facebook authentication without leaking tokens into URLs, broadening API sessions or silently claiming missing credentials work.

## Technical Context
React19/TypeScript/Vite8/Lucide frontend. Spring Boot4.0.10/Java27, BCrypt/JWT, PostgreSQL, Flyway V1–V9. FE5183, BE8093, database15433. AuthResponse `{token,user}` under existing ApiResponse envelope. Existing root changes are preserved.

## Constitution Check
Feature ownership stays marketing/auth; native labels/focus/44px touch/16px inputs. Security-sensitive behavior gets meaningful tests. No external registration/deploy or speculative account-linking UI. Existing source/build/workspace gates retained; known catalog/archive workspace failures are not repaired in this scope.

## Project Structure
Frontend: AccountPage, small social-account controller/component, authService typed methods, scoped compact CSS. Header owner adds only account-route mobile variant in Header+newCSS. Backend owner adds OAuth2 client dependency, isolated security chain, conditional registrations/properties, provider status/exchange endpoints, identity entity/repo/FlywayV10, validators/handlers/tests/config example.

## Contracts and Security
GET `/api/v1/auth/oauth/providers` → provider metadata: id `google|facebook`, enabled:boolean, authorizationUrl when enabled. Start URL is backend-owned relative `/oauth2/authorization/{provider}`; frontend must navigate through Vite proxy for both `/oauth2` and `/login/oauth2` or use documented backend origin. Fixed FE callback `/dang-nhap?oauth=success|error&reason=<finite-code>`; do not return arbitrary redirect targets/provider raw errors. POST `/api/v1/auth/oauth/exchange` sends credentials and returns AuthResponse; exact frontend Origin required, pending identity60s and atomic single use. Provider identity repeat login resolves same user; existing email collision is rejected rather than auto-linked. Google requires verified identity email; Facebook missing email fails gracefully, no fake email. Details and sources go to backend research/setup doc.

## Verification
Baseline and after renders; keyboard/touch/menu, form nativevalidation/toggle, controlled API pending/error/callback tests, real disabled-provider HTTP status, local email integration when backend reachable. Provider real redirects and token verification tests use explicit test stubs without pretending production sign-in. Final report separates implementation-ready from live app-console activation requiring credentials. No provider credentials in screenshots/logs. Refresh Graphify once after final source.

## Complexity Tracking
One isolated OAuth security chain is required because existing application uses stateless Bearer JWT. No new global state library, popup SDK, account-linking subsystem or UI identity replacement.
