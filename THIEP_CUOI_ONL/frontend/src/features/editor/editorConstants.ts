import type { WeddingTemplate } from '../../types/domain';

export interface CeremonyEventItem {
  id: string;
  header: string;
  date: string;
  time: string;
}

export interface TimelineEventItem {
  id: string;
  time: string;
  label: string;
}

export interface RsvpQuestionItem {
  id: string;
  label: string;
  type: 'yesno' | 'text';
}

export interface BankAccountItem {
  id: string;
  label: string;
  bankCode: string;
  bankName: string;
  bankBin: string;
  bankLogo: string;
  accountNumber: string;
  accountName: string;
}

export interface MusicTrackItem {
  id: string;
  title: string;
  artist: string;
  duration: number;
  url: string;
  category: 'vietnamese' | 'english' | 'upbeat';
  isPopular?: boolean;
}

export interface InvitationEditorData {
  // 1. Thông tin cơ bản
  customEventHeadingEnabled: boolean;
  eventHeading: string;
  groomFullName: string;
  brideFullName: string;
  groomShortName: string;
  brideShortName: string;
  groomBirthOrder: string;
  brideBirthOrder: string;
  brideFirst: boolean;

  // 2. Ảnh đại diện & Ảnh Cô dâu - Chú rể
  showPhotos: boolean;
  heroPhoto: string;
  groomPhoto: string;
  bridePhoto: string;

  // 3. Album ảnh cưới
  showGallery: boolean;
  galleryLayout: 'grid' | 'masonry' | 'cards';
  galleryImages: string[];

  // 4. Thông tin gia đình
  showFamilyInfo: boolean;
  groomParentTitle: string;
  groomFather: string;
  groomMother: string;
  groomAddress: string;
  brideParentTitle: string;
  brideFather: string;
  brideMother: string;
  brideAddress: string;

  // 5. Lời báo hỷ / Thông báo mở đầu
  hideAnnouncement: boolean;
  customAnnouncementText: string;

  // 6. Lễ cưới (Lễ Thành Hôn / Vu Quy / Đính Hôn)
  ceremonyInfoTitle: string;
  ceremonies: CeremonyEventItem[];

  // 7. Tiệc cưới & Bản đồ
  showParty: boolean;
  partyType: 'wedding' | 'celebration' | 'engagement';
  receptionInfoTitle: string;
  date: string;
  time: string;
  timeFormat: '24h' | '12h';
  showReceptionTimes: boolean;
  guestReceptionTime: string;
  banquetTime: string;
  showCountdown: boolean;
  partyVenueTitle: string;
  address: string;
  showMap: boolean;
  mapAddress: string;

  // 8. Lịch trình đám cưới (Timeline)
  showTimeline: boolean;
  timelineTitle: string;
  timelineEvents: TimelineEventItem[];

  // 9. Dresscode (Trang phục dự tiệc)
  showDresscode: boolean;
  dresscodeTitle: string;
  dresscodeSubtitle: string;
  dresscodeColors: string[];

  // 10. Xác nhận tham dự (RSVP)
  showRsvp: boolean;
  rsvpDisplayMode: 'button' | 'inline';
  rsvpMaxGuestCount: number | null;
  rsvpQuestions: RsvpQuestionItem[];

  // 11. Sổ lưu bút / Lời chúc
  showGuestbook: boolean;

  // 12. Hộp mừng cưới / Mã QR Ngân hàng
  showBank: boolean;
  giftBoxTitle: string;
  giftDisplayMode: 'gift_box' | 'envelope' | 'qr_inline';
  bankAccounts: BankAccountItem[];

  // 13. Lời cảm ơn
  showThankYou: boolean;
  thankYouNote: string;

  // 14. Nhạc nền đám cưới
  musicTrackId: string;

  // 15. Phong bì & Ảnh xem trước khi chia sẻ MXH (OG Image)
  envelopeGreeting: string;
  ogImageMode: 'envelope' | 'photo';
  ogImage: string;

  // Ngôn ngữ & Xuất bản
  /** Chỉnh sửa trực tiếp trên mẫu demo: 't:<nodeId>' = chữ, 'i:<nodeId>' = ảnh */
  customOverrides?: Record<string, string>;
  activeLocales: string[];
  slug: string;
  isPublished: boolean;
}

export const WEDDING_MUSIC_TRACKS: MusicTrackItem[] = [
  {
    id: 'romantic-011',
    title: 'Em Đồng Ý (I Do)',
    artist: 'Đức Phúc x 911',
    duration: 215,
    url: '/audio/em-dong-y-i-do.mp3',
    category: 'vietnamese',
    isPopular: true,
  },
  {
    id: 'romantic-002',
    title: 'Beautiful In White',
    artist: 'Shane Filan',
    duration: 234,
    url: '/audio/beautiful-in-white.mp3',
    category: 'english',
    isPopular: true,
  },
  {
    id: 'romantic-015',
    title: 'Một Đời',
    artist: '14 Casper & Bon Nghiêm',
    duration: 328,
    url: '/audio/mot-doi.mp3',
    category: 'vietnamese',
    isPopular: true,
  },
  {
    id: 'romantic-010',
    title: 'Hơn Cả Yêu',
    artist: 'Đức Phúc',
    duration: 248,
    url: '/audio/hon-ca-yeu-duc-phuc.mp3',
    category: 'vietnamese',
    isPopular: true,
  },
  {
    id: 'romantic-013',
    title: 'Lễ Đường',
    artist: 'Kai Đinh',
    duration: 249,
    url: '/audio/le-duong.mp3',
    category: 'vietnamese',
    isPopular: true,
  },
  {
    id: 'romantic-012',
    title: 'Là Anh',
    artist: 'Phạm Lịch',
    duration: 200,
    url: '/audio/la-anh.mp3',
    category: 'vietnamese',
    isPopular: true,
  },
  {
    id: 'romantic-001',
    title: 'Perfect',
    artist: 'Ed Sheeran',
    duration: 263,
    url: '/audio/perfect-ed-sheeran.mp3',
    category: 'english',
    isPopular: true,
  },
  {
    id: 'romantic-009',
    title: 'Cầu Hôn',
    artist: 'Văn Mai Hương',
    duration: 240,
    url: '/audio/cau-hon-van-mai-huong.mp3',
    category: 'vietnamese',
  },
  {
    id: 'romantic-039',
    title: 'Ngày Mình Chung Đôi',
    artist: 'Hùng Min',
    duration: 294,
    url: '/audio/ngay-minh-chung-doi.mp3',
    category: 'vietnamese',
  },
  {
    id: 'romantic-014',
    title: '50 Năm Về Sau',
    artist: 'F47 & meChill & Đặng Thanh Tuyền',
    duration: 299,
    url: '/audio/50-nam-ve-sau.mp3',
    category: 'vietnamese',
  },
  {
    id: 'upbeat-011',
    title: 'Một Nhà',
    artist: 'Da LAB',
    duration: 186,
    url: '/audio/mot-nha-da-lab.mp3',
    category: 'upbeat',
  },
  {
    id: 'upbeat-006',
    title: 'Cưới Thôi',
    artist: 'Masew x Masiu x B Ray',
    duration: 180,
    url: '/audio/cuoi-thoi-masew.mp3',
    category: 'upbeat',
  },
  {
    id: 'upbeat-008',
    title: 'Xứng Đôi Cưới Thôi',
    artist: 'Lê Thiện Hiếu',
    duration: 202,
    url: '/audio/xung-doi-cuoi-thoi.mp3',
    category: 'upbeat',
  },
  {
    id: 'upbeat-007',
    title: 'Ngày Xuân Vui Cưới (Giao Hưởng)',
    artist: 'IOF VIET NAM',
    duration: 217,
    url: '/audio/ngay-xuan-vui-cuoi.mp3',
    category: 'upbeat',
  },
  {
    id: 'romantic-028',
    title: 'My Love',
    artist: 'Westlife',
    duration: 232,
    url: '/audio/my-love-westlife.mp3',
    category: 'english',
  },
  {
    id: 'romantic-005',
    title: 'I Wanna Grow Old With You',
    artist: 'Westlife',
    duration: 240,
    url: '/audio/grow-old-with-you.mp3',
    category: 'english',
  },
  {
    id: 'romantic-033',
    title: "Nothing's Going to Change My Love for You",
    artist: 'Westlife',
    duration: 229,
    url: '/audio/nothings-going-to-change-my-love-for-you.mp3',
    category: 'english',
  },
  {
    id: 'romantic-038',
    title: 'I Do',
    artist: '911',
    duration: 203,
    url: '/audio/i-do-911.mp3',
    category: 'english',
  },
  {
    id: 'romantic-004',
    title: 'Thinking Out Loud',
    artist: 'Ed Sheeran',
    duration: 281,
    url: '/audio/thinking-out-loud.mp3',
    category: 'english',
  },
  {
    id: 'romantic-074',
    title: 'Photograph',
    artist: 'Ed Sheeran',
    duration: 274,
    url: '/audio/photograph.mp3',
    category: 'english',
  },
  {
    id: 'romantic-003',
    title: 'You Are The Reason',
    artist: 'Calum Scott',
    duration: 195,
    url: '/audio/you-are-the-reason.mp3',
    category: 'english',
  },
  {
    id: 'romantic-022',
    title: "Can't Help Falling In Love",
    artist: 'Kina Grannis',
    duration: 202,
    url: '/audio/cant-help-falling-in-love-kina-grannis.mp3',
    category: 'english',
  },
  {
    id: 'classic-001',
    title: "Can't Help Falling In Love (Classic)",
    artist: 'Elvis Presley',
    duration: 180,
    url: '/audio/cant-help-falling-in-love.mp3',
    category: 'english',
  },
  {
    id: 'romantic-024',
    title: 'Ordinary (Wedding Version)',
    artist: 'Alex Warren',
    duration: 187,
    url: '/audio/ordinary-alex-warren.mp3',
    category: 'english',
  },
  {
    id: 'romantic-036',
    title: 'I Think They Call This Love (Cover)',
    artist: 'Matthew Ifield',
    duration: 196,
    url: '/audio/i-think-they-call-this-love-cover.mp3',
    category: 'english',
  },
];

export interface VietnamBankOption {
  code: string;
  shortName: string;
  name: string;
  bin: string;
  logo: string;
}

export const VIETNAM_BANKS: VietnamBankOption[] = [
  {
    code: 'VCB',
    shortName: 'Vietcombank',
    name: 'Ngân hàng TMCP Ngoại thương Việt Nam',
    bin: '970436',
    logo: 'https://api.vietqr.io/img/VCB.png',
  },
  {
    code: 'TCB',
    shortName: 'Techcombank',
    name: 'Ngân hàng TMCP Kỹ thương Việt Nam',
    bin: '970407',
    logo: 'https://api.vietqr.io/img/TCB.png',
  },
  {
    code: 'MB',
    shortName: 'MBBank',
    name: 'Ngân hàng TMCP Quân đội',
    bin: '970422',
    logo: 'https://api.vietqr.io/img/MB.png',
  },
  {
    code: 'ICB',
    shortName: 'VietinBank',
    name: 'Ngân hàng TMCP Công thương Việt Nam',
    bin: '970415',
    logo: 'https://api.vietqr.io/img/ICB.png',
  },
  {
    code: 'BIDV',
    shortName: 'BIDV',
    name: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam',
    bin: '970418',
    logo: 'https://api.vietqr.io/img/BIDV.png',
  },
  {
    code: 'ACB',
    shortName: 'ACB',
    name: 'Ngân hàng TMCP Á Châu',
    bin: '970416',
    logo: 'https://api.vietqr.io/img/ACB.png',
  },
  {
    code: 'TPB',
    shortName: 'TPBank',
    name: 'Ngân hàng TMCP Tiên Phong',
    bin: '970423',
    logo: 'https://api.vietqr.io/img/TPB.png',
  },
  {
    code: 'VPB',
    shortName: 'VPBank',
    name: 'Ngân hàng TMCP Việt Nam Thịnh Vượng',
    bin: '970432',
    logo: 'https://api.vietqr.io/img/VPB.png',
  },
  {
    code: 'STB',
    shortName: 'Sacombank',
    name: 'Ngân hàng TMCP Sài Gòn Thương Tín',
    bin: '970403',
    logo: 'https://api.vietqr.io/img/STB.png',
  },
  {
    code: 'VBA',
    shortName: 'Agribank',
    name: 'Ngân hàng Nông nghiệp và Phát triển Nông thôn',
    bin: '970405',
    logo: 'https://api.vietqr.io/img/VBA.png',
  },
  {
    code: 'VIB',
    shortName: 'VIB',
    name: 'Ngân hàng TMCP Quốc tế Việt Nam',
    bin: '970441',
    logo: 'https://api.vietqr.io/img/VIB.png',
  },
  {
    code: 'HDB',
    shortName: 'HDBank',
    name: 'Ngân hàng TMCP Phát triển TP. Hồ Chí Minh',
    bin: '970437',
    logo: 'https://api.vietqr.io/img/HDB.png',
  },
];

export const DRESSCODE_PRESETS: Array<{ hex: string; name: string }> = [
  { hex: '#000000', name: 'Đen' },
  { hex: '#FFFFFF', name: 'Trắng' },
  { hex: '#D8C3A5', name: 'Be' },
  { hex: '#A8B89F', name: 'Xanh sage' },
  { hex: '#A9B8C8', name: 'Xanh xám' },
  { hex: '#E8B7B7', name: 'Hồng phấn' },
  { hex: '#8B1E24', name: 'Đỏ rượu' },
];

export const DEFAULT_TIMELINE_SUGGESTIONS: Array<{ time: string; label: string }> = [
  { time: '17:30', label: 'Đón khách & Chụp hình lưu niệm' },
  { time: '18:30', label: 'Khai tiệc & Nghi thức lễ cưới' },
  { time: '18:45', label: 'Rót rượu sampanh, cắt bánh cưới' },
  { time: '19:00', label: 'Phục vụ món chính & Giao lưu âm nhạc' },
  { time: '21:00', label: 'Kết thúc buổi tiệc & Cảm ơn khách mời' },
];

export const DEFAULT_GALLERY_PHOTOS: string[] = [
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/5731de59-c0f3-4fa7-9860-e5e47b829ce3/0660702c-af3c-42e6-8978-b23bf1e51c39.jpg',
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/0189eb35-5cf1-4525-a8d0-867f70e0bf67/b51f0c79-7294-4c57-a8f2-227681a33969.jpg',
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/a2f11727-8717-46db-ada4-ff29271ce53b/0b6a64d0-658b-4bb9-916b-9fa6a26c68bc.jpeg',
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/7e275458-268a-4dad-b147-1af6ad9abb46/3704682f-7302-4bc3-a129-e54716e3dc29.webp',
  '/legacy/cinelove/_external/assets.cinelove.me/templates/assets/efd815e3-41ff-4eb3-b31b-c25b202bc08c/be6435a9-ec6c-4a04-837f-b37fefbfe30e.jpg',
];

export function extractShortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length <= 2) return parts.join(' ');
  return parts.slice(-2).join(' ');
}

export function formatDurationSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function buildVietQrUrl(bankBin: string, accountNumber: string, accountName: string): string {
  if (!bankBin || !accountNumber) return '';
  return `https://img.vietqr.io/image/${bankBin}-${encodeURIComponent(accountNumber.trim())}-compact2.png?accountName=${encodeURIComponent(accountName.trim().toUpperCase())}`;
}

export const INITIAL_EDITOR_DATA: InvitationEditorData = {
  customEventHeadingEnabled: false,
  eventHeading: 'TRÂN TRỌNG BÁO TIN\nLỄ THÀNH HÔN CỦA CON CHÚNG TÔI',
  groomFullName: 'Nguyễn Thế Bảo',
  brideFullName: 'Trần Ngọc Ánh',
  groomShortName: '',
  brideShortName: '',
  groomBirthOrder: 'Trưởng Nam',
  brideBirthOrder: 'Út Nữ',
  brideFirst: false,

  showPhotos: true,
  heroPhoto: DEFAULT_GALLERY_PHOTOS[0],
  groomPhoto: DEFAULT_GALLERY_PHOTOS[1],
  bridePhoto: DEFAULT_GALLERY_PHOTOS[2],

  showGallery: true,
  galleryLayout: 'grid',
  galleryImages: [...DEFAULT_GALLERY_PHOTOS],

  showFamilyInfo: true,
  groomParentTitle: 'Ông Bà',
  groomFather: 'Nguyễn Văn Hùng',
  groomMother: 'Trần Thị Lan',
  groomAddress: 'Số 85 Nguyễn Thái Sơn, Phường 4, Gò Vấp, TP. Hồ Chí Minh',
  brideParentTitle: 'Ông Bà',
  brideFather: 'Trần Văn Minh',
  brideMother: 'Phạm Thị Hoa',
  brideAddress: 'Ngõ 95 Láng Hạ, Phường Láng Hạ, Quận Đống Đa, Hà Nội',

  hideAnnouncement: false,
  customAnnouncementText:
    'Hôn nhân là chuyện cả đời, yêu người vừa ý, cưới người mình thương. Trân trọng kính mời Quý khách đến dự buổi tiệc rượu chung vui cùng gia đình chúng tôi.',

  ceremonyInfoTitle: 'THÔNG TIN LỄ CƯỚI',
  ceremonies: [
    {
      id: 'cer-1',
      header: 'LỄ THÀNH HÔN ĐƯỢC CỬ HÀNH TẠI\nTƯ GIA NHÀ TRAI',
      date: '2026-11-15',
      time: '09:00',
    },
  ],

  showParty: true,
  partyType: 'wedding',
  receptionInfoTitle: 'TIỆC CƯỚI SẼ ĐƯỢC TỔ CHỨC VÀO LÚC',
  date: '2026-11-15',
  time: '18:00',
  timeFormat: '24h',
  showReceptionTimes: true,
  guestReceptionTime: '17:30',
  banquetTime: '18:30',
  showCountdown: true,
  partyVenueTitle: 'Trung Tâm Hội Nghị & Tiệc Cưới The Reverie Saigon',
  address: '22-36 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
  showMap: true,
  mapAddress: '22-36 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',

  showTimeline: true,
  timelineTitle: 'LỊCH TRÌNH ĐÁM CƯỚI',
  timelineEvents: DEFAULT_TIMELINE_SUGGESTIONS.map((item, idx) => ({
    id: `tl-${idx + 1}`,
    time: item.time,
    label: item.label,
  })),

  showDresscode: false,
  dresscodeTitle: 'DRESS CODE',
  dresscodeSubtitle: 'VD: Trang phục dự tiệc lịch sự theo tông màu gợi ý',
  dresscodeColors: ['#000000', '#FFFFFF', '#D8C3A5', '#E8B7B7'],

  showRsvp: true,
  rsvpDisplayMode: 'button',
  rsvpMaxGuestCount: null,
  rsvpQuestions: [
    {
      id: 'q-1',
      label: 'Bạn có đăng ký đi xe đưa đón cùng gia đình không?',
      type: 'yesno',
    },
  ],

  showGuestbook: true,

  showBank: true,
  giftBoxTitle: 'Hộp mừng cưới',
  giftDisplayMode: 'gift_box',
  bankAccounts: [
    {
      id: 'bank-groom',
      label: 'Mừng cưới Chú rể',
      bankCode: 'VCB',
      bankName: 'Vietcombank',
      bankBin: '970436',
      bankLogo: 'https://api.vietqr.io/img/VCB.png',
      accountNumber: '0071001234567',
      accountName: 'NGUYEN THE BAO',
    },
    {
      id: 'bank-bride',
      label: 'Mừng cưới Cô dâu',
      bankCode: 'TCB',
      bankName: 'Techcombank',
      bankBin: '970407',
      bankLogo: 'https://api.vietqr.io/img/TCB.png',
      accountNumber: '1903688899901',
      accountName: 'TRAN NGOC ANH',
    },
  ],

  showThankYou: true,
  thankYouNote: 'Gia đình xin chân thành cảm ơn quý khách đã đến chung vui cùng hai con chúng tôi!',

  musicTrackId: 'romantic-011',

  envelopeGreeting: 'Kính Mời',
  ogImageMode: 'envelope',
  ogImage: '',

  activeLocales: ['vi'],
  slug: 'the-bao-ngoc-anh',
  isPublished: false,
};

/** Khởi tạo hoặc nạp bản chỉnh sửa độc lập theo từng mẫu thiệp */
export function getTemplateEditorData(template: WeddingTemplate): InvitationEditorData {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(`thiepcuoi_draft_${template.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            ...INITIAL_EDITOR_DATA,
            ...parsed,
            groomShortName: parsed.groomShortName || extractShortName(parsed.groomFullName || ''),
            brideShortName: parsed.brideShortName || extractShortName(parsed.brideFullName || ''),
          };
        }
      }
    } catch {
      // Fallback nếu JSON lỗi
    }
  }

  const sampleGroom = template.sampleCouple?.groomName || 'Quang Huy';
  const sampleBride = template.sampleCouple?.brideName || 'Thảo Vy';
  const sampleVenue = template.sampleCouple?.venueName || 'The Reverie Saigon Ballroom';
  const sampleAddress = template.sampleCouple?.venueAddress || '22-36 Nguyễn Huệ, Bến Nghé, Quận 1, TP. Hồ Chí Minh';
  const sampleQuote = template.sampleCouple?.quote || template.description || 'Trăm năm tình viên mãn, bạc đầu nghĩa phu thê.';
  const sampleHero = template.showcaseUrl || template.thumbnailUrl || DEFAULT_GALLERY_PHOTOS[0];

  return {
    ...INITIAL_EDITOR_DATA,
    groomFullName: sampleGroom,
    brideFullName: sampleBride,
    groomShortName: extractShortName(sampleGroom),
    brideShortName: extractShortName(sampleBride),
    heroPhoto: sampleHero,
    partyVenueTitle: sampleVenue,
    address: sampleAddress,
    mapAddress: sampleAddress,
    customAnnouncementText: sampleQuote,
    envelopeGreeting:
      template.styleCategory === 'TRADITIONAL'
        ? 'KÍNH MỜI'
        : template.styleCategory === 'MODERN'
        ? 'INVITATION'
        : template.source === 'CINELOVE'
        ? 'VÉ MỜI CÔNG CHIẾU'
        : 'THƯ MỜI',
    galleryImages: [sampleHero, ...DEFAULT_GALLERY_PHOTOS.slice(1)],
    musicTrackId:
      template.source === 'CINELOVE'
        ? 'romantic-002' // Beautiful In White
        : template.styleCategory === 'FLORAL' || template.styleCategory === 'ROMANTIC'
        ? 'romantic-015' // Một Đời
        : template.styleCategory === 'MINIMALIST'
        ? 'romantic-004' // Thinking Out Loud
        : template.styleCategory === 'MODERN' || template.styleCategory === 'ARTISTIC'
        ? 'romantic-002' // Beautiful In White
        : 'romantic-011', // Em Đồng Ý (I Do)
    slug: template.slug || `thiep-${template.id}`,
  };
}

