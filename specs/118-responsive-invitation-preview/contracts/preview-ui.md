# UI Contract: Invitation Preview

## Toolbar and dialog

- Keep an accessible preview heading, temporary guest field, device selector, replay, demo toggle, original-template action, and close action.
- Keep the native dialog and page-owned focus return, iframe Escape forwarding, readiness/retry, and demo callbacks.
- All targets are at least 44px with visible focus; mobile input text is 16px. Groups wrap within safe areas and a bounded controls region, leaving remaining height for the stage. Mobile is full bleed and short landscape uses a compact bar; loading/retry controls remain outside scaling.
- Expose selected device and active toggle states. Pending/failed actions cannot report success.
- Keep real 390/768/1200px device widths. Device/resize changes do not alter iframe src/key/ref/document.
- Inline demo transport retains reachable play/pause, replay, mute/unmute, speed, progress/status, and exit. It stays present while paused; playback begins only from a user action.

## Shared surround and consumers

- Export `resolveInvitationSurround` and `installInvitationSurround` in `src/features/invitation/invitationSurround.ts`.
- Resolve only validated solid colors or gradients with validated color stops from an optional loaded document and already available template slug/color/accent metadata; reject URLs.
- Precedence: usable loaded cover/source palette→reviewed V5→catalog→neutral. No resource fetch or fallback-template identity substitution.
- Installer uses an identifiable, idempotent, disposable html/body style within `@media (min-width: 601px)`. Do not style template roots/content, inject CSS urls/background photos, open the envelope, or modify animation.
- LoveaEditorPage applies the palette to its stage and loaded document after existing design application.
- InvitationViewPage applies the helper to its loaded canvas document using current source identity and cleanup. Published-data authority, errors, guest resolution, structured rendering, and routes remain unchanged.
- LoveaFeedPreview is the third consumer: apply the shared surround to its main background and use a readable local rail foreground only. Do not change feed layout, invitation source/key, or lifecycle. Optional `getInvitationSurroundForeground(background, preferred?)` checks contrast across gradient stops. Shell/embedded wide-surround rules share the 601px threshold.

## Business boundaries

No API/auth/DTO/database/catalog identity/draft format/real guest submission/publication/deployment changes. Preserve dirty feature 116/117 work and canonical assets.
