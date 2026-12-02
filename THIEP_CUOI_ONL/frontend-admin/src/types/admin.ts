export type PlanCode = 'FREE' | 'BASIC' | 'PREMIUM';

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
  id: string;
  code: string;
  slug: string;
  name: string;
  source: 'CHUNGDOI' | 'CINELOVE';
  styleLabel: string;
  tier: PlanCode;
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
}

export type InvitationStatus = 'PUBLISHED' | 'DRAFT' | 'PUBLISH_ERROR' | 'ARCHIVED';

export interface CustomerInvitation {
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
}

export type OrderStatus = 'PENDING' | 'PAID' | 'REFUNDED' | 'CANCELLED';
export type PaymentChannel = 'VIETQR' | 'SEPAY_AUTO' | 'MANUAL_BANK';

export interface AdminOrder {
  id: string;
  orderCode: string;
  customerId: string;
  invitationId?: string;
  planCode: Exclude<PlanCode, 'FREE'>;
  amountVnd: number;
  paymentFeeVnd: number;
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
  maxPhotos: number;
  maxInvitations: number;
  maxViews: number;
  templateAccess: string;
  isPopular: boolean;
  removeWatermark: boolean;
  customMusic: boolean;
  giftQrEnabled: boolean;
  rsvpExport: boolean;
  features: string[];
}

export interface FinanceLedgerEntry {
  id: string;
  orderId?: string;
  type: 'REVENUE' | 'REFUND' | 'PAYMENT_FEE';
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
}

export interface CapitalFunding {
  id: string;
  title: string;
  type: 'CAPITAL_IN' | 'CAPITAL_RETURN';
  amountVnd: number;
  date: string;
  source: string;
  note: string;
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
