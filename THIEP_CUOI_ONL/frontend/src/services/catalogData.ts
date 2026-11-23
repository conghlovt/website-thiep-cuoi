import rawCatalogJson from './fullTemplateCatalog.json';
import catalogImageUrls from './catalogImageUrls.json';
import cineLoveReferences from './cineLoveTemplateReferences.json';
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
  TemplatePlanTier,
  TemplateSourceBrand,
  TemplateStyleCategory,
  TemplateSubStyle,
  WeddingTemplate,
} from '../types/domain';

interface RawCatalogItem {
  id: string;
  code: string;
  slug: string;
  originalSlug: string;
  name: string;
  source: Exclude<TemplateSourceBrand, 'ALL'>;
  eventType: Exclude<TemplateEventCategory, 'ALL'>;
  eventSubType: Exclude<TemplateEventSubCategory, 'ALL'>;
  eventSubTypeLabel: string;
  genreLabel: string;
  style: string;
  subStyle: Exclude<TemplateSubStyle, 'ALL'>;
  subStyleLabel: string;
  tier: Exclude<TemplatePlanTier, 'ALL'>;
  tierLabel: string;
  primaryColor: string;
  accentColor: string;
  colorTag: Exclude<TemplateColorCategory, 'ALL'>;
  thumbnailUrl: string;
  showcaseUrl: string;
  demoUrl: string;
  detailUrl: string;
  description: string;
  tags: string[];
  viewsCount: number;
  likesCount: number;
  usesCount: number;
  hasEnvelope: boolean;
  openingEffectType: Exclude<TemplateOpeningEffectType, 'ALL'>;
  openingEffectLabel?: string;
  isFeatured: boolean;
}

export const EVENT_SUB_CATEGORY_OPTIONS: readonly {
  value: Exclude<TemplateEventSubCategory, 'ALL'>;
  label: string;
  shortLabel: string;
  eventType: Exclude<TemplateEventCategory, 'ALL'>;
}[] = [
  { value: 'WEDDING', label: 'Thiệp cưới & Báo hỷ', shortLabel: 'Thiệp cưới', eventType: 'WEDDING' },
  { value: 'BIRTHDAY_KIDS', label: 'Thôi nôi & Sinh nhật bé', shortLabel: 'Thôi nôi & SN bé', eventType: 'BIRTHDAY' },
  { value: 'BIRTHDAY_ADULT', label: 'Sinh nhật tuổi 16–18 & Người lớn', shortLabel: 'SN tuổi 16–18 & NL', eventType: 'BIRTHDAY' },
  { value: 'GRADUATION_CEREMONY', label: 'Tốt nghiệp & Kỷ yếu', shortLabel: 'Tốt nghiệp & Kỷ yếu', eventType: 'GRADUATION' },
  { value: 'CLASS_REUNION', label: 'Họp lớp & Hội ngộ', shortLabel: 'Họp lớp', eventType: 'GRADUATION' },
  { value: 'YEAR_END_NEW_YEAR', label: 'Tất niên & Chào năm mới', shortLabel: 'Tất niên & Năm mới', eventType: 'EVENT' },
  { value: 'HOUSEWARMING', label: 'Mừng tân gia', shortLabel: 'Mừng tân gia', eventType: 'EVENT' },
  { value: 'MID_AUTUMN', label: 'Trung thu', shortLabel: 'Trung thu', eventType: 'EVENT' },
  { value: 'VALENTINE_ANNIVERSARY', label: 'Valentine & Kỷ niệm', shortLabel: 'Valentine & Kỷ niệm', eventType: 'EVENT' },
];

export const STYLE_CATEGORY_OPTIONS: readonly {
  value: Exclude<TemplateStyleCategory, 'ALL'>;
  label: string;
  shortLabel: string;
}[] = [
  { value: 'TRADITIONAL', label: 'Truyền thống & Á Đông', shortLabel: 'Truyền thống & Á Đông' },
  { value: 'LUXURY', label: 'Sang trọng & Hoàng gia', shortLabel: 'Sang trọng & Hoàng gia' },
  { value: 'FLORAL', label: 'Hoa lá & Thiên nhiên', shortLabel: 'Hoa lá & Thiên nhiên' },
  { value: 'ROMANTIC', label: 'Lãng mạn & Thanh lịch', shortLabel: 'Lãng mạn & Thanh lịch' },
  { value: 'MINIMALIST', label: 'Tối giản & Đen trắng', shortLabel: 'Tối giản & Đen trắng' },
  { value: 'MODERN', label: 'Hiện đại, Tạp chí & Điện ảnh', shortLabel: 'Hiện đại & Tạp chí' },
  { value: 'ARTISTIC', label: 'Minh hoạ, Chibi & Nghệ thuật', shortLabel: 'Minh hoạ & Chibi' },
];

export const SUB_STYLE_OPTIONS: readonly {
  value: Exclude<TemplateSubStyle, 'ALL'>;
  label: string;
  shortLabel: string;
  parentStyle: Exclude<TemplateStyleCategory, 'ALL'>;
}[] = [
  { value: 'TRAD_SONG_HY', label: 'Chữ Hỷ & Đỏ Son Truyền Thống', shortLabel: 'Chữ Hỷ truyền thống', parentStyle: 'TRADITIONAL' },
  { value: 'TRAD_LONG_PHUNG', label: 'Long Phụng, Song Hạc & Cung Đình', shortLabel: 'Long Phụng & Song Hạc', parentStyle: 'TRADITIONAL' },
  { value: 'TRAD_CO_PHUC_SEN', label: 'Cổ Phục Việt, Áo Dài & Hoa Sen', shortLabel: 'Cổ phục & Áo dài Sen', parentStyle: 'TRADITIONAL' },
  { value: 'TRAD_FESTIVAL_HERITAGE', label: 'Lễ Hội & Văn Hoá Á Đông', shortLabel: 'Lễ hội & Văn hoá Á Đông', parentStyle: 'TRADITIONAL' },
  { value: 'LUX_ROYAL_BAROQUE', label: 'Hoàng Gia, Baroque & Lâu Đài', shortLabel: 'Hoàng gia & Baroque', parentStyle: 'LUXURY' },
  { value: 'LUX_PALACE_ORIENTAL', label: 'Cung Điện Trung Đông & Ấn Độ', shortLabel: 'Cung điện Phương Đông', parentStyle: 'LUXURY' },
  { value: 'LUX_COUTURE_GLAM', label: 'Váy Ren, Lụa & Tiệc Cao Cấp', shortLabel: 'Váy ren & Tiệc cao cấp', parentStyle: 'LUXURY' },
  { value: 'FLORAL_BOHO_WATERCOLOR', label: 'Hoa Màu Nước & Boho Rustic', shortLabel: 'Hoa màu nước & Boho', parentStyle: 'FLORAL' },
  { value: 'FLORAL_BOTANICAL_GARDEN', label: 'Vườn Kính, Sân Vườn & Lá Xanh', shortLabel: 'Vườn kính & Lá xanh', parentStyle: 'FLORAL' },
  { value: 'FLORAL_CLASSIC_CERAMIC', label: 'Hoa Bạch Sứ, Pha Lê & Hoa Hồng', shortLabel: 'Bạch sứ & Hoa hồng', parentStyle: 'FLORAL' },
  { value: 'NATURE_OUTDOOR_SCENIC', label: 'Ngoại Cảnh Đồi Cỏ, Rừng & Biển', shortLabel: 'Ngoại cảnh & Đồi cỏ', parentStyle: 'FLORAL' },
  { value: 'ROM_KOREAN_PASTEL', label: 'Hàn Quốc, Pastel & Ngọt Ngào', shortLabel: 'Hàn Quốc & Pastel', parentStyle: 'ROMANTIC' },
  { value: 'ROM_STUDIO_ELEGANT', label: 'Studio Khung Vòm & Đỏ Đô Thanh Lịch', shortLabel: 'Studio khung vòm', parentStyle: 'ROMANTIC' },
  { value: 'ROM_VINTAGE_CALLIGRAPHY', label: 'Cổ Điển Vintage & Thư Pháp', shortLabel: 'Vintage & Thư pháp', parentStyle: 'ROMANTIC' },
  { value: 'MIN_CLEAN_TYPO', label: 'Tối Giản Minimalism & Typography', shortLabel: 'Minimalism & Typography', parentStyle: 'MINIMALIST' },
  { value: 'MIN_MONOCHROME_BW', label: 'Đen Trắng Monochrome & Cá Tính', shortLabel: 'Đen trắng Monochrome', parentStyle: 'MINIMALIST' },
  { value: 'MOD_EDITORIAL_CINEMA', label: 'Tạp Chí, Điện Ảnh & Poster Phim', shortLabel: 'Tạp chí & Điện ảnh', parentStyle: 'MODERN' },
  { value: 'MOD_SOCIAL_SCRAPBOOK', label: 'Scrapbook, Polaroid & Bài Đăng Hiện Đại', shortLabel: 'Scrapbook & Polaroid', parentStyle: 'MODERN' },
  { value: 'ART_CHIBI_CARTOON', label: 'Chibi, Hoạt Hình & Dễ Thương', shortLabel: 'Chibi & Hoạt hình', parentStyle: 'ARTISTIC' },
  { value: 'ART_ILLUSTRATION_SKETCH', label: 'Minh Hoạ Vẽ Tay, Comic & Nét Chì', shortLabel: 'Vẽ tay & Comic', parentStyle: 'ARTISTIC' },
  { value: 'ART_WATERCOLOR_WORLD', label: 'Màu Nước Danh Lam & Du Lịch', shortLabel: 'Màu nước danh lam', parentStyle: 'ARTISTIC' },
];

export const COLOR_CATEGORY_OPTIONS: readonly {
  value: Exclude<TemplateColorCategory, 'ALL'>;
  label: string;
  shortLabel: string;
  swatchHex: string;
  borderHex: string;
}[] = [
  { value: 'DO_HY', label: 'Đỏ Son & Đỏ Đô', shortLabel: 'Đỏ Son', swatchHex: '#b91c1c', borderHex: '#991b1b' },
  { value: 'HONG_PASTEL', label: 'Hồng Pastel & Hồng Đào', shortLabel: 'Hồng Pastel', swatchHex: '#db6b8a', borderHex: '#be4b6d' },
  { value: 'XANH_LA', label: 'Xanh Lá, Olive & Rêu', shortLabel: 'Xanh Lá', swatchHex: '#2f6f4e', borderHex: '#1f4f36' },
  { value: 'XANH_DUONG', label: 'Xanh Lam & Navy', shortLabel: 'Xanh Lam', swatchHex: '#1e4d8c', borderHex: '#153868' },
  { value: 'KEM_VANG', label: 'Kem, Be & Vàng Kim', shortLabel: 'Kem & Vàng', swatchHex: '#d4a656', borderHex: '#a87d32' },
  { value: 'NAU_CAM', label: 'Nâu Ấm & Cam Đất', shortLabel: 'Nâu & Cam', swatchHex: '#924c28', borderHex: '#6c3519' },
  { value: 'TIM_LAVENDER', label: 'Tím & Lavender', shortLabel: 'Tím Lavender', swatchHex: '#7c4dbd', borderHex: '#5b3491' },
  { value: 'TRANG_TINH_KHIET', label: 'Trắng & Bạc Tinh Khiết', shortLabel: 'Trắng & Bạc', swatchHex: '#f1f5f9', borderHex: '#94a3b8' },
  { value: 'DEN_SANG_TRONG', label: 'Đen Trắng & Huyền Bí', shortLabel: 'Đen Sang Trọng', swatchHex: '#18181b', borderHex: '#09090b' },
];

export const OPENING_EFFECT_TYPE_OPTIONS: readonly {
  value: Exclude<TemplateOpeningEffectType, 'ALL' | 'NONE'>;
  label: string;
}[] = [
  { value: 'ENVELOPE', label: 'Phong bì mở thiệp' },
  { value: 'PHOTO_FRAME', label: 'Thiệp mở khung ảnh' },
  { value: 'SLIDING_DOOR', label: 'Cửa trượt mở thiệp' },
  { value: 'CURTAIN', label: 'Rèm mở thiệp' },
  { value: 'IPHONE_SCREEN', label: 'Màn hình iPhone' },
  { value: 'MOTION_INTRO', label: 'Ảnh động mở màn' },
  { value: 'PHOTOBOOTH', label: 'Photobooth mở màn' },
];

const SAMPLE_COUPLES = [
  {
    groomName: 'Quang Huy',
    brideName: 'Thảo Vy',
    weddingDateLabel: 'Chủ Nhật, 15.11.2026 · 18:00',
    lunarDateLabel: 'Ngày 07 tháng 10 năm Bính Ngọ',
    venueName: 'The Reverie Saigon Ballroom',
    venueAddress: '22-36 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
    quote: 'Cuộc sống hối hả, nhưng tình người và lời hẹn ước vẫn vẹn nguyên.',
  },
  {
    groomName: 'Quốc Huy',
    brideName: 'Mai Anh',
    weddingDateLabel: 'Thứ Bảy, 21.11.2026 · 11:00',
    lunarDateLabel: 'Ngày 13 tháng 10 năm Bính Ngọ',
    venueName: 'Trung Tâm Hội Nghị White Palace',
    venueAddress: '194 Hoàng Văn Thụ, Phú Nhuận, TP. Hồ Chí Minh',
    quote: 'Trăm năm tình viên mãn, bạc đầu nghĩa phu thê.',
  },
  {
    groomName: 'Minh Khoa',
    brideName: 'Thu Trang',
    weddingDateLabel: 'Chủ Nhật, 29.11.2026 · 17:30',
    lunarDateLabel: 'Ngày 21 tháng 10 năm Bính Ngọ',
    venueName: 'Lotte Hotel Hanoi Crystal Ballroom',
    venueAddress: '54 Liễu Giai, Ba Đình, Hà Nội',
    quote: 'Từ ánh mắt đầu tiên đến hành trình đi cùng nhau suốt cuộc đời.',
  },
  {
    groomName: 'Gia Lộc',
    brideName: 'Phương Nhung',
    weddingDateLabel: 'Thứ Bảy, 05.12.2026 · 18:00',
    lunarDateLabel: 'Ngày 27 tháng 10 năm Bính Ngọ',
    venueName: 'GEM Center Sài Gòn',
    venueAddress: '08 Nguyễn Bỉnh Khiêm, Quận 1, TP. Hồ Chí Minh',
    quote: 'Giữa khu vườn bình yên, chúng mình gọi tên nhau là nhà.',
  },
];

const STYLE_LABEL_MAP = new Map(STYLE_CATEGORY_OPTIONS.map((opt) => [opt.value, opt.shortLabel]));
const COLOR_LABEL_MAP = new Map(COLOR_CATEGORY_OPTIONS.map((opt) => [opt.value, opt.label]));

function mapStyleCategory(rawStyle: string): {
  styleCategory: Exclude<TemplateStyleCategory, 'ALL'>;
  styleLabel: string;
} {
  const normalized =
    rawStyle === 'MINIMAL'
      ? 'MINIMALIST'
      : rawStyle === 'CINEMATIC'
        ? 'MODERN'
        : rawStyle;
  if (STYLE_LABEL_MAP.has(normalized as Exclude<TemplateStyleCategory, 'ALL'>)) {
    const styleCategory = normalized as Exclude<TemplateStyleCategory, 'ALL'>;
    return { styleCategory, styleLabel: STYLE_LABEL_MAP.get(styleCategory)! };
  }
  return { styleCategory: 'ROMANTIC', styleLabel: STYLE_LABEL_MAP.get('ROMANTIC')! };
}

function mapColorLabel(colorTag: string): string {
  return COLOR_LABEL_MAP.get(colorTag as Exclude<TemplateColorCategory, 'ALL'>) || 'Trắng & Bạc Tinh Khiết';
}

const LISTING_FILE_MAP: Record<string, string> = {
  applique_lace_white: 'applique_lace_white.4c8cc4dc.webp',
  baroque_blue: 'baroque_blue.cb7be43a.webp',
  baroque_gold: 'baroque_gold.b694b292.webp',
  baroque_v2_darkblue: 'baroque_v2_darkblue.71a96c98.webp',
  baroque_v2_darkgreen: 'baroque_v2_darkgreen.d32942f1.webp',
  baroque_v2_darkred: 'baroque_v2_darkred.fb78df9c.webp',
  boho_floral_brown: 'boho_floral_brown.68efdf4d.webp',
  boho_floral_green: 'boho_floral_green.ad64d9e9.webp',
  boho_floral_pink: 'boho_floral_pink.964362f5.webp',
  brocade_flower_red: 'brocade_flower_red.a19becd2.webp',
  calla_lily_white: 'calla_lily_white.c3051d1d.webp',
  chateau_blue: 'chateau_blue.cc9f22c8.webp',
  chateau_green: 'chateau_green.5073169e.webp',
  cherry_blossom_pink: 'cherry_blossom_pink.23b01e1b.webp',
  chibi_red: 'chibi_red.9b0b4a62.webp',
  co_ba_red: 'co_ba_red.98b8cfdb.webp',
  crystal_floral_blue: 'crystal_floral_blue.b8d1c0ae.webp',
  crystal_floral_green: 'crystal_floral_green.064b60f2.webp',
  crystal_floral_red: 'crystal_floral_red.11abb2b8.webp',
  double_dragon_blue: 'double_dragon_blue.e006cece.webp',
  double_dragon_green: 'double_dragon_green.4f7b14c5.webp',
  double_dragon_red: 'double_dragon_red.e3dd75ad.webp',
  double_phoenix_green: 'double_phoenix_green.815225f7.webp',
  double_phoenix_red: 'double_phoenix_red.3bfb98ec.webp',
  dragon_phoenix_black: 'dragon_phoenix_black.a90341bb.webp',
  dragon_phoenix_blue: 'dragon_phoenix_blue.bfd4ff1e.webp',
  dragon_phoenix_green: 'dragon_phoenix_green.93d16f47.webp',
  dragon_phoenix_red: 'dragon_phoenix_red.ed0480da.webp',
  dragon_phoenix_v2_red: 'dragon_phoenix_v2_red.d2e68638.webp',
  dragon_phoenix_v3_red: 'dragon_phoenix_v3_red.e041b5dd.webp',
  dragon_phoenix_v4_red: 'dragon_phoenix_v4_red.8ddb5b57.webp',
  dried_flower_v2_green: 'dried_flower_v2_green.039f496a.webp',
  elegant_leaf_green: 'elegant_leaf_green.14803fcc.webp',
  floral_fiesta_yellow: 'floral_fiesta_yellow.e3233b00.webp',
  florence_brown: 'florence_brown.7cd12fe1.webp',
  folk_floral_blue: 'folk_floral_blue.81a68336.webp',
  glass_garden_blue: 'glass_garden_blue.9057696b.webp',
  glass_garden_green: 'glass_garden_green.aacdf716.webp',
  glass_garden_light_green: 'glass_garden_light_green.2327a824.webp',
  glass_garden_pink: 'glass_garden_pink.e2c3377f.webp',
  hoa_dai_pink: 'hoa_dai_pink.f01c83b5.webp',
  hoa_kho_orange: 'hoa_kho_orange.11f1f15d.webp',
  hoa_kho_v2_blue: 'hoa_kho_v2_blue.31ceefdf.webp',
  hoa_tinh_red: 'hoa_tinh_red.bff9dbe6.webp',
  jasmine_white: 'jasmine_white.16e1ed7f.webp',
  lien_hoa_pink: 'lien_hoa_pink.da895261.webp',
  lien_hoa_v2_green: 'lien_hoa_v2_green.19afaa39.webp',
  mahal_gold: 'mahal_gold.408faa19.webp',
  mandap_darkred: 'mandap_darkred.8a8e81b1.webp',
  marble_yellow: 'marble_yellow.e8c15e5a.webp',
  minimalism_brown: 'minimalism_brown.4ee237c0.webp',
  minimalism_darkblue: 'minimalism_darkblue.4cb70355.webp',
  minimalism_darkbrown: 'minimalism_darkbrown.06e3bfff.webp',
  minimalism_darkred: 'minimalism_darkred.d60d4ed8.webp',
  minimalism_green: 'minimalism_green.18f0f6fd.webp',
  minimalism_purple: 'minimalism_purple.a9c64410.webp',
  minimalism_red: 'minimalism_red.d31b2e39.webp',
  nhat_binh_red: 'nhat_binh_red.793a8042.webp',
  nomad_brown: 'nomad_brown.0f6ddd16.webp',
  porcelain_blue: 'porcelain_blue.789dab94.webp',
  porcelain_brown: 'porcelain_brown.955ff19b.webp',
  porcelain_red: 'porcelain_red.9647d2d8.webp',
  porcelain_v2_green: 'porcelain_v2_green.8cf460ee.webp',
  porcelain_v2_pink: 'porcelain_v2_pink.914f3930.webp',
  porcelain_v2_red: 'porcelain_v2_red.2b54d65a.webp',
  qasr_blue: 'qasr_blue.4f227638.webp',
  qasr_gold: 'qasr_gold.75608644.webp',
  qasr_green: 'qasr_green.fe139df0.webp',
  riviera_blue: 'riviera_blue.8a5c2b0c.webp',
  royal_blue: 'royal_blue.6c67d365.webp',
  royal_green: 'royal_green.c9f27e5a.webp',
  royal_red: 'royal_red.fa9bcdab.webp',
  royal_v2_green: 'royal_v2_green.9e2ded33.webp',
  royal_v2_purple: 'royal_v2_purple.17611c9c.webp',
  santorini_blue: 'santorini_blue.1122236a.webp',
  san_miguel_yellow: 'san_miguel_yellow.22977001.webp',
  saraya_gold: 'saraya_gold.bf6d3091.webp',
  silk_flora_brown: 'silk_flora_brown.9f083309.webp',
  silk_ribbon_darkred: 'silk_ribbon_darkred.5ee948b0.webp',
  silk_ribbon_green: 'silk_ribbon_green.0e99b42a.webp',
  silk_ribbon_pink: 'silk_ribbon_pink.db790df6.webp',
  song_hac_red: 'song_hac_red.6bba531a.webp',
  song_hy_green: 'song_hy_green.7f0d10fa.webp',
  song_hy_red: 'song_hy_red.197afce7.webp',
  song_hy_v2_red: 'song_hy_v2_red.b7d86a91.webp',
  spring_garden_blue: 'spring_garden_blue.b33d50b9.webp',
  spring_garden_green: 'spring_garden_green.3734bfda.webp',
  spring_garden_red: 'spring_garden_red.5d0604e5.webp',
  sunflower: 'sunflower.6a3cb26b.webp',
};

const rawItems = rawCatalogJson as RawCatalogItem[];
const catalogImages: Record<string, string> = catalogImageUrls;

const mappedTemplates: WeddingTemplate[] = rawItems.map((item, idx) => {
  const { styleCategory, styleLabel } = mapStyleCategory(item.style);
  const colorLabel = mapColorLabel(item.colorTag);
  const sampleCouple = SAMPLE_COUPLES[idx % SAMPLE_COUPLES.length];

  // Tìm ảnh dọc dài (listing) nếu có để cuộn mượt trong Popup Modal
  const baseAssetKey = item.thumbnailUrl.split('/').pop()?.split('.')[0] ?? '';
  const listingFilename = LISTING_FILE_MAP[baseAssetKey];
  const listingUrl = listingFilename
    ? `/legacy/chungdoi/_external/assets.chungdoi.com/template-previews/vi/listing/${listingFilename}`
    : item.thumbnailUrl;

  return {
    id: item.id,
    code: item.code.replace(/^CD-/i, 'M').replace(/^CL-/i, 'M'),
    rawCode: item.code,
    referenceCode: (cineLoveReferences as Record<string, string>)[item.id],
    slug: item.slug,
    originalSlug: item.originalSlug,
    name: item.name,
    description: item.description,
    source: item.source,
    eventType: item.eventType,
    eventSubType: item.eventSubType,
    eventSubTypeLabel: item.eventSubTypeLabel,
    genreLabel: item.genreLabel,
    styleCategory,
    styleLabel,
    subStyle: item.subStyle,
    subStyleLabel: item.subStyleLabel,
    colorTag: item.colorTag,
    colorCode: item.primaryColor,
    colorLabel,
    accentColor: item.accentColor,
    tier: item.tier,
    tierLabel: item.tierLabel,
    thumbnailUrl: catalogImages[item.thumbnailUrl] || item.thumbnailUrl,
    listingUrl,
    showcaseUrl: catalogImages[item.showcaseUrl] || item.showcaseUrl,
    demoUrl: item.demoUrl,
    detailUrl: item.detailUrl,
    tags: item.tags,
    isNew: idx < 36,
    isFeatured: item.isFeatured || idx < 12,
    isBilingual: item.source === 'CHUNGDOI' || idx % 2 === 0,
    usageCount: item.usesCount,
    viewsCount: item.viewsCount,
    likesCount: item.likesCount,
    hasEnvelopeEffect: item.hasEnvelope,
    openingEffectType: item.openingEffectType,
    openingEffectLabel: item.openingEffectLabel || undefined,
    sampleCouple,
  };
});

// Gộp chung 89 mẫu Chung Đôi và 188 mẫu CineLove thành 1 kho thống nhất 277 mẫu (đan xen hài hòa)
const groupA = mappedTemplates.filter((t) => t.source === 'CHUNGDOI');
const groupB = mappedTemplates.filter((t) => t.source === 'CINELOVE');

// Đưa mẫu thiệp thật theo mẫu thiết kế (Song Hỷ - Đỏ) lên vị trí đầu tiên của kho mẫu (#M001)
const songHyDoIdx = groupA.findIndex(
  (t) => t.id === 'cd-song-hy-do' || t.originalSlug === 'song-hy-do'
);
if (songHyDoIdx > 0) {
  const [songHyDo] = groupA.splice(songHyDoIdx, 1);
  songHyDo.isFeatured = true;
  groupA.unshift(songHyDo);
}
const mergedUnifiedTemplates: WeddingTemplate[] = [];
let idxA = 0;
let idxB = 0;
while (idxA < groupA.length || idxB < groupB.length) {
  if (idxA < groupA.length) {
    mergedUnifiedTemplates.push(groupA[idxA++]);
  }
  if (idxB < groupB.length) {
    mergedUnifiedTemplates.push(groupB[idxB++]);
  }
  if (idxB < groupB.length) {
    mergedUnifiedTemplates.push(groupB[idxB++]);
  }
}

export const WEDDING_TEMPLATES: WeddingTemplate[] = mergedUnifiedTemplates.map((tpl, index) => ({
  ...tpl,
  code: tpl.code || `M${String(index + 1).padStart(3, '0')}`,
}));

// Source collections share the same stable records used by saved invitation lookup.
export const CINELOVE_TEMPLATES = WEDDING_TEMPLATES.filter(template => template.source === 'CINELOVE');
export const CHUNGDOI_TEMPLATES = WEDDING_TEMPLATES.filter(template => template.source === 'CHUNGDOI');

export const PRICING_PLANS: PricingPlan[] = [
  {
    code: 'FREE',
    name: 'Free',
    badge: 'Dùng thử miễn phí',
    subtitle: 'Dành cho các cặp đôi muốn trải nghiệm trình thiết kế và tạo thiệp nhanh chóng.',
    priceVnd: 0,
    storageDuration: '6 tháng',
    maxPhotos: 10,
    maxInvitations: 1,
    maxViews: 300,
    templateAccess: 'Tất cả mẫu Miễn phí trong kho 277 mẫu',
    isPopular: false,
    features: [
      'Trình thiết kế thiệp trực quan, dễ dùng trên điện thoại',
      'Đổi mẫu tự do không cần nhập lại thông tin',
      'Thư viện nhạc nền đám cưới phổ biến',
      'Hiển thị đếm ngược, lịch trình & bản đồ Google Maps',
      'Gửi link hoặc mã QR qua Zalo, Messenger không giới hạn',
    ],
  },
  {
    code: 'BASIC',
    name: 'Basic',
    badge: 'Lựa chọn phổ biến nhất',
    subtitle: 'Phù hợp cho hầu hết các cặp đôi muốn thiệp cưới chỉn chu, quản lý RSVP & mừng cưới.',
    priceVnd: 199000,
    storageDuration: '2 năm',
    maxPhotos: 50,
    maxInvitations: 3,
    maxViews: 10000,
    templateAccess: 'Mẫu Miễn phí + Mẫu Basic',
    isPopular: true,
    features: [
      'Bao gồm toàn bộ tính năng gói Free',
      'Xóa hoàn toàn dòng chữ watermark chân trang',
      'Hộp mừng cưới tinh tế (Tự động tạo mã VietQR ngân hàng)',
      'Sổ lưu bút lời chúc & xác nhận tham dự (RSVP) trực tuyến',
      'Thống kê chi tiết số khách đi / vắng để chốt bàn tiệc',
      'Hỗ trợ hiển thị song ngữ song song (Việt - Anh / Hoa / Hàn...)',
    ],
  },
  {
    code: 'PREMIUM',
    name: 'Premium',
    badge: 'Cao cấp & Toàn diện',
    subtitle: 'Giải pháp đặc biệt với toàn bộ 277+ mẫu độc quyền và cá nhân hóa tên từng vị khách mời.',
    priceVnd: 299000,
    storageDuration: '5 năm',
    maxPhotos: 100,
    maxInvitations: 5,
    maxViews: 50000,
    templateAccess: 'Mở khóa TẤT CẢ 277+ mẫu thiết kế độc quyền',
    isPopular: false,
    features: [
      'Bao gồm toàn bộ tính năng gói Basic',
      'Mỗi khách mời 1 đường dẫn riêng, tự động in tên & vai vế lên phong bì',
      'Theo dõi trạng thái khách đã mở xem thiệp bao nhiêu lần',
      'Tải lên nhạc nền kỷ niệm riêng & font chữ tùy chỉnh',
      'Đầy đủ hiệu ứng mở màn: Phong bì 3D, Cửa trượt Hỷ, Photobooth, Điện ảnh',
      'Đội ngũ hỗ trợ chỉnh sửa 1-1 phản hồi dưới 1 phút',
    ],
  },
];

export const PRICING_COMPARISON_ROWS: PricingFeatureComparisonRow[] = [
  {
    featureName: 'Số lượng thiệp / website được tạo (Nhà Trai / Nhà Gái / Báo Hỷ)',
    category: 'LIMITS',
    freeValue: '1 thiệp',
    basicValue: '3 thiệp',
    premiumValue: '5 thiệp',
  },
  {
    featureName: 'Thời hạn lưu trữ và truy cập thiệp',
    category: 'LIMITS',
    freeValue: '6 tháng',
    basicValue: '2 năm',
    premiumValue: '5 năm',
  },
  {
    featureName: 'Số lượng ảnh cưới chất lượng cao tải lên',
    category: 'LIMITS',
    freeValue: '10 ảnh',
    basicValue: '50 ảnh',
    premiumValue: '100 ảnh',
  },
  {
    featureName: 'Số lượt khách mở xem thiệp tối đa',
    category: 'LIMITS',
    freeValue: '300 lượt',
    basicValue: '10.000 lượt',
    premiumValue: '50.000 lượt',
  },
  {
    featureName: 'Kho mẫu thiệp được sử dụng (277+ mẫu Chung Đôi & CineLove)',
    category: 'DESIGN',
    freeValue: 'Mẫu Miễn phí',
    basicValue: 'Miễn phí + Basic',
    premiumValue: 'Toàn bộ 277+ mẫu',
  },
  {
    featureName: 'Đổi mẫu thiệp không mất thông tin đã nhập',
    category: 'DESIGN',
    freeValue: true,
    basicValue: true,
    premiumValue: true,
  },
  {
    featureName: 'Tắt dòng chữ Watermark chân trang',
    category: 'DESIGN',
    freeValue: false,
    basicValue: true,
    premiumValue: true,
  },
  {
    featureName: 'Hỗ trợ thiệp cưới Song Ngữ hiển thị song song',
    category: 'DESIGN',
    freeValue: false,
    basicValue: true,
    premiumValue: true,
  },
  {
    featureName: 'Tải lên nhạc nền riêng & Font chữ cá nhân',
    category: 'DESIGN',
    freeValue: false,
    basicValue: false,
    premiumValue: true,
  },
  {
    featureName: 'Hộp mừng cưới QR Ngân hàng & Sổ lưu bút lời chúc',
    category: 'GUEST_RSVP',
    freeValue: false,
    basicValue: true,
    premiumValue: true,
  },
  {
    featureName: 'Khách mời xác nhận tham dự (RSVP), số người đi cùng & xe đưa đón',
    category: 'GUEST_RSVP',
    freeValue: true,
    basicValue: true,
    premiumValue: true,
  },
  {
    featureName: 'Tên khách mời tự động trên phong bì & Theo dõi số lần khách mở thiệp',
    category: 'GUEST_RSVP',
    freeValue: false,
    basicValue: false,
    premiumValue: true,
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    customerName: 'Hương Phạm',
    coupleNames: 'Hương Phạm (Trích đánh giá từ kho mẫu Chung Đôi)',
    source: 'Google',
    dateLabel: 'Đã xác thực',
    content:
      'Thực sự rất vui vì trải nghiệm làm thiệp tại đây. Không chỉ có kho mẫu đẹp, thanh lịch mà dịch vụ chăm sóc khách hàng là điểm cộng lớn nhất. Đổi mẫu thử thoải mái mà không phải gõ lại thông tin.',
    templateUsed: 'Minimalism - Đỏ Đậm',
  },
  {
    id: 'rev-2',
    customerName: 'Lê Đức Trung',
    coupleNames: 'Lê Đức Trung (Trích đánh giá từ kho mẫu Chung Đôi)',
    source: 'Google',
    dateLabel: 'Đã xác thực',
    content:
      'Tính năng mỗi khách một link riêng hiện sẵn tên trên phong bì cực kỳ lịch sự. Các bác lớn tuổi mở từ Zalo ai cũng khen thiệp chạy mượt, chữ rõ và có sẵn chỉ đường Google Maps.',
    templateUsed: 'Song Hỷ V2 - Đỏ',
  },
  {
    id: 'rev-3',
    customerName: 'Vũ Duyên',
    coupleNames: 'Vũ Duyên (Trích đánh giá từ kho mẫu Chung Đôi)',
    source: 'Facebook',
    dateLabel: 'Đã xác thực',
    content:
      'Nhờ bảng thống kê RSVP báo rõ ai đi, đi mấy người, có cần xe đưa đón hay ăn chay không mà hai vợ chồng mình chốt số bàn tiệc nhẹ tênh, không bị dư cỗ như đám cưới truyền thống.',
    templateUsed: 'Tơ Duyên - Hồng',
  },
  {
    id: 'rev-4',
    customerName: 'Lý Hoàng Gia Thư',
    coupleNames: 'Lý Hoàng Gia Thư (Trích đánh giá từ kho mẫu Chung Đôi)',
    source: 'Facebook',
    dateLabel: 'Đã xác thực',
    content:
      'Gia đình chồng mình ở nước ngoài nên tính năng thiệp cưới song ngữ hiển thị song song cứu nguy cho tụi mình rất nhiều. Giao diện cực kỳ sang trọng và tinh tế!',
    templateUsed: 'Baroque V2 - Vàng',
  },
];

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    id: 'guide-1',
    slug: 'tao-thiep-cuoi-dau-tien-trong-5-phut',
    title: 'Hướng dẫn tạo thiệp cưới online đầu tiên chỉ trong 5 phút',
    category: 'Bắt đầu nhanh',
    readTimeMinutes: 3,
    summary: 'Quy trình 4 bước từ lúc chọn mẫu thiệp trong kho 277 mẫu đến khi xuất bản đường dẫn riêng.',
    steps: [
      'Truy cập Thư viện Mẫu thiệp và bấm "Xem demo" để trải nghiệm hiệu ứng mở phong bì, cửa trượt hoặc photobooth ngay trên điện thoại.',
      'Bấm "Tạo thiệp", nhập tên Cô dâu - Chú rể, thông tin phụ huynh hai bên và giờ tổ chức lễ cưới / tiệc cưới.',
      'Tải lên ảnh bìa và album ảnh cưới (hệ thống tự động tối ưu chuẩn WebP giúp trang tải nhanh dưới 2 giây).',
      'Kiểm tra ở chế độ "Xem trước Mobile" và bấm "Xuất bản" để nhận link thiệp riêng cùng mã QR.',
    ],
    proTip: 'Bạn có thể tạo riêng 2 thiệp cho Nhà Trai và Nhà Gái chỉ bằng nút "Nhân bản thiệp" mà không cần nhập lại từ đầu.',
  },
  {
    id: 'guide-2',
    slug: 'doi-mau-thiep-khong-mat-du-lieu',
    title: 'Cách đổi mẫu thiết kế tự do giữa 277 mẫu mà không cần nhập lại thông tin',
    category: 'Chỉnh sửa & Đa phương tiện',
    readTimeMinutes: 2,
    summary: 'Toàn bộ thông tin cô dâu chú rể, ngày giờ, địa điểm và album ảnh được bảo toàn 100% khi bạn thử giao diện mới.',
    steps: [
      'Trong Trình chỉnh sửa thiệp, chọn mục "Đổi mẫu thiết kế" trên thanh công cụ.',
      'Chọn bất kỳ mẫu nào trong thư viện 277 mẫu thiệp bạn muốn thử.',
      'Hệ thống tự động ánh xạ tên, ngày cưới, lịch trình và album ảnh sang bố cục mới ngay lập tức.',
      'Đường dẫn (link) bạn đã gửi cho khách mời trước đó vẫn giữ nguyên và tự động cập nhật giao diện mới nhất.',
    ],
    proTip: 'Hệ thống lưu nháp tự động sau mỗi thao tác chỉnh sửa để bạn không bao giờ bị mất dữ liệu khi rớt mạng.',
  },
  {
    id: 'guide-3',
    slug: 'ca-nhan-hoa-ten-khach-moi-va-theo-doi-rsvp',
    title: 'Tạo link cá nhân hóa tên khách mời hàng loạt & chốt số bàn qua RSVP',
    category: 'Quản lý khách & RSVP',
    readTimeMinutes: 4,
    summary: 'Cách nhập danh sách khách mời từ Excel, tự động gắn vai vế trên phong bì và theo dõi ai đã mở thiệp.',
    steps: [
      'Mở mục "Quản lý khách mời" của thiệp cưới và thêm từng khách hoặc dán danh sách hàng loạt.',
      'Chọn vai vế lời chào (Ví dụ: "Kính mời Bác", "Thân mời Anh/Chị", "Mời Bạn") để hiển thị trang trọng trên phong bì.',
      'Sao chép đường dẫn riêng của từng khách để gửi qua Zalo hoặc Messenger kèm ảnh preview đẹp mắt.',
      'Theo dõi trực tiếp số lượt khách mở xem thiệp, số người xác nhận tham dự (RSVP) và nhu cầu xe đưa đón / món chay.',
    ],
    proTip: 'Bạn có thể tạo "Link cộng tác thêm khách" gửi cho bố mẹ hai bên để phụ huynh tự điền danh sách khách mà không cần đăng nhập tài khoản.',
  },
  {
    id: 'guide-4',
    slug: 'gan-ban-do-google-maps-va-hop-mung-cuoi-qr',
    title: 'Gắn bản đồ chỉ đường Google Maps & thiết lập Hộp mừng cưới VietQR tinh tế',
    category: 'Chỉnh sửa & Đa phương tiện',
    readTimeMinutes: 3,
    summary: 'Giúp khách mời tìm đường đến sảnh tiệc dễ dàng và gửi quà mừng cưới thuận tiện, lịch sự.',
    steps: [
      'Tại phần Địa điểm tổ chức, dán link Google Maps hoặc tìm tên nhà hàng tiệc cưới để ghim tọa độ chính xác.',
      'Bật tính năng "Hộp mừng cưới / Gửi quà từ xa" trong phần Tiện ích thiệp.',
      'Chọn ngân hàng, nhập số tài khoản và tên chủ tài khoản của Cô dâu / Chú rể để hệ thống sinh mã VietQR chuẩn.',
      'Khi khách mời mở thiệp trên điện thoại, họ có thể tải mã QR hoặc sao chép số tài khoản chỉ với 1 chạm.',
    ],
    proTip: 'Thông tin ngân hàng chỉ hiển thị khi khách chủ động bấm vào biểu tượng "Gửi quà mừng", giữ trọn sự tinh tế cho tấm thiệp.',
  },
  {
    id: 'guide-5',
    slug: 'cach-viet-loi-moi-cuoi-trang-trong-cho-tung-nhom-khach',
    title: 'Cẩm nang cách viết lời mời cưới ấm áp, trang trọng cho từng nhóm khách mời',
    category: 'Cẩm nang cưới',
    readTimeMinutes: 5,
    summary: 'Gợi ý mẫu câu mời cưới dành cho họ hàng lớn tuổi, đồng nghiệp công ty và hội bạn thân.',
    steps: [
      'Với người lớn tuổi và họ hàng: Ưu tiên ngôn từ lễ phép, nêu rõ tên phụ huynh hai bên và ngày giờ âm lịch.',
      'Với đồng nghiệp và đối tác: Ngắn gọn, lịch sự, nhấn mạnh thời gian đón khách và bản đồ chỉ đường.',
      'Với bạn bè thân thiết: Kết hợp câu chuyện tình yêu ngắn gọn, hình ảnh kỷ niệm và lời nhắn gửi lời chúc.',
      'Với khách mời quốc tế: Bật chế độ Song Ngữ để hiển thị tiếng Việt và tiếng Anh song song trên cùng một thiệp.',
    ],
    proTip: 'Trong trình chỉnh sửa của chúng tôi đã tích hợp sẵn 15+ mẫu câu lời mời chuẩn mực để bạn chọn chỉ với 1 cú nhấp chuột.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'GENERAL',
    question: 'Tạo thiệp cưới online tại đây có miễn phí không?',
    answer:
      'Có! Bạn hoàn toàn có thể bắt đầu với gói Miễn phí (0đ) để tạo thiệp, sử dụng các mẫu miễn phí và chia sẻ cho khách mời. Ngoài ra bạn còn được dùng thử toàn bộ tính năng cao cấp trong 3 ngày — khi nào thực sự ưng ý mới quyết định nâng cấp.',
  },
  {
    id: 'faq-2',
    category: 'GENERAL',
    question: 'Tôi có thể chỉnh sửa thông tin hoặc đổi mẫu sau khi đã xuất bản và gửi link cho khách không?',
    answer:
      'Hoàn toàn được. Bạn có thể sửa giờ đón khách, thay ảnh cưới hoặc thậm chí đổi sang bất kỳ mẫu nào trong 277+ mẫu thiết kế bất cứ lúc nào. Đường dẫn (URL) đã gửi cho khách mời không thay đổi và khách sẽ luôn thấy phiên bản mới nhất.',
  },
  {
    id: 'faq-3',
    category: 'GUEST_RSVP',
    question: 'Làm sao để gửi thiệp cho khách mời? Khách có cần cài ứng dụng không?',
    answer:
      'Khách mời KHÔNG cần cài đặt bất kỳ ứng dụng nào. Bạn chỉ cần sao chép đường dẫn thiệp (hoặc mã QR) và gửi qua Zalo, Messenger, SMS. Khi khách chạm vào link, thiệp sẽ mở mượt mà ngay trên trình duyệt điện thoại.',
  },
  {
    id: 'faq-4',
    category: 'GUEST_RSVP',
    question: 'Làm sao tôi biết ai đã xác nhận tham dự (RSVP) và ai đã mở xem thiệp?',
    answer:
      'Trong trang Quản lý khách mời, hệ thống tự động thống kê tổng số người sẽ tham dự, ai bận không đến được, số người đi cùng, yêu cầu xe đưa đón hay ăn chay. Với link cá nhân hóa, bạn còn biết chính xác khách nào đã mở thiệp bao nhiêu lần.',
  },
  {
    id: 'faq-5',
    category: 'PRIVACY',
    question: 'Danh sách khách mời, số điện thoại và dữ liệu RSVP được bảo mật như thế nào?',
    answer:
      'Chúng tôi tuân thủ nghiêm ngặt quy chuẩn bảo vệ dữ liệu cá nhân: danh sách khách mời và thông tin liên hệ tuyệt đối KHÔNG công khai trên đường dẫn thiệp. Chỉ chủ sở hữu tài khoản mới có quyền xem thống kê RSVP, và mặc định thiệp riêng tư được gắn thẻ noindex để không xuất hiện tự do trên công cụ tìm kiếm.',
  },
  {
    id: 'faq-6',
    category: 'PRICING',
    question: 'Có thể sử dụng tên miền riêng và lưu giữ thiệp làm kỷ niệm lâu dài không?',
    answer:
      'Gói Basic lưu trữ thiệp trong 2 năm và gói Premium lưu trữ lên tới 5 năm (kèm tính năng xuất video thiệp để bạn lưu về máy vĩnh viễn). Bạn cũng có thể tùy chỉnh đường dẫn (slug) mang tên hai vợ chồng hoặc liên hệ đội ngũ hỗ trợ để cấu hình tên miền riêng.',
  },
];
