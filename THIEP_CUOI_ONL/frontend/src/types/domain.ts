export type TemplateStyleCategory =
  | 'ALL'
  | 'TRADITIONAL'
  | 'LUXURY'
  | 'FLORAL'
  | 'ROMANTIC'
  | 'MINIMALIST'
  | 'MODERN'
  | 'ARTISTIC';

export type TemplatePlanTier = 'ALL' | 'FREE' | 'BASIC' | 'PREMIUM';

export type TemplateSourceBrand = 'ALL' | 'CHUNGDOI' | 'CINELOVE';

export type TemplateEventCategory = 'ALL' | 'WEDDING' | 'BIRTHDAY' | 'GRADUATION' | 'EVENT';

export type TemplateEventSubCategory =
  | 'ALL'
  | 'WEDDING'
  | 'BIRTHDAY_KIDS'
  | 'BIRTHDAY_ADULT'
  | 'GRADUATION_CEREMONY'
  | 'CLASS_REUNION'
  | 'YEAR_END_NEW_YEAR'
  | 'HOUSEWARMING'
  | 'MID_AUTUMN'
  | 'VALENTINE_ANNIVERSARY';

export type TemplateSubStyle =
  | 'ALL'
  | 'TRAD_SONG_HY'
  | 'TRAD_LONG_PHUNG'
  | 'TRAD_CO_PHUC_SEN'
  | 'TRAD_FESTIVAL_HERITAGE'
  | 'LUX_ROYAL_BAROQUE'
  | 'LUX_PALACE_ORIENTAL'
  | 'LUX_COUTURE_GLAM'
  | 'FLORAL_BOHO_WATERCOLOR'
  | 'FLORAL_BOTANICAL_GARDEN'
  | 'FLORAL_CLASSIC_CERAMIC'
  | 'NATURE_OUTDOOR_SCENIC'
  | 'ROM_KOREAN_PASTEL'
  | 'ROM_STUDIO_ELEGANT'
  | 'ROM_VINTAGE_CALLIGRAPHY'
  | 'MIN_CLEAN_TYPO'
  | 'MIN_MONOCHROME_BW'
  | 'MOD_EDITORIAL_CINEMA'
  | 'MOD_SOCIAL_SCRAPBOOK'
  | 'ART_CHIBI_CARTOON'
  | 'ART_ILLUSTRATION_SKETCH'
  | 'ART_WATERCOLOR_WORLD';

export type TemplateColorCategory =
  | 'ALL'
  | 'DO_HY'
  | 'HONG_PASTEL'
  | 'XANH_LA'
  | 'XANH_DUONG'
  | 'KEM_VANG'
  | 'NAU_CAM'
  | 'TIM_LAVENDER'
  | 'TRANG_TINH_KHIET'
  | 'DEN_SANG_TRONG';

export type TemplateOpeningFilter = 'ALL' | 'WITH_OPENING' | 'WITHOUT_OPENING';

export type TemplateOpeningEffectType =
  | 'ALL'
  | 'NONE'
  | 'ENVELOPE'
  | 'PHOTO_FRAME'
  | 'SLIDING_DOOR'
  | 'CURTAIN'
  | 'IPHONE_SCREEN'
  | 'MOTION_INTRO'
  | 'PHOTOBOOTH';

export interface WeddingTemplate {
  id: string;
  code: string;
  rawCode?: string;
  referenceCode?: string;
  slug: string;
  originalSlug: string;
  name: string;
  description: string;
  source: Exclude<TemplateSourceBrand, 'ALL'>;
  eventType: Exclude<TemplateEventCategory, 'ALL'>;
  eventSubType: Exclude<TemplateEventSubCategory, 'ALL'>;
  eventSubTypeLabel: string;
  genreLabel: string;
  styleCategory: Exclude<TemplateStyleCategory, 'ALL'>;
  styleLabel: string;
  subStyle: Exclude<TemplateSubStyle, 'ALL'>;
  subStyleLabel: string;
  colorTag: Exclude<TemplateColorCategory, 'ALL'>;
  colorCode: string;
  colorLabel: string;
  accentColor: string;
  tier: Exclude<TemplatePlanTier, 'ALL'>;
  tierLabel: string;
  thumbnailUrl: string;
  listingUrl?: string;
  showcaseUrl: string;
  demoUrl: string;
  detailUrl: string;
  tags: string[];
  isNew: boolean;
  isFeatured: boolean;
  isBilingual: boolean;
  usageCount: number;
  viewsCount: number;
  likesCount: number;
  hasEnvelopeEffect: boolean;
  openingEffectType: Exclude<TemplateOpeningEffectType, 'ALL'>;
  openingEffectLabel?: string;
  isCustomPreview?: boolean;
  sampleCouple: {
    groomName: string;
    brideName: string;
    weddingDateLabel: string;
    lunarDateLabel: string;
    venueName: string;
    venueAddress: string;
    quote: string;
  };
}

export interface PricingPlan {
  code: 'FREE' | 'BASIC' | 'PREMIUM';
  name: string;
  badge?: string;
  subtitle: string;
  priceVnd: number;
  storageDuration: string;
  maxPhotos: number;
  maxInvitations: number;
  maxViews: number;
  templateAccess: string;
  isPopular: boolean;
  features: string[];
}

export interface PricingFeatureComparisonRow {
  featureName: string;
  category: 'LIMITS' | 'DESIGN' | 'GUEST_RSVP';
  freeValue: string | boolean;
  basicValue: string | boolean;
  premiumValue: string | boolean;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  coupleNames: string;
  source: 'Google' | 'Facebook';
  dateLabel: string;
  content: string;
  templateUsed: string;
}

export interface GuideArticle {
  id: string;
  slug: string;
  title: string;
  category: 'Bắt đầu nhanh' | 'Chỉnh sửa & Đa phương tiện' | 'Quản lý khách & RSVP' | 'Cẩm nang cưới';
  readTimeMinutes: number;
  summary: string;
  steps: string[];
  proTip: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'GENERAL' | 'PRICING' | 'GUEST_RSVP' | 'PRIVACY';
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message: string;
  timestamp: string;
}
