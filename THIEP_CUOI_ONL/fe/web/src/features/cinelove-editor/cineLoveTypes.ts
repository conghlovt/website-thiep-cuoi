export type CineLoveNodeType =
  | 'text'
  | 'photo'
  | 'calendar'
  | 'map'
  | 'qrgift'
  | 'envelope'
  | 'rsvp'
  | 'countdown'
  | 'other';

export type CineLoveFieldBinding =
  | 'groomName'
  | 'brideName'
  | 'weddingDate'
  | 'dayOfWeek'
  | 'ceremonyTime'
  | 'receptionTime'
  | 'venueName'
  | 'venueAddress'
  | 'calendar'
  | 'countdown'
  | 'map';

export interface CineLovePhotoCrop {
  /** Tọa độ lấy nét ngang chuẩn hóa (0..1, mặc định 0.5 = 50%) */
  x: number;
  /** Tọa độ lấy nét dọc chuẩn hóa (0..1, mặc định 0.5 = 50%) */
  y: number;
  /** Hệ số phóng to khung ảnh (1 = 100% cover mặc định, 1..2.5) */
  zoom: number;
}

export interface CineLoveEventItem {
  id: 'ceremony' | 'reception' | string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  venue: string;
  address?: string;
  mapUrl?: string;
}

export interface CineLoveSharedData {
  groomName: string;
  brideName: string;
  weddingDate: string; // YYYY-MM-DD (Nguồn dữ liệu duy nhất cho ngày cưới, thứ, lịch tháng, đếm ngược, nhắc lịch)
  ceremonyTime: string; // Giờ đón khách / Lễ Thành Hôn (VD: "10:30")
  receptionTime: string; // Giờ khai tiệc (VD: "11:30")
  venueName: string;
  venueAddress: string;
  mapUrl: string;
  syncDateEverywhere: boolean;
  syncCountdown: boolean;
  syncAddToCalendar: boolean;
  activeEventId: 'ceremony' | 'reception';
  events: CineLoveEventItem[];
}

export type CineLoveAnimationPreset =
  | 'template-default'
  | 'default'
  | 'fade'
  | 'fade_soft'
  | 'slide'
  | 'zoom'
  | 'cinematic_zoom'
  | 'romantic_float'
  | 'none';

export interface CineLoveNodeMeta {
  nodeId: string;
  type: CineLoveNodeType;
  label: string;
  top: number;
  left: number;
  width: number;
  height: number;
  /** Trường dữ liệu gốc mà phần tử này tự động liên kết (Binding Engine) */
  fieldBinding?: CineLoveFieldBinding;
  /** Thứ tự slot ảnh (1 = Ảnh bìa, 2 = Ảnh 02, ...) cho thanh Image Slot Strip */
  photoSlotIndex?: number;
  /** Tên khu vực hiển thị trong thiệp (Bìa mở đầu / Thân thiệp / Album giữa / Cuối thiệp) */
  sectionLabel?: string;
  defaultText?: string;
  defaultColor?: string;
  defaultFontSize?: string;
  defaultFontFamily?: string;
  defaultFontWeight?: string;
  defaultTextAlign?: string;
  defaultLetterSpacing?: string;
  defaultLineHeight?: string;
  defaultImageUrl?: string;
  defaultBgPosition?: string;
  defaultBgSize?: string;
  // Thuộc tính mặc định của Lịch cưới (Calendar Component)
  defaultCalendarMonth?: number;
  defaultCalendarYear?: number;
  defaultCalendarDays?: number[];
  defaultHeartImgSrc?: string;
  // Thuộc tính mặc định của Bản đồ / Địa chỉ (Map Component)
  defaultMapUrl?: string;
  defaultMapQuery?: string;
}

export interface CineLoveNodeOverride {
  nodeId: string;
  type: CineLoveNodeType;
  text?: string;
  color?: string;
  fontSize?: string;
  fontFamily?: string;
  fontWeight?: string;
  textAlign?: string;
  letterSpacing?: string;
  lineHeight?: string;
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  opacity?: number;
  imageUrl?: string;
  bgPosition?: string;
  bgSize?: string;
  /** Vùng cắt & điểm lấy nét chuẩn hóa (0..1) giúp giữ nguyên khung ảnh và responsive */
  crop?: CineLovePhotoCrop;
  hidden?: boolean;
  // Ghi đè cho Lịch cưới (Calendar Component)
  calendarMonth?: number;
  calendarYear?: number;
  calendarDays?: number[];
  // Ghi đè đường dẫn Google Maps & Địa chỉ bản đồ (cho cả node 'map' và node 'text' địa chỉ)
  mapUrl?: string;
  mapQuery?: string;
}

export interface CineLoveBankAccount {
  id: string;
  role: 'groom' | 'bride';
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  qrImageUrl?: string;
}

export type CineLovePageStatus = 'draft' | 'published' | 'expired';

export interface CineLovePageSettings {
  pageName: string;
  customSlug: string;
  status: CineLovePageStatus;
  audioKey: string;
  audioTitle: string;
  audioUrl: string;
  autoScroll: boolean;
  showBottomToolbar: boolean;
  openingEffect: 'envelope' | 'direct';
  snowflakeEffect: 'none' | 'hearts' | 'petals' | 'sparkles';
  /** Preset hiệu ứng chuyển động khi cuộn (Mặc định giữ nguyên theo mẫu) */
  animationPreset?: CineLoveAnimationPreset;
  /** Chế độ giảm tải hiệu ứng rơi & chuyển động nặng cho thiết bị yếu */
  reduceMotionOnLowEnd?: boolean;
  /** Hiển thị nút Thêm vào lịch (Google Calendar / Apple Calendar .ics) trên thiệp */
  showAddToCalendarButton?: boolean;
  qrBankAccounts: CineLoveBankAccount[];
  guestGreetingPlaceholder: string;
  venueAddress?: string;
  mapUrl?: string;
  /** Kho dữ liệu gốc đồng bộ toàn thiệp (Single Source of Truth) */
  sharedData?: CineLoveSharedData;
}

export interface CineLovePageRecord {
  pageId: string;
  backendId?: string;
  sourceTemplateId: string;
  templateCode: string;
  templateName: string;
  demoUrl: string;
  thumbnailUrl: string;
  localRevision: number;
  syncedRevision: number;
  publishedRevision: number | null;
  publishedSourceTemplateId?: string;
  publishedTemplateCode?: string;
  designState: Record<string, CineLoveNodeOverride>;
  publishedDesignState: Record<string, CineLoveNodeOverride> | null;
  settings: CineLovePageSettings;
  publishedSettings: CineLovePageSettings | null;
  createdAt: string;
  updatedAt: string;
  lastSavedAt: string | null;
  lastBackupAt: string | null;
  /** Acknowledged server state may still fail to persist on this device. */
  localPersistenceError?: string;
}

export interface CineLoveLocalBackupEntry {
  backupId: string;
  pageId: string;
  sourceTemplateId: string;
  revision: number;
  designState: Record<string, CineLoveNodeOverride>;
  settings: CineLovePageSettings;
  savedAt: number;
  expiresAt: number;
  reason: 'autosave' | 'manual' | 'before_template_switch' | 'recovery';
}

export type CineLoveSaveBadgeState =
  | 'SYNCED_SERVER' // Đã lưu trên máy chủ
  | 'SAVED_LOCAL_ONLY' // Đã lưu trên thiết bị · Chưa đồng bộ
  | 'UNSAVED_CHANGES' // Đang chỉnh sửa (Chưa lưu)
  | 'SAVING' // Đang lưu...
  | 'SAVE_ERROR'; // Lỗi lưu

export type CineLoveSaveFailureReason =
  | 'offline'
  | 'unauthorized'
  | 'server'
  | 'invalid-response'
  | 'template-unavailable'
  | 'storage';

export interface CineLoveSyncResult {
  syncedRevision: number;
  backendId?: string;
  savedToBackend: boolean;
  savedLocally: boolean;
  /** Attempt timestamp; use as a successful-save timestamp only after an acknowledgement. */
  savedAt: string;
  failureReason?: CineLoveSaveFailureReason;
  errorMessage?: string;
}
