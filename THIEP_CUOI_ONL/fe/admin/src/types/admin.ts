export type PlanCode = 'FREE' | 'BASIC' | 'VIP' | 'PREMIUM';
export type SalePlanCode = Exclude<PlanCode, 'PREMIUM'>;

export type TemplateStatus = 'PUBLISHED' | 'HIDDEN' | 'DRAFT';

export type TemplateCoverLayout = 'SONG_HY' | 'ARCH_STUDIO' | 'EDITORIAL' | 'MINIMAL_TYPE';

export type OpeningEffectType =
  | 'NONE'
  | 'ENVELOPE'
  | 'SLIDING_DOOR'
  | 'CURTAIN'
  | 'PHOTO_FRAME'
  | 'IPHONE_SCREEN'
  | 'MOTION_INTRO'
  | 'PHOTOBOOTH';

export type ScrollEffectPreset =
  | 'FADE_UP'
  | 'PARALLAX_DRIFT'
  | 'SCALE_REVEAL'
  | 'STAGGER_CASCADE'
  | 'SOFT_BLUR';

export interface TemplateDemoImage {
  id: string;
  label: string;
  url?: string;
  palette: [string, string];
  aspect: 'portrait' | 'landscape';
}

export interface TemplateLayoutSection {
  id: string;
  key: string;
  label: string;
  enabled: boolean;
  order: number;
}

export interface AdminTemplate {
  sourceProtected?: boolean;
  id: string;
  code: string;
  slug: string;
  name: string;
  source: 'LOVEA';
  styleLabel: string;
  status: TemplateStatus;
  isFeatured: boolean;
  usageCount: number;
  viewsCount: number;
  cover: {
    layoutVariant: TemplateCoverLayout;
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    envelopeGreeting: string;
    badgeText: string;
    sampleGroom: string;
    sampleBride: string;
    sampleDate: string;
    sampleVenue: string;
  };
  demoImages: TemplateDemoImage[];
  layoutSections: TemplateLayoutSection[];
  openingEffect: {
    type: OpeningEffectType;
    durationMs: number;
    ctaLabel: string;
    autoPlayMusic: boolean;
  };
  scrollEffect: {
    preset: ScrollEffectPreset;
    durationMs: number;
    staggerMs: number;
    repeatOnScroll: boolean;
  };
  updatedAt: string;
  version?: number;
}

export type InvitationStatus = 'PUBLISHED' | 'DRAFT' | 'PUBLISH_ERROR' | 'ARCHIVED';

export interface CustomerInvitation {
  draftRevision?: number;
  id: string;
  customerId: string;
  templateId: string;
  orderId?: string;
  slug: string;
  groomName: string;
  brideName: string;
  weddingDate: string;
  venueName: string;
  planCode: PlanCode;
  status: InvitationStatus;
  publishError?: {
    code: string;
    message: string;
    suggestion: string;
  };
  viewCount: number;
  rsvpCount: number;
  wishesCount: number;
  createdAt: string;
  updatedAt: string;
  version?: number;
}

export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'REVIEW_REQUIRED' | 'PARTIALLY_REFUNDED' | 'REFUNDED' | 'CANCELLED';
export type PaymentChannel = 'VIETQR' | 'SEPAY_AUTO' | 'MANUAL_BANK';

export interface AdminOrder {
  planSnapshot?: AdminPlan | null;
  receiverAccount?: string;
  paymentEvidence?: string;
  refunds?: { id: string; amountVnd: number; reason: string; transactionRef: string; evidence: string; createdAt: string; recordedAt?: string }[];
  id: string;
  orderCode: string;
  customerId: string;
  invitationId?: string;
  planCode: Exclude<PlanCode, 'FREE'>;
  amountVnd: number;
  paymentFeeVnd: number;
  estimatedFeeVnd?: number | null;
  refundedAmountVnd: number;
  paymentStatus: OrderStatus;
  channel: PaymentChannel;
  transactionRef: string;
  transferContent: string;
  bankName: string;
  refundReason?: string;
  refundRequested?: boolean;
  createdAt: string;
  paidAt?: string;
  refundedAt?: string;
}

export interface AdminCustomer {
  accountStatus?: 'ACTIVE' | 'LOCKED' | 'DISABLED';
  id: string;
  fullName: string;
  phone: string;
  email: string;
  weddingDateLabel: string;
  currentPlan: PlanCode;
  notes: string;
  createdAt: string;
}

export interface AdminPlan {
  code: PlanCode;
  name: string;
  badge?: string;
  subtitle: string;
  priceVnd: number;
  originalPriceVnd?: number;
  storageDuration: string;
  maxPhotos?: number;
  maxInvitations: number;
  maxViews?: number;
  templateAccess?: string;
  isPopular?: boolean;
  removeWatermark?: boolean;
  customMusic?: boolean;
  giftQrEnabled?: boolean;
  rsvpExport?: boolean;
  features: string[] | Record<string, boolean>;
  publicFeatures?: string[];
  maxGuests?: number | null;
  durationUnit?: 'HOURS' | 'CALENDAR_YEARS' | 'UNLIMITED';
  durationValue?: number | null;
  active?: boolean;
  recommended?: boolean;
  displayOrder?: number;
  cta?: string;
  version?: number;
  policyVersion?: number;
}

export interface FinanceLedgerEntry {
  recordedAt?: string;
  id: string;
  orderId?: string;
  type: 'REVENUE' | 'REFUND' | 'PAYMENT_FEE' | 'EXPENSE' | 'CAPITAL_IN' | 'CAPITAL_RETURN' | 'REVERSAL';
  cashDirection?: number;
  reversesEntryId?: string;
  label: string;
  amountVnd: number;
  createdAt: string;
  reference: string;
}

export type ExpenseCategory = 'INFRASTRUCTURE' | 'DOMAIN_EMAIL' | 'MARKETING' | 'LICENSE_MEDIA' | 'OTHER';

export interface OperatingExpense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amountVnd: number;
  date: string;
  status: 'PAID' | 'SCHEDULED';
  note: string;
  reason?: string;
  evidence?: string;
  requestId?: string;
}

export interface CapitalFunding {
  id: string;
  title: string;
  type: 'CAPITAL_IN' | 'CAPITAL_RETURN';
  amountVnd: number;
  date: string;
  source: string;
  note: string;
  reason?: string;
  evidence?: string;
  requestId?: string;
}

export interface AdminSessionDevice {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface SecurityAuditLog {
  id: string;
  action: string;
  actor: string;
  ip: string;
  createdAt: string;
}

export interface AdminSettings {
  general: {
    brandName: string;
    tagline: string;
    publicDomain: string;
    supportPhone: string;
    supportEmail: string;
    zaloOaUrl: string;
    freeWatermarkText: string;
    maintenanceMode: boolean;
  };
  payments: {
    bankBin?: string;
    sepayConfigured?: boolean;
    receiverConfigured?: boolean;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    transferPrefix: string;
    sepayEnabled: boolean;
    webhookUrl: string;
    gatewayFeePercent: number;
    refundWindowDays: number;
  };
  security: {
    ownerName: string;
    ownerEmail: string;
    twoFactorEnabled: boolean;
    recoveryCodesRemaining: number;
    lastPasswordChange: string;
    sessions: AdminSessionDevice[];
    auditLogs: SecurityAuditLog[];
  };
}

export interface AdminStoreState {
  templates: AdminTemplate[];
  invitations: CustomerInvitation[];
  orders: AdminOrder[];
  customers: AdminCustomer[];
  plans: AdminPlan[];
  ledgerEntries: FinanceLedgerEntry[];
  expenses: OperatingExpense[];
  fundings: CapitalFunding[];
  settings: AdminSettings;
}
