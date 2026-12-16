---
version: 1
slug: preview-ui109
primary_target: src/features/invitation/LoveaFeedPreview.tsx
related_targets: [src/components/common/InvitationDemoModal.tsx, src/components/common/ModalSurface.tsx, src/features/invitation/loveaFeedLayout.css, src/features/invitation/PreviewSidePanel.tsx, src/pages/TemplateFeedPreviewPage.tsx, src/pages/InvitationViewPage.tsx]
---

# Preview UI remediation109

Mode: Operate. User asks Impeccable audit and Spec Kit recording/fixes across frontend screens. Keep existing Lovea cinematic identity and invitation artwork. Authoritative scoped rules: src/features/invitation/DESIGN.md. Reference public DESIGN.md remains intact.

Phone/tablet must expose back/select and actual QR/wish panels. Native dialog owns focus/scroll/Escape stack; underlying card preview must not reclaim keyboard focus. iframe stays a stable sibling of auxiliary panel. Sharing identifies the selected template, not the catalog page underneath. Public errors/unknown template identity have recovery instead of random wedding fallback. Snapshot source/template code remains the explicitly published version.

Proof: specs/109-all-screen-ui-audit/browser-checks and verification.vi.md. Baseline24screens×5viewports; final matrix/interaction/identity checks have independent records. Physical devices, Firefox/WebKit and live account publication remain separate from headless fixture evidence. No admin, original assets, marquee/controller or new backend writes in this scope.

## Template detail refinement130

Restore TemplateCardLivePreview detail mode as explicitly requested. The detail dialog uses the existing wine/ivory palette, a single preview and concise summary, QR and account-backed saving; selection and full preview stay visible in a footer. Mobile scrolls preview and information together. Mock user counts were explicitly authorized by the user for this surface and remain deterministic per template; they are not analytics responses. L53 envelope names use local Noto Serif with Vietnamese glyphs. Keep native RSVP API wiring and omit injected response toolbar/modal.
