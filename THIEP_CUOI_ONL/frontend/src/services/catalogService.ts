import {
  CUSTOMER_REVIEWS,
  FAQ_ITEMS,
  GUIDE_ARTICLES,
  PRICING_COMPARISON_ROWS,
  PRICING_PLANS,
  WEDDING_TEMPLATES,
  CINELOVE_TEMPLATES,
  CHUNGDOI_TEMPLATES,
} from './catalogData';
import type {
  CustomerReview,
  FaqItem,
  GuideArticle,
  PricingFeatureComparisonRow,
  PricingPlan,
  TemplateColorCategory,
  TemplateEventCategory,
  TemplateEventSubCategory,
  TemplateOpeningEffectType,
  TemplateOpeningFilter,
  TemplatePlanTier,
  TemplateSourceBrand,
  TemplateStyleCategory,
  TemplateSubStyle,
  WeddingTemplate,
} from '../types/domain';

export type TemplateSortOption = 'DEFAULT' | 'POPULAR' | 'VIEWS' | 'NEWEST' | 'NAME' | 'CODE';

export const TEMPLATE_COLLECTIONS = [
  { source: 'CINELOVE', slug: 'cinelove', name: 'CineLove', templates: CINELOVE_TEMPLATES },
  { source: 'CHUNGDOI', slug: 'chungdoi', name: 'Chung Đôi', templates: CHUNGDOI_TEMPLATES },
] as const;
export type TemplateCollection = (typeof TEMPLATE_COLLECTIONS)[number];

export interface TemplateFilterParams {
  source?: TemplateSourceBrand;
  eventType?: TemplateEventCategory;
  eventSubType?: TemplateEventSubCategory;
  style?: TemplateStyleCategory;
  subStyle?: TemplateSubStyle;
  tier?: TemplatePlanTier;
  opening?: TemplateOpeningFilter;
  openingEffectType?: TemplateOpeningEffectType;
  colorTag?: TemplateColorCategory;
  colorLabel?: string;
  keyword?: string;
  sortBy?: TemplateSortOption;
}

const searchFields = new Map(WEDDING_TEMPLATES.map(template => [template.id,
  [template.name, template.code, template.rawCode || '',
    template.rawCode?.replace('-', '') || '',
    template.referenceCode || '',
    template.referenceCode?.replace('-', '') || '',
    template.referenceCode?.replace(/-0*/g, '') || '',
    template.originalSlug, template.description,
    template.eventSubTypeLabel, template.genreLabel,
    template.styleLabel, template.subStyleLabel,
    template.colorLabel, template.openingEffectLabel || '',
    ...template.tags].map(value => value.toLowerCase())]));

export function filterTemplates(params: TemplateFilterParams = {}): WeddingTemplate[] {
  const {
    source = 'ALL',
    eventType = 'ALL',
    eventSubType = 'ALL',
    style = 'ALL',
    subStyle = 'ALL',
    tier = 'ALL',
    opening = 'ALL',
    openingEffectType = 'ALL',
    colorTag = 'ALL',
    colorLabel = 'ALL',
    keyword = '',
    sortBy = 'DEFAULT',
  } = params;

  const normalizedKeyword = keyword.trim().toLowerCase();

  const results = WEDDING_TEMPLATES.filter((tpl) => {
    const matchSource = source === 'ALL' || tpl.source === source;
    const matchEvent = eventType === 'ALL' || tpl.eventType === eventType;
    const matchEventSub = eventSubType === 'ALL' || tpl.eventSubType === eventSubType;
    const matchStyle = style === 'ALL' || tpl.styleCategory === style;
    const matchSubStyle = subStyle === 'ALL' || tpl.subStyle === subStyle;
    const matchTier = tier === 'ALL' || tpl.tier === tier;
    const matchOpening =
      opening === 'ALL' ||
      (opening === 'WITH_OPENING' ? tpl.hasEnvelopeEffect : !tpl.hasEnvelopeEffect);
    const matchOpeningType =
      openingEffectType === 'ALL' || tpl.openingEffectType === openingEffectType;
    const matchColorTag = colorTag === 'ALL' || tpl.colorTag === colorTag;
    const matchColor = colorLabel === 'ALL' || tpl.colorLabel === colorLabel;
    const matchKeyword =
      !normalizedKeyword ||
      searchFields.get(tpl.id)!.some(field => field.includes(normalizedKeyword));

    return (
      matchSource &&
      matchEvent &&
      matchEventSub &&
      matchStyle &&
      matchSubStyle &&
      matchTier &&
      matchOpening &&
      matchOpeningType &&
      matchColorTag &&
      matchColor &&
      matchKeyword
    );
  });

  if (sortBy === 'CODE') {
    return results.sort((a, b) => (a.referenceCode || a.code).localeCompare(b.referenceCode || b.code, 'vi', { numeric: true }));
  }
  if (sortBy === 'POPULAR') {
    return results.sort((a, b) => b.usageCount - a.usageCount);
  }
  if (sortBy === 'VIEWS') {
    return results.sort((a, b) => b.viewsCount - a.viewsCount);
  }
  if (sortBy === 'NEWEST') {
    return results.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  }
  if (sortBy === 'NAME') {
    return results.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  }

  return results;
}

/** Retain the asynchronous service contract for existing callers. */
export async function fetchTemplates(params: TemplateFilterParams = {}): Promise<WeddingTemplate[]> {
  return filterTemplates(params);
}

export function getAllTemplates(): WeddingTemplate[] {
  return WEDDING_TEMPLATES;
}

export function getFeaturedTemplates(): WeddingTemplate[] {
  // Chọn lọc cân đối các mẫu tiêu biểu từ cả Chung Đôi và CineLove
  const cdFeatured = WEDDING_TEMPLATES.filter((t) => t.source === 'CHUNGDOI').slice(0, 6);
  const clFeatured = WEDDING_TEMPLATES.filter(
    (t) => t.source === 'CINELOVE' && t.eventType === 'WEDDING'
  ).slice(0, 6);
  const combined: WeddingTemplate[] = [];
  const maxLen = Math.max(cdFeatured.length, clFeatured.length);
  for (let i = 0; i < maxLen; i++) {
    if (cdFeatured[i]) combined.push(cdFeatured[i]);
    if (clFeatured[i]) combined.push(clFeatured[i]);
  }
  return combined;
}

export function getTemplateCounts() {
  const total = WEDDING_TEMPLATES.length;
  const chungdoi = WEDDING_TEMPLATES.filter((t) => t.source === 'CHUNGDOI').length;
  const cinelove = WEDDING_TEMPLATES.filter((t) => t.source === 'CINELOVE').length;
  const wedding = WEDDING_TEMPLATES.filter((t) => t.eventType === 'WEDDING').length;
  const birthday = WEDDING_TEMPLATES.filter((t) => t.eventType === 'BIRTHDAY').length;
  const graduation = WEDDING_TEMPLATES.filter((t) => t.eventType === 'GRADUATION').length;
  const event = WEDDING_TEMPLATES.filter((t) => t.eventType === 'EVENT').length;
  return { total, chungdoi, cinelove, wedding, birthday, graduation, event };
}

export function getPricingPlans(): PricingPlan[] {
  return PRICING_PLANS;
}

export function getPricingComparisonRows(): PricingFeatureComparisonRow[] {
  return PRICING_COMPARISON_ROWS;
}

export function getCustomerReviews(): CustomerReview[] {
  return CUSTOMER_REVIEWS;
}

export function getGuideArticles(): GuideArticle[] {
  return GUIDE_ARTICLES;
}

export function getFaqItems(): FaqItem[] {
  return FAQ_ITEMS;
}
