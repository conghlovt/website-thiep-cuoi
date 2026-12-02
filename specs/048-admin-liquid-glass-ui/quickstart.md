# Quickstart Validation Guide: Liquid Glass Admin Frontend

## 1. Prerequisites & Startup

```powershell
cd THIEP_CUOI_ONL/frontend-admin
npm install
npm run dev
```

Open `http://localhost:5174/admin`.

## 2. Build & Type Check

```powershell
cd THIEP_CUOI_ONL/frontend-admin
npm run build
```

Expected: `tsc -b` and `vite build` exit with code `0` and emit `dist/`.

## 3. End-to-End Verification Scenarios

1. **Overview Triage (`/admin`)**:
   - Confirm pending VietQR order (`ORD-2612-0891`) directly from "Việc cần xử lý".
   - Verify pending count decreases, monthly collected revenue increases, and refresh page (`F5`) to verify `localStorage` persistence.
2. **Template Studio (`/admin/templates`, `/admin/templates/new`, `/admin/templates/:id`)**:
   - Open an existing template, change cover layout variant, toggle a layout section, switch opening effect (`SLIDING_DOOR` / `CURTAIN`) and scroll preset, click **"Phát lại mở bìa"** and **"Cuộn thử tự động"** on the right-hand phone preview, then save and toggle publish/hide.
3. **Invitations & Orders (`/admin/invitations`, `/admin/orders/:id`)**:
   - Filter `Lỗi xuất bản` on `/admin/invitations`, open detail, fix slug & republish.
   - Open a `PAID` order on `/admin/orders/:id`, trigger refund with reason, verify status becomes `Đã hoàn tiền` and `/admin/finance` reflects the refund.
4. **Finance & Capital (`/admin/finance`, `/admin/finance/expenses`, `/admin/finance/funding`)**:
   - Add an operating expense and a capital contribution; verify `/admin/finance` KPIs (`Chi phí vận hành`, `Vốn đã đưa vào`, `Số dư quỹ thực tế`) update accurately.
5. **Settings & Theme Toggle (`/admin/settings/general`, `/payments`, `/security`)**:
   - Toggle **Frosted Daylight Pearl** ↔ **Obsidian Dark Glass** in the top bar.
   - Update bank account in `/admin/settings/payments` and toggle 2FA in `/admin/settings/security` to see a new audit log entry.
   - Click **"Khôi phục dữ liệu mẫu"** to return to clean seed state.
