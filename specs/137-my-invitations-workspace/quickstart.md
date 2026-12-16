# Quickstart: Quản lý thiệp của tôi

1. Sign in to the local Lovea web application and open `/dashboard/invitations`.
2. Use status chips, search, and sort; confirm counts and visible cards change together.
3. Open an owned invitation's management page and switch all four tabs; reload and confirm the selected invitation/tab remains.
4. On a published invitation, verify preview, public URL, copy/share feedback, and locally rendered QR. On a draft or device-only invitation, confirm public sharing is not presented as available.
5. Verify guests and RSVP/wish data remain scoped to the selected invitation and show loading, empty, and error states as applicable.
6. Verify publish/unpublish/delete controls use existing owner APIs and confirmation; editor launch preserves the selected invitation.
7. Inspect desktop 1440px and mobile 390px layouts, keyboard focus, tab navigation, and no horizontal overflow.

Build gates from the project constitution: run `npm run build` from `THIEP_CUOI_ONL/fe/web` (including TypeScript compilation), then run the workspace integrity script from the workspace root.
