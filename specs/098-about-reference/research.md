# About reference 098 — audit of product facts and media

Checked 2026-12-04. Graphify query ran before source inspection; relevant graph paths were verified against current source. This audit did not modify application source, original invitation content, or existing user projects.

## Real product capture

- Original: `assets/editor-real.png`, 1600 × 1000.
- Shipping image: `THIEP_CUOI_ONL/frontend/public/media/lovea/about-reference/editor-real.webp`, 168,422 bytes.
- Provenance: `assets/editor-real.provenance.json` and public `.webp.json` sidecar.
- Actual local route `/editor-template/thiep-cuoi-122`, using an isolated Chrome QA profile on debugging port 9350. The editor initialized its normal local QA draft. No explicit Save or Publish action was triggered; no user-profile project was opened.
- Native UI actions only: choose **Lịch & sự kiện**, then **Ruột thiệp (Đóng bìa)** to show the existing clean CL122 opening cover. No source/template mutation, image replacement, DOM masking, fake UI, or image compositing. Conversion to WebP only.
- Visually inspected the complete 1600 × 1000 capture: native editor tools remain present, clean wedding photo on the cover, no AM STUDIO watermark visible. The sample date 16/12/2025 is preserved as actually rendered.
- Existing `/media/lovea/editor-cl122.jpg` is a genuine older editor screenshot, but AM STUDIO appears in its main photograph and thumbnail. It should not be described as a clean current product capture.

## Existing routing and authentication

Source: `frontend/src/app/router/AppRouter.tsx`.

| Purpose | Existing destination |
| --- | --- |
| About | `/ve-lovea` |
| Templates | `/mau-thiep` |
| Pricing | `/bang-gia` |
| Support | `/ho-tro` |
| Articles / guide | `/huong-dan` |
| Register | `/dang-ky` |
| Login | `/dang-nhap` |
| User projects | `/pages` |
| Terms | `/phap-ly?tab=terms` |
| Privacy | `/phap-ly?tab=privacy` |
| Refund / payment policy | `/phap-ly?tab=refund` |
| Existing legal contact tab | `/phap-ly?tab=contact` |

`LegalPage.tsx:13` accepts `terms`, `privacy`, `cookie`, `refund`, `ip`, and `contact`. Its contact copy contains old CineLove hotline/email/address strings; these are existing static claims, not verified new Lovea business contacts. Do not promote them as newly verified Lovea details.

`SupportPage.tsx:132` exposes actual article section `#lovea-support-articles`; its FAQ section currently has no dedicated ID. `LoveaProductProof.tsx:188` exposes Home feature heading `/#lovea-features-title`.

Preserve actual `useAccountSession` / `authService` behavior when rendering authenticated and unauthenticated header actions.

## Social links and language

The current footer (`frontend/src/components/layout/Footer.tsx`) uses internal React Router links and a dynamic copyright year. Inspection of public frontend source found no configured Facebook, YouTube channel, TikTok, or Zalo brand destinations and no functioning language provider/locale switcher. Video embedding or locale-aware sorting elsewhere is not social/profile/language configuration.

Do not invent external brand URLs or an interactive language dropdown. A native Vietnamese label is truthful for the current product; use actual internal support navigation until real public destinations are configured. This audit did not inspect secrets, private environment values, or external service accounts.

## Source-backed decorative palette

Actual `WEDDING_COLOR_PALETTE` at `frontend/src/features/cinelove-editor/CineLoveEditorPage.tsx:165`:

| Color | Editor label |
| --- | --- |
| `#1f2937` | Than cổ điển |
| `#ffffff` | Trắng tinh khôi |
| `#991b1b` | Đỏ rượu vang |
| `#e11d48` | Hồng Ruby |
| `#b45309` | Vàng Hoàng Gia |
| `#78350f` | Nâu trầm ấm |
| `#1e3a8a` | Xanh Navy |
| `#065f46` | Xanh Lá Olive |
| `#5b21b6` | Tím Lavender |
| `#4b5563` | Xám khói |

A floating palette may use these actual colors as an explicitly decorative, `aria-hidden` illustration. Layout thumbnails should use actual editor/template captures. Neither should impersonate new interactive editor functionality.

## Limits

This was a read-only source/media truth audit and an isolated local editor capture, not a cross-browser acceptance test of the new About page. No backend/auth transaction, publication, outbound social target, or translation workflow was tested. Parent task owns final rendered About verification and Graphify refresh.
