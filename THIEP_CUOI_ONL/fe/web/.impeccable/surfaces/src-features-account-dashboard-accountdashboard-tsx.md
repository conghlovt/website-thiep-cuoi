---
version: 1
slug: src-features-account-dashboard-accountdashboard-tsx
primary_target: src/features/account-dashboard/AccountDashboard.tsx
related_targets: [src/features/account-dashboard, src/features/account, src/styles/lovea-reference-header.css]
---

# Không gian tài khoản Lovea

Mode: Operate. Authenticated couples manage real invitations and responses, with device drafts explicitly labeled. Authority: user screenshot and specs/105-account-dashboard; existing Lovea Wine/Ivory, brand and Inter remain. No Video dạm ngõ, LED, gifts, AI credits, invented balance/notifications.

## Direction contract

THESIS: one practical home for the couple's invitations; clear ownership and next actions replace a promotional page.
OWN-WORLD: white panels, warm neutral workspace, Wine selection/actions, Inter task typography and the existing Lovea wordmark. Fine neutral borders,44px touch controls, tabular counts.
STORY: identify the signed-in person, continue their recent invitation, then review replies or choose the next task in a stable sidebar.
FIRST VIEWPORT:238px sidebar with grouped navigation and account footer;82px desktop toolbar (72px tablet) with real search/help/plan/avatar; greeting and create action above recent invitations plus response summary, quota strip and working shortcuts. Under980px sidebar becomes a named drawer; below700px search takes its own row and panels stack naturally.
FORM: seed: none (pinned), user requests “bên trong logo có như hình ảnh” and names four exclusions. Code-first Operate, responsive adaptation of the supplied layout.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Avatar uses actual Google profile picture or initials, never generated portrait. No new decorative raster required. Loading/error/empty and source labels are part of the design. Existing editor/invitation/public pages retain their composition and animations. Validate keyboard/touch, outside/Escape, plan limits and account changes before handoff.

Follow-up 04/12/2026: avatar disclosure matches the supplied dropdown structure: identity, plan/upgrade; overview, invitations, favorites, create; personal details, own plan; guide; logout.304px max/14px labels/44px actions. Short viewports scroll inside popup; public phone placement stays16px from viewport right. Existing Google accounts with no stored photo get explicit OAuth refresh only when backend googleLinked=true. No invented photo or Google G default, and no AI credits.

Avatar refinement107 (04/12/2026): trigger58×44px above640px,44×44px circle on phone;30px photo, chevron hidden on phone. Flex container removes inline baseline gap. Hero tint/light outline and ivory focus; light/scrolled header and dashboard paper/Wine. Existing profile photo/initials and all dropdown actions stay unchanged. Verify header center alignment, keyboard/touch and short viewport scrolling.
