# Auth mobile header verification

Changed only `frontend/src/components/layout/Header.tsx` and new `frontend/src/styles/lovea-account-header.css`.

Exact login/register routes get a compact mobile header with the existing Lovea brand, alternate account action and menu. The generic create action is hidden only on those mobile routes. Header inner height64px, rendered total65px including border. Alternate action and menu targets44px. Dropdown264px wide, right16px, top72px, height256px in the unsigned-in state. Four public links plus two native account links; the current account route has `aria-current=page`.

Outside pointer or focus leaving the header closes the dropdown without stealing focus. Escape closes and returns focus to the menu button. Public/account link clicks close before navigation. Signed-in actions remain the existing ones inside the mobile menu; no authentication implementation changed here.

Chrome headless with touch emulation tested320/390/820px on both login/register. All six cases: no horizontal overflow; correct alternate action/current state; all menu targets44px; Escape/focus return, outside pointer, outside focus and route dismissal pass. About/catalog routes contain no auth-header class/alternate action. Zero runtime exceptions in the final QA run.

TypeScript project build and Header oxlint passed; scoped diff whitespace check passed. Evidence: `qa.json`, `qa.log`, native screenshots in `evidence/`. Captures reflect the form present during this isolated menu pass; parent owns subsequent form/OAuth integration and its final screenshots. No physical-device or cross-browser claim.
