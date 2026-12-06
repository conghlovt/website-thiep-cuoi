import rawCatalogJson from './fullTemplateCatalog.json';
import { isLoveaTemplateSource } from '../utils/loveaIdentity';
import catalogImageUrls from './catalogImageUrls.json';
import loveaReferences from './loveaTemplateReferences.json';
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
  { value: 'BOOK', label: 'Mở cuốn sách' },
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

const rawItems = rawCatalogJson as RawCatalogItem[];
const catalogImages: Record<string, string> = catalogImageUrls;

export const WEDDING_TEMPLATES: WeddingTemplate[] = rawItems
  .filter((item) => isLoveaTemplateSource(item.source))
  .map((item, idx) => {
    const { styleCategory, styleLabel } = mapStyleCategory(item.style);
    const colorLabel = mapColorLabel(item.colorTag);
    const sampleCouple = SAMPLE_COUPLES[idx % SAMPLE_COUPLES.length];
    const normalizedCode = item.code.replace(/^CL-/i, 'M') || `M${String(idx + 1).padStart(3, '0')}`;

    return {
      id: item.id,
      code: normalizedCode,
      rawCode: item.code,
      referenceCode: (loveaReferences as Record<string, string>)[item.id],
      slug: item.slug,
      originalSlug: item.originalSlug,
      name: item.name,
      description: item.description,
      source: 'LOVEA' as const,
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
      showcaseUrl: catalogImages[item.showcaseUrl] || item.showcaseUrl,
      demoUrl: item.demoUrl,
      detailUrl: item.detailUrl,
      tags: item.tags,
      isNew: idx < 36,
      isFeatured: item.isFeatured || idx < 12,
      isBilingual: idx % 2 === 0,
      usageCount: item.usesCount,
      viewsCount: item.viewsCount,
      likesCount: item.likesCount,
      hasEnvelopeEffect: item.hasEnvelope,
      openingEffectType: item.openingEffectType,
      openingEffectLabel: item.openingEffectLabel || undefined,
      sampleCouple,
    };
  });

export const LOVEA_TEMPLATES = WEDDING_TEMPLATES;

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
    templateAccess: 'Các mẫu Miễn phí trong kho thiệp',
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
    subtitle: 'Giải pháp đặc biệt với toàn bộ 188+ mẫu độc quyền và cá nhân hóa tên từng vị khách mời.',
    priceVnd: 299000,
    storageDuration: '5 năm',
    maxPhotos: 100,
    maxInvitations: 5,
    maxViews: 50000,
    templateAccess: 'Mở khóa TẤT CẢ 188+ mẫu thiết kế độc quyền',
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
    featureName: 'Kho mẫu thiệp được sử dụng (188+ mẫu Lovea)',
    category: 'DESIGN',
    freeValue: 'Mẫu Miễn phí',
    basicValue: 'Miễn phí + Basic',
    premiumValue: 'Toàn bộ 188+ mẫu',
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
    coupleNames: 'Hương Phạm (Khách hàng Lovea)',
    source: 'Google',
    dateLabel: 'Đã xác thực',
    content:
      'Thực sự rất vui vì trải nghiệm làm thiệp tại đây. Không chỉ có kho mẫu đẹp, thanh lịch mà dịch vụ chăm sóc khách hàng là điểm cộng lớn nhất. Đổi mẫu thử thoải mái mà không phải gõ lại thông tin.',
    templateUsed: 'Thiệp cưới hồng pastel Marry me',
  },
  {
    id: 'rev-2',
    customerName: 'Lê Đức Trung',
    coupleNames: 'Lê Đức Trung (Khách hàng Lovea)',
    source: 'Google',
    dateLabel: 'Đã xác thực',
    content:
      'Tính năng mỗi khách một link riêng hiện sẵn tên trên phong bì cực kỳ lịch sự. Các bác lớn tuổi mở từ Zalo ai cũng khen thiệp chạy mượt, chữ rõ và có sẵn chỉ đường Google Maps.',
    templateUsed: 'Thiệp cưới phong bì kem hoa cúc',
  },
  {
    id: 'rev-3',
    customerName: 'Vũ Duyên',
    coupleNames: 'Vũ Duyên (Khách hàng Lovea)',
    source: 'Facebook',
    dateLabel: 'Đã xác thực',
    content:
      'Nhờ bảng thống kê RSVP báo rõ ai đi, đi mấy người, có cần xe đưa đón hay ăn chay không mà hai vợ chồng mình chốt số bàn tiệc nhẹ tênh, không bị dư cỗ như đám cưới truyền thống.',
    templateUsed: 'Thiệp cưới hoa hồng đỏ Our Love Story',
  },
  {
    id: 'rev-4',
    customerName: 'Lý Hoàng Gia Thư',
    coupleNames: 'Lý Hoàng Gia Thư (Khách hàng Lovea)',
    source: 'Facebook',
    dateLabel: 'Đã xác thực',
    content:
      'Gia đình chồng mình ở nước ngoài nên tính năng thiệp cưới song ngữ hiển thị song song cứu nguy cho tụi mình rất nhiều. Giao diện cực kỳ sang trọng và tinh tế!',
    templateUsed: 'Thiệp cưới vòm trắng đỏ đô',
  },
];

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    id: 'guide-1',
    slug: 'tao-thiep-cuoi-dau-tien-trong-5-phut',
    title: 'Hướng dẫn tạo thiệp cưới online đầu tiên với 4 bước',
    category: 'Bắt đầu nhanh',
    readTimeMinutes: 3,
    summary: 'Quy trình 4 bước từ lúc chọn mẫu thiệp đến khi xuất bản đường dẫn riêng.',
    steps: [
      'Mở Mẫu thiệp, chọn một mẫu và xem trước nội dung cùng hiệu ứng mở thiệp.',
      'Dùng mẫu để mở trình chỉnh sửa. Điền tên cô dâu, chú rể, ngày giờ và địa điểm trong các mục tương ứng; đăng nhập để lưu bản nháp vào tài khoản.',
      'Thay ảnh trong các khung của mẫu, sửa lời mời và kiểm tra lại vùng cắt ảnh, tên, ngày và thông tin buổi lễ.',
      'Xem như khách mời trên các kích thước thiết bị, xử lý các mục cần kiểm tra rồi chọn Kiểm tra & xuất bản để lấy đường dẫn và mã QR.',
    ],
    proTip: 'Theo dõi trạng thái lưu trên thiết bị và đồng bộ tài khoản. Bản xem trước giúp kiểm tra thiệp; khách chỉ mở được đường dẫn công khai sau khi bạn xuất bản.',
  },
  {
    id: 'guide-2',
    slug: 'doi-mau-thiep-khong-mat-du-lieu',
    title: 'Đổi mẫu thiệp và kiểm tra lại thông tin đã nhập',
    category: 'Chỉnh sửa & Đa phương tiện',
    readTimeMinutes: 2,
    summary: 'Giữ thông tin chung, lưu bản sao trước khi đổi mẫu và kiểm tra lại chữ, ảnh trên bố cục mới.',
    steps: [
      'Trong trình chỉnh sửa, bật Chế độ nâng cao rồi mở mục "Đổi mẫu".',
      'Chọn mẫu bạn muốn thử và đọc thông tin trong cửa sổ xác nhận.',
      'Xác nhận Sao lưu & Đổi sang mẫu này. Thông tin chung được giữ lại; chữ chưa liên kết, ảnh thay riêng và bố cục tùy chỉnh không tự chuyển sang mẫu mới.',
      'Kiểm tra lại tên, ngày, ảnh và từng phần của thiệp mới. Xem trước rồi xuất bản lại khi muốn cập nhật thiệp đang gửi cho khách; đường dẫn đã xuất bản được giữ cố định.',
    ],
    proTip: 'Có thể mở mục Khôi phục để xem các bản sao lưu còn được giữ trên thiết bị. Bản đã gửi cho khách vẫn là phiên bản xuất bản trước đó cho đến khi bạn xuất bản lại.',
  },
  {
    id: 'guide-3',
    slug: 'ca-nhan-hoa-ten-khach-moi-va-theo-doi-rsvp',
    title: 'Tạo link riêng cho khách mời và theo dõi RSVP',
    category: 'Quản lý khách & RSVP',
    readTimeMinutes: 4,
    summary: 'Thêm từng khách, đặt xưng hô, sao chép link riêng và xem phản hồi xác nhận tham dự.',
    steps: [
      'Lưu bản nháp vào tài khoản rồi mở mục Khách mời trong trình chỉnh sửa.',
      'Nhập tên, xưng hô và nhóm khách, sau đó chọn Thêm khách mời. Mỗi khách có một đường dẫn riêng dùng chung thiệp.',
      'Xuất bản thiệp, sao chép link của từng khách và gửi qua ứng dụng bạn sử dụng. Mở thử link để kiểm tra lời chào trước khi gửi.',
      'Mở Phản hồi & lời chúc trong editor hoặc Phản hồi tham dự trong tài khoản để lọc xác nhận, xem số người tham dự và các ghi chú đã gửi.',
    ],
    proTip: 'Xóa khách trong mục Khách mời sẽ thu hồi link riêng của khách đó. Thống kê RSVP ghi nhận phản hồi được gửi về; hiện chưa có thống kê xác định từng khách đã mở thiệp.',
  },
  {
    id: 'guide-4',
    slug: 'gan-ban-do-google-maps-va-hop-mung-cuoi-qr',
    title: 'Gắn Google Maps và thiết lập Hộp mừng cưới QR',
    category: 'Chỉnh sửa & Đa phương tiện',
    readTimeMinutes: 3,
    summary: 'Dán đường dẫn chỉ đường và cấu hình thông tin ngân hàng hoặc ảnh QR mừng cưới của hai bạn.',
    steps: [
      'Trong Lịch & địa điểm, điền địa chỉ và dán link Google Maps cho sự kiện. Mở thử đường dẫn để kiểm tra đúng địa điểm.',
      'Mở Hộp quà QR và bật Hiển thị mừng cưới với khách mời nếu bạn muốn dùng tính năng này.',
      'Điền ngân hàng, số tài khoản, chủ tài khoản để tạo VietQR khi ngân hàng được hỗ trợ, hoặc tải lên ảnh QR của bạn.',
      'Kiểm tra QR và thông tin tài khoản, xác nhận thông tin mừng cưới, xem như khách mời rồi xuất bản để áp dụng.',
    ],
    proTip: 'Lovea hiển thị thông tin và mã QR mừng cưới. Khách thực hiện chuyển khoản trong ứng dụng ngân hàng của mình; Zalo và Messenger có thể dùng để gửi đường dẫn thiệp.',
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
      'Với khách mời quốc tế: Soạn lời mời bằng ngôn ngữ phù hợp trong khối chữ của mẫu và kiểm tra font, dấu, độ dài trước khi gửi.',
    ],
    proTip: 'Khi chọn một khối chữ, bạn có thể dùng các gợi ý lời mời có sẵn rồi sửa lại xưng hô và nội dung cho phù hợp với người nhận.',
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
      'Hoàn toàn được. Bạn có thể sửa giờ đón khách, thay ảnh cưới hoặc thậm chí đổi sang bất kỳ mẫu nào trong 188+ mẫu thiết kế bất cứ lúc nào. Đường dẫn (URL) đã gửi cho khách mời không thay đổi và khách sẽ luôn thấy phiên bản mới nhất.',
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
