import type { EditorNodeMotion } from './nodeMotionRuntime';

export type LoveaNodeType =
  | 'text'
  | 'photo'
  | 'calendar'
  | 'map'
  | 'qrgift'
  | 'envelope'
  | 'rsvp'
  | 'countdown'
  | 'video'
  | 'other';

export type LoveaFieldBinding =
  | 'brideShortName' | 'groomShortName' | 'brideFatherName' | 'brideMotherName' | 'groomFatherName' | 'groomMotherName' | 'invitationText' | 'loveStory'
  | 'groomName'
  | 'brideName'
  | 'weddingDate'
  | 'dayOfWeek'
  | 'lunarDate'
  | 'ceremonyTime'
  | 'receptionTime'
  | 'venueName'
  | 'venueAddress'
  | 'calendar'
  | 'countdown'
  | 'map';

export interface LoveaPhotoCrop {
  fit?: 'cover' | 'contain';
  imageAspect?: number;
  frameAspect?: number;
  /** Tọa độ lấy nét ngang chuẩn hóa (0..1, mặc định 0.5 = 50%) */
  x: number;
  /** Tọa độ lấy nét dọc chuẩn hóa (0..1, mặc định 0.5 = 50%) */
  y: number;
  /** Hệ số phóng to khung ảnh (1 = 100% cover mặc định, 1..2.5) */
  zoom: number;
}

export interface LoveaEventItem {
  id: 'ceremony' | 'reception' | string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  endTime?: string; // HH:mm; earlier than start means the following local day
  eventType?: string;
  description?: string;
  displayOrder?: number;
  isVisible?: boolean;
  venue: string;
  address?: string;
  mapUrl?: string;
  syncWithMainDate?: boolean;
  timezone?: string;
}

export interface LoveaSharedData {
  brideShortName?: string; groomShortName?: string;
  brideFatherName?: string; brideMotherName?: string; groomFatherName?: string; groomMotherName?: string;
  invitationText?: string; loveStory?: string;
  /** Fields explicitly edited by the user; source extraction never marks them. */
  personalizedFields?: LoveaFieldBinding[];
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
  activeEventId: string;
  timezone?: string;
  events: LoveaEventItem[];
}

export type LoveaAnimationPreset =
  | 'template-default'
  | 'default'
  | 'fade'
  | 'fade_soft'
  | 'slide'
  | 'zoom'
  | 'cinematic_zoom'
  | 'romantic_float'
  | 'none';

export interface LoveaNodeMeta {
  /** Verified source role; unknown/decorative images stay out of quick replacement. */
  photoRole?: import('./weddingPhotoRoles').WeddingPhotoRole;
  nodeId: string;
  type: LoveaNodeType;
  label: string;
  top: number;
  left: number;
  width: number;
  height: number;
  /** Trường dữ liệu gốc mà phần tử này tự động liên kết (Binding Engine) */
  fieldBinding?: LoveaFieldBinding;
  suggestedFieldBinding?: LoveaFieldBinding;
  bindingOrigin?: 'reviewed' | 'structure' | 'candidate';
  datePart?: 'day' | 'month' | 'year';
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
  defaultCountdownDate?: string;
  defaultCountdownTime?: string;
  defaultVideoUrl?: string;
}

export interface LoveaNodeOverride {
  motion?: EditorNodeMotion;
  bindingError?: 'invalid-date' | 'invalid-time';
  countdownTargetIso?: string;
  videoUrl?: string;
  nodeId: string;
  type: LoveaNodeType;
  /** undefined follows the manifest, null explicitly detaches this node. */
  binding?: LoveaFieldBinding | null;
  eventId?: string;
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
  crop?: LoveaPhotoCrop;
  hidden?: boolean;
  // Ghi đè cho Lịch cưới (Calendar Component)
  calendarMonth?: number;
  calendarYear?: number;
  calendarDays?: number[];
  // Ghi đè đường dẫn Google Maps & Địa chỉ bản đồ (cho cả node 'map' và node 'text' địa chỉ)
  mapUrl?: string;
  mapQuery?: string;
}

export interface LoveaBankAccount {
  id: string;
  role: 'groom' | 'bride';
  bankName: string;
  bankBin?: string;
  accountNumber: string;
  accountHolder: string;
  qrImageUrl?: string;
  transferNote?: string;
}

export type LoveaPageStatus = 'draft' | 'published' | 'expired';

export interface LoveaPageSettings {
  pageName: string;
  customSlug: string;
  status: LoveaPageStatus;
  audioKey: string;
  audioTitle: string;
  audioUrl: string;
  autoScroll: boolean;
  scrollSpeed?: number;
  showBottomToolbar: boolean;
  openingEffect: 'envelope' | 'direct';
  snowflakeEffect: 'none' | 'hearts' | 'petals' | 'sparkles';
  /** Preset hiệu ứng chuyển động khi cuộn (Mặc định giữ nguyên theo mẫu) */
  animationPreset?: LoveaAnimationPreset;
  /** Chế độ giảm tải hiệu ứng rơi & chuyển động nặng cho thiết bị yếu */
  reduceMotionOnLowEnd?: boolean;
  /** Hiển thị nút Thêm vào lịch (Google Calendar / Apple Calendar .ics) trên thiệp */
  showAddToCalendarButton?: boolean;
  countdownEnabled?: boolean;
  rsvpEnabled?: boolean;
  rsvpDeadline?: string;
  wishesEnabled?: boolean;
  wishesTitle?: string;
  wishModeration?: boolean;
  qrBankAccounts: LoveaBankAccount[];
  giftEnabled?: boolean;
  giftConfirmed?: boolean;
  giftConfigVersion?: number;
  guestGreetingPlaceholder: string;
  venueAddress?: string;
  mapUrl?: string;
  /** Kho dữ liệu gốc đồng bộ toàn thiệp (Single Source of Truth) */
  sharedData?: LoveaSharedData;
}

export interface LoveaPageRecord {
  /** Local writer identity only; never part of the published document. */
  localWriterId?: string;
  sourceDefaultsPending?: boolean;
  schemaVersion?: 1 | 2;
  manifestVersion?: string;
  pageId: string;
  backendId?: string;
  ownerId?: string;
  serverRevision?: number;
  serverPublishedRevision?: number | null;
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
  designState: Record<string, LoveaNodeOverride>;
  publishedDesignState: Record<string, LoveaNodeOverride> | null;
  settings: LoveaPageSettings;
  publishedSettings: LoveaPageSettings | null;
  createdAt: string;
  updatedAt: string;
  lastSavedAt: string | null;
  lastBackupAt: string | null;
  /** Acknowledged server state may still fail to persist on this device. */
  localPersistenceError?: string;
}

export interface LoveaLocalBackupEntry {
  schemaVersion?: 1 | 2;
  manifestVersion?: string;
  backupId: string;
  pageId: string;
  sourceTemplateId: string;
  revision: number;
  templateCode?: string;
  templateName?: string;
  demoUrl?: string;
  thumbnailUrl?: string;
  serverRevision?: number;
  designState: Record<string, LoveaNodeOverride>;
  settings: LoveaPageSettings;
  savedAt: number;
  expiresAt: number;
  reason: 'autosave' | 'manual' | 'before_template_switch' | 'recovery';
}

export type LoveaSaveBadgeState =
  | 'SYNCED_SERVER' // Đã lưu trên máy chủ
  | 'SAVED_LOCAL_ONLY' // Đã lưu trên thiết bị · Chưa đồng bộ
  | 'UNSAVED_CHANGES' // Đang chỉnh sửa (Chưa lưu)
  | 'SAVING' // Đang lưu...
  | 'SAVE_ERROR'; // Lỗi lưu

export type LoveaSaveFailureReason =
  | 'offline'
  | 'unauthorized'
  | 'server'
  | 'invalid-response'
  | 'template-unavailable'
  | 'storage'
  | 'conflict';

export interface LoveaSyncResult {
  syncedRevision: number;
  backendId?: string;
  serverRevision?: number;
  canonicalSlug?: string;
  savedToBackend: boolean;
  savedLocally: boolean;
  /** Attempt timestamp; use as a successful-save timestamp only after an acknowledgement. */
  savedAt: string;
  failureReason?: LoveaSaveFailureReason;
  errorMessage?: string;
}
