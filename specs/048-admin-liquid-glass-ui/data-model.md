# Data Model: Liquid Glass Admin Portal

## 1. Entities & Relationships

```text
AdminPlan (code: FREE | BASIC | PREMIUM)
  ▲
  │ uses planCode
  ├──────────────────────────────────┐
  │                                  │
AdminTemplate ◄─── templateId ─── CustomerInvitation ─── userId ───► AdminCustomer
                                     ▲                                     ▲
                                     │ invitationId                        │ customerId
                                     └────────────── AdminOrder ───────────┘
                                                        │
                                       (confirm/refund) ▼
                                               FinanceLedgerEntry

OperatingExpense (independent operational outflows)
CapitalFunding   (independent owner capital injections / withdrawals)
AdminSettings    (singleton platform general, payments, security config + audit logs)
```

## 2. Entity Definitions

### `AdminTemplate`
- `id: string`, `code: string`, `slug: string`, `name: string`
- `source: 'CHUNGDOI' | 'CINELOVE'`
- `styleLabel: string`, `tier: 'FREE' | 'BASIC' | 'PREMIUM'`
- `status: 'PUBLISHED' | 'HIDDEN' | 'DRAFT'`
- `isFeatured: boolean`, `usageCount: number`, `viewsCount: number`
- `cover: { layoutVariant: 'SONG_HY' | 'ARCH_STUDIO' | 'EDITORIAL' | 'MINIMAL_TYPE'; primaryColor: string; secondaryColor: string; backgroundColor: string; textColor: string; envelopeGreeting: string; badgeText: string; sampleGroom: string; sampleBride: string; sampleDate: string; sampleVenue: string }`
- `demoImages: Array<{ id: string; label: string; url?: string; palette: [string, string]; aspect: 'portrait' | 'landscape' }>`
- `layoutSections: Array<{ id: string; key: string; label: string; enabled: boolean; order: number }>`
- `openingEffect: { type: OpeningEffectType; durationMs: number; ctaLabel: string; autoPlayMusic: boolean }`
- `scrollEffect: { preset: ScrollEffectPreset; durationMs: number; staggerMs: number; repeatOnScroll: boolean }`
- `updatedAt: string`

### `CustomerInvitation`
- `id: string`, `customerId: string`, `templateId: string`, `orderId?: string`
- `slug: string`, `groomName: string`, `brideName: string`, `weddingDate: string`, `venueName: string`
- `planCode: 'FREE' | 'BASIC' | 'PREMIUM'`
- `status: 'PUBLISHED' | 'DRAFT' | 'PUBLISH_ERROR' | 'ARCHIVED'`
- `publishError?: { code: string; message: string; suggestion: string }`
- `viewCount: number`, `rsvpCount: number`, `wishesCount: number`
- `updatedAt: string`, `createdAt: string`

### `AdminOrder`
- `id: string`, `orderCode: string`, `customerId: string`, `invitationId?: string`, `planCode: 'BASIC' | 'PREMIUM'`
- `amountVnd: number`, `paymentFeeVnd: number`, `refundedAmountVnd: number`
- `paymentStatus: 'PENDING' | 'PAID' | 'REFUNDED' | 'CANCELLED'`
- `channel: 'VIETQR' | 'SEPAY_AUTO' | 'MANUAL_BANK'`
- `transactionRef: string`, `transferContent: string`, `bankName: string`
- `refundReason?: string`, `refundRequested?: boolean`
- `createdAt: string`, `paidAt?: string`, `refundedAt?: string`

### `AdminCustomer`
- `id: string`, `fullName: string`, `phone: string`, `email: string`, `weddingDateLabel: string`
- `currentPlan: 'FREE' | 'BASIC' | 'PREMIUM'`
- `notes: string`, `createdAt: string`

### `AdminPlan`
- `code: 'FREE' | 'BASIC' | 'PREMIUM'`, `name: string`, `badge?: string`, `subtitle: string`
- `priceVnd: number`, `originalPriceVnd?: number`, `storageDuration: string`
- `maxPhotos: number`, `maxInvitations: number`, `maxViews: number`, `templateAccess: string`
- `isPopular: boolean`, `removeWatermark: boolean`, `customMusic: boolean`, `giftQrEnabled: boolean`, `rsvpExport: boolean`
- `features: string[]`

### `FinanceLedgerEntry`, `OperatingExpense`, `CapitalFunding`
- `FinanceLedgerEntry`: `id`, `orderId?`, `type: 'REVENUE' | 'REFUND' | 'PAYMENT_FEE'`, `label`, `amountVnd` (signed or categorized), `createdAt`, `reference`
- `OperatingExpense`: `id`, `title`, `category: 'INFRASTRUCTURE' | 'DOMAIN_EMAIL' | 'MARKETING' | 'LICENSE_MEDIA' | 'OTHER'`, `amountVnd`, `date`, `status: 'PAID' | 'SCHEDULED'`, `note`
- `CapitalFunding`: `id`, `title`, `type: 'CAPITAL_IN' | 'CAPITAL_RETURN'`, `amountVnd`, `date`, `source`, `note`

### `AdminSettings`
- `general`: `brandName`, `tagline`, `publicDomain`, `supportPhone`, `supportEmail`, `zaloOaUrl`, `freeWatermarkText`, `maintenanceMode`
- `payments`: `bankName`, `accountNumber`, `accountHolder`, `transferPrefix`, `sepayEnabled`, `webhookUrl`, `gatewayFeePercent`, `refundWindowDays`
- `security`: `ownerName`, `ownerEmail`, `twoFactorEnabled`, `recoveryCodesRemaining`, `lastPasswordChange`, `sessions[]`, `auditLogs[]`

## 3. State Transitions & Cross-Entity Invariants
1. **Confirm Order Payment (`PENDING` → `PAID`)**:
   - Updates `order.paymentStatus = 'PAID'`, sets `paidAt`.
   - Appends a `REVENUE` entry (`+amountVnd`) and a `PAYMENT_FEE` entry (`-paymentFeeVnd`) to `ledgerEntries`.
   - If linked `invitationId` exists, upgrades `invitation.planCode = order.planCode` and promotes `DRAFT` → `PUBLISHED` (unless `PUBLISH_ERROR` remains).
2. **Process Order Refund (`PAID` → `REFUNDED`)**:
   - Validates `0 < refundAmount <= order.amountVnd` and non-empty `reason`.
   - Updates `order.paymentStatus = 'REFUNDED'`, `refundedAmountVnd`, `refundReason`, `refundRequested = false`, `refundedAt`.
   - Appends a `REFUND` entry (`-refundAmount`) to `ledgerEntries`.
3. **Fix & Republish Invitation (`PUBLISH_ERROR` → `PUBLISHED`)**:
   - Updates `slug` if supplied, clears `publishError`, sets `status = 'PUBLISHED'`.
