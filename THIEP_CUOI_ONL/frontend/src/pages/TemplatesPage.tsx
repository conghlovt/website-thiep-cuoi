import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { TemplateCard } from '../components/common/TemplateCard';
import { usePageMetadata } from '../hooks/usePageMetadata';
import {
  COLOR_CATEGORY_OPTIONS,
  EVENT_SUB_CATEGORY_OPTIONS,
  OPENING_EFFECT_TYPE_OPTIONS,
  STYLE_CATEGORY_OPTIONS,
  SUB_STYLE_OPTIONS,
} from '../services/catalogData';
import {
  filterTemplates,
  TEMPLATE_COLLECTIONS,
  type TemplateCollection,
  type TemplateSortOption,
} from '../services/catalogService';
import type {
  TemplateColorCategory,
  TemplateEventSubCategory,
  TemplateOpeningEffectType,
  TemplateOpeningFilter,
  TemplatePlanTier,
  TemplateStyleCategory,
  TemplateSubStyle,
  WeddingTemplate,
} from '../types/domain';

interface TemplatesPageProps {
  onPreviewTemplate: (template: WeddingTemplate) => void;
  onSelectTemplate: (template: WeddingTemplate) => void;
  onVideoDemo?: (template: WeddingTemplate) => void;
}

const TIER_LABELS: Record<Exclude<TemplatePlanTier, 'ALL'>, string> = {
  FREE: 'Miễn phí',
  BASIC: 'Cơ bản',
  PREMIUM: 'VIP',
};

const OPENING_TABS: { value: TemplateOpeningFilter; param: string; label: string }[] = [
  { value: 'ALL', param: '', label: 'Tất cả' },
  { value: 'WITH_OPENING', param: 'with', label: 'Đã có hiệu ứng mở' },
  { value: 'WITHOUT_OPENING', param: 'without', label: 'Chưa có hiệu ứng mở' },
];

const SORT_OPTIONS: { value: TemplateSortOption; label: string }[] = [
  { value: 'DEFAULT', label: 'Phổ biến nhất' },
  { value: 'CODE', label: 'Mã mẫu tăng dần' },
  { value: 'NEWEST', label: 'Mới nhất' },
  { value: 'VIEWS', label: 'Xem nhiều nhất' },
  { value: 'POPULAR', label: 'Yêu thích nhất' },
  { value: 'NAME', label: 'Tên A - Z' },
];

const PAGE_SIZE = 24;

function parseEventSubParam(raw: string | null): TemplateEventSubCategory {
  if (raw && EVENT_SUB_CATEGORY_OPTIONS.some((opt) => opt.value === raw)) {
    return raw as Exclude<TemplateEventSubCategory, 'ALL'>;
  }
  return 'ALL';
}

function parseStyleParam(raw: string | null): TemplateStyleCategory {
  const normalized =
    raw === 'MINIMAL' ? 'MINIMALIST' : raw === 'CINEMATIC' ? 'MODERN' : raw;
  if (normalized && STYLE_CATEGORY_OPTIONS.some((opt) => opt.value === normalized)) {
    return normalized as Exclude<TemplateStyleCategory, 'ALL'>;
  }
  return 'ALL';
}

function parseSubStyleParam(
  raw: string | null,
  activeStyle: TemplateStyleCategory
): TemplateSubStyle {
  if (!raw) return 'ALL';
  const match = SUB_STYLE_OPTIONS.find((opt) => opt.value === raw);
  if (!match) return 'ALL';
  if (activeStyle !== 'ALL' && match.parentStyle !== activeStyle) return 'ALL';
  return match.value;
}

function parseColorParam(raw: string | null): TemplateColorCategory {
  if (raw && COLOR_CATEGORY_OPTIONS.some((opt) => opt.value === raw)) {
    return raw as Exclude<TemplateColorCategory, 'ALL'>;
  }
  return 'ALL';
}

function parseOpeningParam(raw: string | null): TemplateOpeningFilter {
  if (raw === 'with') return 'WITH_OPENING';
  if (raw === 'without') return 'WITHOUT_OPENING';
  return 'ALL';
}

function parseOpeningTypeParam(
  raw: string | null,
  openingFilter: TemplateOpeningFilter
): TemplateOpeningEffectType {
  if (openingFilter === 'WITHOUT_OPENING' || !raw) return 'ALL';
  if (OPENING_EFFECT_TYPE_OPTIONS.some((opt) => opt.value === raw)) {
    return raw as Exclude<TemplateOpeningEffectType, 'ALL' | 'NONE'>;
  }
  return 'ALL';
}

function parseTierParam(raw: string | null): TemplatePlanTier {
  if (raw === 'FREE' || raw === 'BASIC' || raw === 'PREMIUM') return raw;
  return 'ALL';
}

function countByKey<T extends string>(
  items: WeddingTemplate[],
  getter: (item: WeddingTemplate) => T
): Map<T, number> {
  const map = new Map<T, number>();
  for (const item of items) {
    const key = getter(item);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return map;
}

function TemplateCollectionPage({
  onPreviewTemplate,
  onSelectTemplate,
  onVideoDemo,
  collection,
}: TemplatesPageProps & { collection: TemplateCollection }) {
  const sourceFilter = collection.source;

  usePageMetadata({
    title: `Thiệp ${collection.name} - Bộ sưu tập ${collection.templates.length} mẫu`,
    description:
      `Khám phá ${collection.templates.length} mẫu thiệp của ${collection.name} phân loại theo dịp, phong cách chi tiết, tông màu và hiệu ứng mở thiệp.`,
    canonicalPath: `/mau-thiep/${collection.slug}`,
  });

  const [searchParams, setSearchParams] = useSearchParams();

  // Derive 5D classification filters cleanly from URL searchParams
  const eventSubFilter = parseEventSubParam(searchParams.get('eventSub'));
  const styleFilter = parseStyleParam(searchParams.get('style'));
  const subStyleFilter = parseSubStyleParam(searchParams.get('subStyle'), styleFilter);
  const colorFilter = parseColorParam(searchParams.get('color'));
  const openingFilter = parseOpeningParam(searchParams.get('opening'));
  const openingTypeFilter = parseOpeningTypeParam(searchParams.get('openingType'), openingFilter);
  const tierFilter = parseTierParam(searchParams.get('tier'));

  const [sortBy, setSortBy] = useState<TemplateSortOption>('DEFAULT');
  const [keyword, setKeyword] = useState<string>(() => searchParams.get('q') || '');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(() => Boolean(searchParams.get('q')));
  const [showAllSubStyles, setShowAllSubStyles] = useState<boolean>(false);
  const [showMobileColors, setShowMobileColors] = useState<boolean>(false);

  const filterKey = JSON.stringify([
    sourceFilter,
    eventSubFilter,
    styleFilter,
    subStyleFilter,
    colorFilter,
    openingFilter,
    openingTypeFilter,
    tierFilter,
    keyword,
    sortBy,
  ]);
  const [pagination, setPagination] = useState({ filterKey, count: PAGE_SIZE });
  if (pagination.filterKey !== filterKey) {
    setPagination({ filterKey, count: PAGE_SIZE });
  }
  const visibleCount = pagination.filterKey === filterKey ? pagination.count : PAGE_SIZE;
  const setVisibleCount = (next: number | ((previous: number) => number)) => {
    setPagination((previous) => ({
      filterKey,
      count:
        typeof next === 'function'
          ? next(previous.filterKey === filterKey ? previous.count : PAGE_SIZE)
          : next,
    }));
  };

  // Collection-scoped available facets (adaptive UI per collection)
  const collectionFacets = useMemo(() => {
    const items = collection.templates;
    const evSet = new Set(items.map((t) => t.eventSubType));
    const stSet = new Set(items.map((t) => t.styleCategory));
    const ssSet = new Set(items.map((t) => t.subStyle));
    const colSet = new Set(items.map((t) => t.colorTag));
    const otSet = new Set(items.map((t) => t.openingEffectType));
    const tierSet = new Set(items.map((t) => t.tier));

    return {
      eventSubs: EVENT_SUB_CATEGORY_OPTIONS.filter((opt) => evSet.has(opt.value)),
      styleGroups: STYLE_CATEGORY_OPTIONS.filter((opt) => stSet.has(opt.value)),
      subStyles: SUB_STYLE_OPTIONS.filter((opt) => ssSet.has(opt.value)),
      colors: COLOR_CATEGORY_OPTIONS.filter((opt) => colSet.has(opt.value)),
      openingTypes: OPENING_EFFECT_TYPE_OPTIONS.filter((opt) => otSet.has(opt.value)),
      tiers: (['FREE', 'BASIC', 'PREMIUM'] as const).filter((t) => tierSet.has(t)),
    };
  }, [collection.templates]);

  // Cross-filtered facet counts
  const facetCounts = useMemo(() => {
    const baseParams = {
      source: sourceFilter,
      eventSubType: eventSubFilter,
      style: styleFilter,
      subStyle: subStyleFilter,
      colorTag: colorFilter,
      opening: openingFilter,
      openingEffectType: openingTypeFilter,
      tier: tierFilter,
      keyword,
    };

    const forEventSub = filterTemplates({ ...baseParams, eventSubType: 'ALL' });
    const forStyle = filterTemplates({ ...baseParams, style: 'ALL', subStyle: 'ALL' });
    const forSubStyle = filterTemplates({ ...baseParams, subStyle: 'ALL' });
    const forColor = filterTemplates({ ...baseParams, colorTag: 'ALL' });
    const forOpening = filterTemplates({
      ...baseParams,
      opening: 'ALL',
      openingEffectType: 'ALL',
    });
    const forOpeningType = filterTemplates({
      ...baseParams,
      opening: 'WITH_OPENING',
      openingEffectType: 'ALL',
    });
    const forTier = filterTemplates({ ...baseParams, tier: 'ALL' });

    const withOpeningCount = forOpening.filter((t) => t.hasEnvelopeEffect).length;
    return {
      eventSubTotal: forEventSub.length,
      eventSub: countByKey(forEventSub, (t) => t.eventSubType),
      styleTotal: forStyle.length,
      style: countByKey(forStyle, (t) => t.styleCategory),
      subStyleTotal: forSubStyle.length,
      subStyle: countByKey(forSubStyle, (t) => t.subStyle),
      colorTotal: forColor.length,
      color: countByKey(forColor, (t) => t.colorTag),
      openingAll: forOpening.length,
      openingWith: withOpeningCount,
      openingWithout: forOpening.length - withOpeningCount,
      openingTypeTotal: forOpeningType.length,
      openingType: countByKey(forOpeningType, (t) => t.openingEffectType),
      tierTotal: forTier.length,
      tier: countByKey(forTier, (t) => t.tier),
    };
  }, [
    sourceFilter,
    eventSubFilter,
    styleFilter,
    subStyleFilter,
    colorFilter,
    openingFilter,
    openingTypeFilter,
    tierFilter,
    keyword,
  ]);

  const templates = useMemo(
    () =>
      filterTemplates({
        source: sourceFilter,
        eventSubType: eventSubFilter,
        style: styleFilter,
        subStyle: subStyleFilter,
        colorTag: colorFilter,
        opening: openingFilter,
        openingEffectType: openingTypeFilter,
        tier: tierFilter,
        keyword,
        sortBy,
      }),
    [
      sourceFilter,
      eventSubFilter,
      styleFilter,
      subStyleFilter,
      colorFilter,
      openingFilter,
      openingTypeFilter,
      tierFilter,
      keyword,
      sortBy,
    ]
  );

  // Floating Back to Top Button
  const [showScrollTop, setShowScrollTop] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const updateQueryParams = (mutator: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams);
    mutator(next);
    setSearchParams(next, { replace: true });
  };

  const handleSelectEventSub = (value: TemplateEventSubCategory) => {
    updateQueryParams((next) => {
      if (value === 'ALL') next.delete('eventSub');
      else next.set('eventSub', value);
    });
  };

  const handleSelectStyleGroup = (value: TemplateStyleCategory) => {
    updateQueryParams((next) => {
      if (value === 'ALL') {
        next.delete('style');
        next.delete('subStyle');
      } else {
        next.set('style', value);
        next.delete('subStyle');
      }
    });
  };

  const handleSelectSubStyle = (
    opt: (typeof SUB_STYLE_OPTIONS)[number] | null
  ) => {
    updateQueryParams((next) => {
      if (!opt) {
        next.delete('subStyle');
      } else {
        next.set('style', opt.parentStyle);
        next.set('subStyle', opt.value);
      }
    });
  };

  const handleSelectColor = (value: TemplateColorCategory) => {
    updateQueryParams((next) => {
      if (value === 'ALL' || colorFilter === value) {
        next.delete('color');
      } else {
        next.set('color', value);
      }
    });
  };

  const handleSelectOpening = (tab: (typeof OPENING_TABS)[number]) => {
    updateQueryParams((next) => {
      if (tab.param) {
        next.set('opening', tab.param);
      } else {
        next.delete('opening');
      }
      if (tab.value !== 'WITH_OPENING') {
        next.delete('openingType');
      }
    });
  };

  const handleSelectOpeningType = (value: TemplateOpeningEffectType) => {
    updateQueryParams((next) => {
      if (value === 'ALL' || openingTypeFilter === value) {
        next.delete('openingType');
      } else {
        next.set('opening', 'with');
        next.set('openingType', value);
      }
    });
  };

  const handleSelectTier = (value: TemplatePlanTier) => {
    updateQueryParams((next) => {
      if (value === 'ALL') next.delete('tier');
      else next.set('tier', value);
    });
  };

  const handleResetFilters = () => {
    setSortBy('DEFAULT');
    setKeyword('');
    setIsSearchOpen(false);
    setShowAllSubStyles(false);
    setShowMobileColors(false);
    setVisibleCount(PAGE_SIZE);
    setSearchParams({}, { replace: true });
  };

  const handleRandomSuggestion = () => {
    if (templates.length === 0) return;
    const randomIndex = Math.floor(Math.random() * Math.min(templates.length, 12));
    const randomTemplate = templates[randomIndex];
    if (randomTemplate) {
      onPreviewTemplate(randomTemplate);
    }
  };

  const visibleSubStyles = useMemo(() => {
    if (styleFilter !== 'ALL') {
      return collectionFacets.subStyles.filter((opt) => opt.parentStyle === styleFilter);
    }
    return collectionFacets.subStyles;
  }, [styleFilter, collectionFacets.subStyles]);

  const activeFilterChips: { key: string; label: string; onClear: () => void }[] = [];
  if (eventSubFilter !== 'ALL') {
    const opt = EVENT_SUB_CATEGORY_OPTIONS.find((o) => o.value === eventSubFilter);
    activeFilterChips.push({
      key: 'eventSub',
      label: `Dịp: ${opt?.label || eventSubFilter}`,
      onClear: () => handleSelectEventSub('ALL'),
    });
  }
  if (styleFilter !== 'ALL') {
    const opt = STYLE_CATEGORY_OPTIONS.find((o) => o.value === styleFilter);
    activeFilterChips.push({
      key: 'style',
      label: `Nhóm: ${opt?.label || styleFilter}`,
      onClear: () => handleSelectStyleGroup('ALL'),
    });
  }
  if (subStyleFilter !== 'ALL') {
    const opt = SUB_STYLE_OPTIONS.find((o) => o.value === subStyleFilter);
    activeFilterChips.push({
      key: 'subStyle',
      label: `Phong cách: ${opt?.label || subStyleFilter}`,
      onClear: () => handleSelectSubStyle(null),
    });
  }
  if (colorFilter !== 'ALL') {
    const opt = COLOR_CATEGORY_OPTIONS.find((o) => o.value === colorFilter);
    activeFilterChips.push({
      key: 'color',
      label: `Màu: ${opt?.label || colorFilter}`,
      onClear: () => handleSelectColor('ALL'),
    });
  }
  if (openingFilter !== 'ALL') {
    const opt = OPENING_TABS.find((o) => o.value === openingFilter);
    activeFilterChips.push({
      key: 'opening',
      label: opt?.label || openingFilter,
      onClear: () => handleSelectOpening(OPENING_TABS[0]),
    });
  }
  if (openingTypeFilter !== 'ALL') {
    const opt = OPENING_EFFECT_TYPE_OPTIONS.find((o) => o.value === openingTypeFilter);
    activeFilterChips.push({
      key: 'openingType',
      label: `Kiểu mở: ${opt?.label || openingTypeFilter}`,
      onClear: () => handleSelectOpeningType('ALL'),
    });
  }
  if (tierFilter !== 'ALL') {
    activeFilterChips.push({
      key: 'tier',
      label: `Gói: ${TIER_LABELS[tierFilter]}`,
      onClear: () => handleSelectTier('ALL'),
    });
  }
  if (keyword.trim() !== '') {
    activeFilterChips.push({
      key: 'keyword',
      label: `Từ khóa: "${keyword.trim()}"`,
      onClear: () => setKeyword(''),
    });
  }

  const hasActiveFilters = activeFilterChips.length > 0 || sortBy !== 'DEFAULT';
  const visibleTemplates = templates.slice(0, visibleCount);
  const mobileExtraActiveCount =
    (colorFilter !== 'ALL' ? 1 : 0) + (openingTypeFilter !== 'ALL' ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#fafafa] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(229,65,83,0.12),rgba(255,255,255,0))] pb-24 text-gray-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 pb-6">
        {/* 1. BREADCRUMBS CHUẨN ZENLOVE */}
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-gray-500">
          <ol className="flex items-center space-x-1.5">
            <li>
              <Link
                to="/"
                className="rounded-md px-1 py-0.5 transition-colors hover:bg-black/[0.05] hover:text-gray-900"
              >
                Trang chủ
              </Link>
            </li>
            <li className="text-gray-400">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <Link
                to="/mau-thiep"
                className="rounded-md px-1 py-0.5 transition-colors hover:bg-black/[0.05] hover:text-gray-900"
              >
                Mẫu thiệp
              </Link>
            </li>
            <li className="text-gray-400">
              <ChevronRight className="h-3.5 w-3.5" />
            </li>
            <li>
              <span className="px-1 font-medium text-gray-900">{collection.name}</span>
            </li>
          </ol>
        </nav>

        {/* 2. HEADER TYPOGRAPHY SANG TRỌNG ZENLOVE */}
        <div className="relative mx-auto mb-7 max-w-3xl text-center">
          <div className="pointer-events-none absolute -top-2 left-4 hidden opacity-40 md:block">
            <svg fill="none" height="14" width="70" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M2 8c2 .6 4 .8 6 .6 4-.3 9-2.1 12-5.4.7-.8 2.7-.7 3.2.1.7 1 1.5 1.9 2.6 2.8 6 4.6 13 3 16.3-3 .4-.8 1.6-.9 2.1-.1 1.2 1.9 2.8 3.6 4.8 5 6.5 4.4 13.7.6 17.6-5.2"
                stroke="#e54153"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
              />
            </svg>
          </div>
          <div className="pointer-events-none absolute -bottom-2 right-4 hidden opacity-40 md:block">
            <svg fill="none" height="24" width="24" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="#ffad4c" strokeWidth="2" strokeDasharray="3 3" />
            </svg>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 font-heading leading-tight">
            Mẫu thiệp{' '}
            <span className="font-signature font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#e54153] to-[#ff5c6d] italic text-4xl sm:text-5xl md:text-6xl inline-block ml-1">
              {collection.name}
            </span>
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-gray-600 leading-relaxed max-w-2xl mx-auto">
            {collection.templates.length} mẫu thiệp ·{' '}
            {collectionFacets.eventSubs.length > 1
              ? `${collectionFacets.eventSubs.length} loại dịp · `
              : 'Chuyên Thiệp cưới & Báo hỷ · '}
            {collectionFacets.styleGroups.length} nhóm · {collectionFacets.subStyles.length} phong cách chi tiết · {collectionFacets.colors.length} tông màu.
          </p>
        </div>

        {/* Chuyển giữa 2 bộ thiệp */}
        <nav aria-label="Bộ thiệp" className="mb-4 flex flex-wrap items-center justify-center gap-2.5">
          <Link to="/mau-thiep" className="rounded-full border border-gray-200 bg-white px-4 py-1.5 text-xs sm:text-sm text-gray-700 hover:border-rose-300">
            Chọn bộ thiệp
          </Link>
          {TEMPLATE_COLLECTIONS.map((item) => (
            <Link
              key={item.source}
              to={`/mau-thiep/${item.slug}`}
              aria-current={collection.source === item.source ? 'page' : undefined}
              className={`rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium transition ${
                collection.source === item.source
                  ? 'border-rose-600 bg-rose-600 text-white shadow-xs'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-rose-300'
              }`}
            >
              {item.name} ({item.templates.length})
            </Link>
          ))}
        </nav>

        {/* Phân chia nhanh: đã có hiệu ứng mở thiệp / chưa có hiệu ứng mở thiệp */}
        <div
          role="radiogroup"
          aria-label="Phân loại theo hiệu ứng mở thiệp"
          className="mb-5 flex flex-wrap items-center justify-center gap-2"
        >
          {OPENING_TABS.map((tab) => {
            const count =
              tab.value === 'ALL'
                ? facetCounts.openingAll
                : tab.value === 'WITH_OPENING'
                  ? facetCounts.openingWith
                  : facetCounts.openingWithout;
            const isSelected = openingFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                data-opening-filter={tab.value}
                onClick={() => handleSelectOpening(tab)}
                className={`rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#161616] bg-[#161616] text-white shadow-xs'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-rose-300 hover:text-rose-600'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        {/* 3. BẢNG BỘ LỌC 5 CHIỀU CHI TIẾT (ADAPTIVE PER COLLECTION) */}
        <section
          aria-label="Bộ lọc chi tiết 5 chiều"
          className="mb-6 space-y-3 rounded-2xl border border-gray-200/90 bg-white/95 p-3.5 sm:p-4 shadow-xs backdrop-blur-xs"
        >
          {/* Thanh tác vụ trên: Search, Gợi ý, Gói (nếu >1 gói), Sắp xếp */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsSearchOpen((prev) => !prev)}
                aria-label="Mở ô tìm kiếm"
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  isSearchOpen || keyword
                    ? 'border-[#e54153] bg-[#e54153]/10 text-[#e54153]'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-[#e54153]/60 hover:text-[#e54153]'
                }`}
              >
                <Search className="h-3.5 w-3.5" />
              </button>
              <span className="text-xs font-medium text-gray-600" data-results-summary>
                Hiển thị <strong className="text-gray-900">{templates.length}</strong> / {collection.templates.length} mẫu
              </span>
              {collectionFacets.eventSubs.length <= 1 && (
                <span className="hidden lg:inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] text-gray-600">
                  100% Thiệp cưới · Miễn phí · Có phong bì mở thiệp
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRandomSuggestion}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#e54153] bg-[#e54153] px-3 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-[#d9363e] active:scale-95 cursor-pointer"
              >
                <Sparkles className="h-3 w-3 fill-current" />
                Gợi ý
              </button>

              {collectionFacets.tiers.length > 1 && (
                <div
                  className="inline-flex shrink-0 items-center rounded-full border border-gray-200 bg-gray-50/70 p-0.5 text-xs"
                  role="radiogroup"
                  aria-label="Lọc theo gói dịch vụ"
                >
                  <button
                    type="button"
                    data-tier-filter="ALL"
                    onClick={() => handleSelectTier('ALL')}
                    className={`rounded-full px-2.5 py-1 font-medium transition-all cursor-pointer ${
                      tierFilter === 'ALL' ? 'bg-[#161616] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Tất cả ({facetCounts.tierTotal})
                  </button>
                  {collectionFacets.tiers.map((tierVal) => {
                    const isSelected = tierFilter === tierVal;
                    const c = facetCounts.tier.get(tierVal) ?? 0;
                    return (
                      <button
                        key={tierVal}
                        type="button"
                        data-tier-filter={tierVal}
                        onClick={() => handleSelectTier(tierVal)}
                        className={`rounded-full px-2.5 py-1 font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#161616] text-white shadow-xs'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {TIER_LABELS[tierVal]} ({c})
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="relative shrink-0">
                <select
                  aria-label="Sắp xếp mẫu thiệp"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as TemplateSortOption)}
                  className="h-8 appearance-none rounded-full border border-gray-200 bg-white pr-7 pl-3 text-xs font-medium text-gray-700 shadow-2xs transition-colors hover:border-[#e54153]/60 focus:border-[#e54153] focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              </div>
            </div>
          </div>

          {/* Ô tìm kiếm mở rộng */}
          {(isSearchOpen || keyword) && (
            <div className="flex items-center gap-2 rounded-xl border border-gray-200/90 bg-gray-50/70 p-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm theo mã mẫu (CL-042, CD-61), tên, phong cách hoặc dịp..."
                  autoFocus
                  className="h-8 w-full rounded-lg border border-transparent bg-white pr-8 pl-8 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#e54153] focus:outline-none"
                />
                {keyword && (
                  <button
                    type="button"
                    aria-label="Xóa từ khóa"
                    onClick={() => setKeyword('')}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Chiều 1: Loại dịp chi tiết (chỉ hiện khi bộ có >1 loại dịp — CineLove: 9 dịp) */}
          {collectionFacets.eventSubs.length > 1 && (
            <div className="space-y-1.5" data-filter-group="eventSub">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Loại dịp & Sự kiện
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  data-event-sub-filter="ALL"
                  onClick={() => handleSelectEventSub('ALL')}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                    eventSubFilter === 'ALL'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-300'
                  }`}
                >
                  Tất cả dịp ({facetCounts.eventSubTotal})
                </button>
                {collectionFacets.eventSubs.map((opt) => {
                  const count = facetCounts.eventSub.get(opt.value) ?? 0;
                  const isActive = eventSubFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      data-event-sub-filter={opt.value}
                      onClick={() => handleSelectEventSub(opt.value)}
                      className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
                          : count === 0
                            ? 'border-gray-200 bg-gray-50 text-gray-400 hover:border-indigo-200 hover:text-gray-700'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:text-indigo-700'
                      }`}
                    >
                      {opt.shortLabel} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Chiều 2A: Nhóm phong cách chính */}
          <div className="space-y-1.5" data-filter-group="styleGroup">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Nhóm phong cách
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                data-style-filter="ALL"
                onClick={() => handleSelectStyleGroup('ALL')}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                  styleFilter === 'ALL'
                    ? 'border-[#e54153] bg-[#e54153]/10 text-[#e54153] font-semibold shadow-xs'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-[#e54153]/60 hover:text-[#e54153]'
                }`}
              >
                Tất cả ({facetCounts.styleTotal})
              </button>
              {collectionFacets.styleGroups.map((opt) => {
                const count = facetCounts.style.get(opt.value) ?? 0;
                const isActive = styleFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    data-style-filter={opt.value}
                    onClick={() => handleSelectStyleGroup(opt.value)}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#e54153] bg-[#e54153]/10 text-[#e54153] font-semibold shadow-xs'
                        : count === 0
                          ? 'border-gray-200 bg-gray-50 text-gray-400 hover:border-[#e54153]/40 hover:text-gray-700'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-[#e54153]/60 hover:text-[#e54153]'
                    }`}
                  >
                    {opt.shortLabel} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chiều 2B: Phong cách chi tiết (thu gọn 2–4 mục khi đã chọn Nhóm) */}
          <div className="space-y-1.5" data-filter-group="subStyle">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Phong cách chi tiết
                {styleFilter !== 'ALL' && (
                  <span className="ml-1 font-normal normal-case text-gray-500">
                    ({visibleSubStyles.length} nhánh thuộc nhóm đã chọn)
                  </span>
                )}
              </span>
              {styleFilter === 'ALL' && visibleSubStyles.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllSubStyles((prev) => !prev)}
                  className="text-[11px] font-medium text-[#e54153] hover:underline cursor-pointer"
                >
                  {showAllSubStyles ? 'Thu gọn' : `Mở rộng tất cả (${visibleSubStyles.length})`}
                </button>
              )}
            </div>
            <div
              className={`flex items-center gap-1.5 pb-1 ${
                styleFilter !== 'ALL' || showAllSubStyles
                  ? 'flex-wrap'
                  : 'overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
              }`}
            >
              <button
                type="button"
                data-substyle-filter="ALL"
                onClick={() => handleSelectSubStyle(null)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                  subStyleFilter === 'ALL'
                    ? 'border-amber-600 bg-amber-50 text-amber-800 font-semibold'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-amber-400'
                }`}
              >
                Tất cả nhánh ({facetCounts.subStyleTotal})
              </button>
              {visibleSubStyles.map((opt) => {
                const count = facetCounts.subStyle.get(opt.value) ?? 0;
                const isActive = subStyleFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    data-substyle-filter={opt.value}
                    onClick={() => handleSelectSubStyle(isActive ? null : opt)}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'border-amber-600 bg-amber-50 text-amber-800 font-semibold shadow-xs'
                        : count === 0
                          ? 'border-gray-200 bg-gray-50 text-gray-400 hover:border-amber-300 hover:text-gray-700'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-amber-400 hover:text-amber-800'
                    }`}
                  >
                    {opt.shortLabel} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nút bật/tắt hàng Tông màu & Hiệu ứng chi tiết trên Mobile */}
          <div className="flex items-center justify-between pt-0.5 md:hidden">
            <button
              type="button"
              onClick={() => setShowMobileColors((prev) => !prev)}
              aria-expanded={showMobileColors}
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 cursor-pointer"
            >
              <Palette className="h-3.5 w-3.5 text-[#e54153]" />
              <span>
                Tông màu & Kiểu mở
                {mobileExtraActiveCount > 0 ? ` (${mobileExtraActiveCount})` : ''}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showMobileColors ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {/* Chiều 3 & 4B: Tông màu + Kiểu hiệu ứng mở chi tiết */}
          <div className={`${showMobileColors ? 'block' : 'hidden'} space-y-3 border-t border-gray-100 pt-3 md:block`}>
            {/* Chiều 3: 9 Tông màu */}
            <div className="space-y-1.5" data-filter-group="color">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Tông màu chủ đạo
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-color-filter="ALL"
                  onClick={() => handleSelectColor('ALL')}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                    colorFilter === 'ALL'
                      ? 'border-gray-900 bg-gray-900 text-white font-semibold'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
                  }`}
                >
                  Tất cả màu ({facetCounts.colorTotal})
                </button>
                {collectionFacets.colors.map((opt) => {
                  const count = facetCounts.color.get(opt.value) ?? 0;
                  const isActive = colorFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      data-color-filter={opt.value}
                      onClick={() => handleSelectColor(opt.value)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'border-gray-900 bg-gray-900 text-white font-semibold shadow-xs'
                          : count === 0
                            ? 'border-gray-200 bg-gray-50 text-gray-400 hover:border-gray-300 hover:text-gray-700'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0 border"
                        style={{ backgroundColor: opt.swatchHex, borderColor: opt.borderHex }}
                        aria-hidden="true"
                      />
                      <span>
                        {opt.shortLabel} ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chiều 4B: Kiểu hiệu ứng mở chi tiết (chỉ hiện khi có >1 kiểu & chưa chọn "Chưa có hiệu ứng") */}
            {openingFilter === 'WITH_OPENING' && collectionFacets.openingTypes.length > 1 && (
              <div className="space-y-1.5" data-filter-group="openingType">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Kiểu hiệu ứng mở chi tiết
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-opening-type-filter="ALL"
                    onClick={() => handleSelectOpeningType('ALL')}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                      openingTypeFilter === 'ALL'
                        ? 'border-rose-600 bg-rose-50 text-rose-700 font-semibold'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-rose-300'
                    }`}
                  >
                    Tất cả kiểu mở ({facetCounts.openingTypeTotal})
                  </button>
                  {collectionFacets.openingTypes.map((opt) => {
                    const count = facetCounts.openingType.get(opt.value) ?? 0;
                    const isActive = openingTypeFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        data-opening-type-filter={opt.value}
                        onClick={() => handleSelectOpeningType(opt.value)}
                        className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                          isActive
                            ? 'border-rose-600 bg-rose-50 text-rose-700 font-semibold shadow-xs'
                            : count === 0
                              ? 'border-gray-200 bg-gray-50 text-gray-400 hover:border-rose-200 hover:text-gray-700'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-rose-300 hover:text-rose-700'
                        }`}
                      >
                        {opt.label} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Thanh Active Filter Chips + Reset */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-gray-100 pt-2.5" data-active-filters>
              <span className="text-[11px] font-medium text-gray-500 mr-1">Đang lọc:</span>
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onClear}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50/70 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                data-reset-filters
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Đặt lại tất cả
              </button>
            </div>
          )}
        </section>

        {/* 5. LƯỚI MẪU THIỆP */}
        {visibleTemplates.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-gray-300 bg-white/60 p-12 text-center backdrop-blur-xs">
            <h3 className="text-base font-semibold text-gray-900">
              Không tìm thấy mẫu thiệp phù hợp
            </h3>
            <p className="mt-1.5 text-xs text-gray-500">
              Hãy thử bỏ bớt điều kiện lọc màu, phong cách chi tiết hoặc đặt lại toàn bộ bộ lọc.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#e54153] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#d9363e] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Xem tất cả mẫu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-6">
            {visibleTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onPreview={onPreviewTemplate}
                onSelect={onSelectTemplate}
                onVideoDemo={onVideoDemo}
              />
            ))}
          </div>
        )}

        {/* 7. NÚT XEM THÊM NẾU CÒN MẪU */}
        {visibleCount < templates.length && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="inline-flex items-center justify-center rounded-full border border-gray-300 bg-white px-8 py-3 text-sm font-semibold text-gray-800 shadow-xs transition-all hover:scale-105 hover:border-[#e54153] hover:text-[#e54153] hover:shadow-md active:scale-95 cursor-pointer"
            >
              Xem thêm mẫu ({templates.length - visibleCount} mẫu còn lại)
            </button>
          </div>
        )}
      </div>

      {/* 8. NÚT CUỘN LÊN ĐẦU TRANG FLOATING BACK-TO-TOP */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed right-6 bottom-6 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/[0.08] bg-white text-gray-700 shadow-lg backdrop-blur-md transition-all hover:scale-110 hover:border-[#e54153] hover:text-[#e54153] active:scale-95 cursor-pointer"
          aria-label="Cuộn lên đầu trang"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}


function TemplateCollectionChooser() {
  const { search } = useLocation();
  usePageMetadata({
    title: 'Bộ thiệp CineLove và Chung Đôi',
    description: 'Chọn bộ thiệp CineLove hoặc Chung Đôi để khám phá các mẫu thiệp phân loại chi tiết theo phong cách, dịp và màu sắc.',
    canonicalPath: '/mau-thiep',
  });
  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
      <h1 className="text-center text-3xl font-bold sm:text-4xl">Chọn bộ thiệp</h1>
      <p className="mt-3 text-center text-gray-600">
        Hai bộ sưu tập riêng với bộ lọc chi tiết theo dịp, phong cách, tông màu và hiệu ứng mở thiệp.
      </p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {TEMPLATE_COLLECTIONS.map((collection) => {
          const withCount = collection.templates.filter((t) => t.hasEnvelopeEffect).length;
          const withoutCount = collection.templates.length - withCount;
          const eventCount = new Set(collection.templates.map((t) => t.eventSubType)).size;
          const groupCount = new Set(collection.templates.map((t) => t.styleCategory)).size;
          const subStyleCount = new Set(collection.templates.map((t) => t.subStyle)).size;
          const colorCount = new Set(collection.templates.map((t) => t.colorTag)).size;
          return (
            <Link
              key={collection.source}
              to={`/mau-thiep/${collection.slug}${search}`}
              data-template-collection={collection.source}
              className="group overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:border-rose-400 hover:shadow-lg"
            >
              <div className="h-64 overflow-hidden bg-rose-50 sm:h-80">
                <img
                  src={collection.templates[0].thumbnailUrl}
                  alt={`Mẫu thiệp ${collection.name}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <h2 className="text-2xl font-bold">{collection.name}</h2>
                <p className="mt-1.5 text-gray-600">{collection.templates.length} mẫu thiệp</p>
                <p className="mt-1 text-xs font-medium text-amber-800">
                  {eventCount} loại dịp · {groupCount} nhóm phong cách · {subStyleCount} phong cách chi tiết · {colorCount} tông màu
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-rose-700">
                    Đã có hiệu ứng mở: {withCount}
                  </span>
                  <span className="rounded-full border border-gray-200 bg-gray-100 px-3 py-1 text-gray-700">
                    Chưa có hiệu ứng mở: {withoutCount}
                  </span>
                </div>
                <span className="mt-5 inline-flex items-center gap-2 font-medium text-rose-600">
                  Xem bộ thiệp <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function TemplatesPage(props: TemplatesPageProps) {
  const { collection: slug } = useParams();
  if (!slug) return <TemplateCollectionChooser />;
  const collection = TEMPLATE_COLLECTIONS.find((item) => item.slug === slug);
  if (!collection) return <Navigate to="/mau-thiep" replace />;
  return <TemplateCollectionPage key={collection.source} {...props} collection={collection} />;
}
