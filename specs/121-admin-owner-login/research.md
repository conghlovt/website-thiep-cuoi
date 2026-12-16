# Decisions

Current App default shows ControlCenterUnavailable; there is no auth UI/proxy. Existing
AdminShell depends on mock store, so real AuthApp must be separate. Use current identity/
tokens and real counts. Dedicated cookie chain avoids customer JWT/OAuth regression.
Existing users role/status and BCrypt suffice, no duplicate account table. Original MFA
requirement remains; local credential choice does not waive it. Standalone Boot jar has
PropertiesLauncher for privileged setup. Separate ignored local AES key from JWT key.

References reviewed: [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238.html) for the TOTP
time-step algorithm; [Spring Security Java configuration](https://docs.spring.io/spring-security/reference/servlet/configuration/java.html)
for ordered security chains. Independent RFC calculations in Java/Node validate actual
codes rather than only calling the implementation helper under test.
