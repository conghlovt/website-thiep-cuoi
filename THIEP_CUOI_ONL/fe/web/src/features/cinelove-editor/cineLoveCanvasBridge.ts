import { resolveEditorImageUrl, resolveEditorDesignImages } from './editorMedia';
import { eventBoundSharedData } from './editorBindings';
import { syncEditorCountdown } from './editorCountdown';
import { applyEditorNodeMotion } from './nodeMotionRuntime';
import { googleWeddingCalendarUrl, isWeddingDate, weddingIcs, synchronizeEventDates, weddingLunarLabel, selectedWeddingEvent, weddingEventInstant } from './editorEvents';
import {getWeddingCoverV5} from '../invitation/weddingCoverV5';
import { sourceNameRole } from './editorFieldCatalog';
import { setSourceOpening, waitForSourceOpeningComplete } from '../invitation/sourceOpening';
import { applySourceTemplate, getSourceTemplate } from '../invitation/sourceTemplateRuntime';
import { syncBespokeEntryCoverNames } from '../invitation/bespokeEntryCovers';
import {
  cleanTemplateWatermarks,
  setupCineLoveCinematicReveals,
  triggerNodeReveal,
  checkTemplateScrollReveals,
  scanAndPrepareRevealNodes,
  resolveAllTemplateCollisions,
  getTemplateImageOverrides,
} from '../invitation/templateDomSync';
import { ensureTemplateFonts, getTemplateFontState } from '../invitation/fonts/templateFontLoader';
import { resolveCleanTemplateImageUrl } from '../invitation/templateCleanImages';

export {
  setupCineLoveCinematicReveals,
  triggerNodeReveal,
  checkTemplateScrollReveals,
  scanAndPrepareRevealNodes,
};
import type {
  CineLoveAnimationPreset,
  CineLoveBankAccount,
  CineLoveFieldBinding,
  CineLoveNodeMeta,
  CineLoveNodeOverride,
  CineLoveNodeType,
  CineLovePageSettings,
  CineLovePhotoCrop,
  CineLoveSharedData,
} from './cineLoveTypes';

const EDITOR_STYLE_ID = 'cinelove-studio-editor-styles';
const GIFT_MODAL_ID = 'cinelove-gift-qr-modal-overlay';
const FLOATING_WIDGETS_ID = 'cinelove-floating-guest-widgets';
const DEFAULT_HEART_IMG =
  '../../../_external/assets.cinelove.me/assets/plugins/calen_heart_1.png';

const VI_WEEKDAYS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

const EN_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const EN_MONTHS_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

const EN_MONTHS_FULL = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
];

export interface DerivedWeddingDateFields {
  valid: boolean;
  year: number;
  month: number;
  day: number;
  dayPadded: string;
  monthPadded: string;
  dayOfWeekVi: string;
  dayOfWeekUpperVi: string;
  dayOfWeekEn: string;
  monthNameVi: string;
  monthShortEn: string;
  monthFullEn: string;
  dotFormat: string;
  slashFormat: string;
  dashFormat: string;
  enCoverFormat: string;
  viFullDate: string;
  countdownTargetIso: string;
}

/**
 * Tính toán toàn bộ các trường dẫn xuất từ một nguồn `weddingDate` duy nhất (YYYY-MM-DD).
 * Tuyệt đối ngăn lỗi đổi ngày nhưng quên đổi Thứ hoặc Tháng trên cùng một thiệp!
 */
export function deriveWeddingDateFields(
  weddingDateIso?: string,
  ceremonyTime = ''
): DerivedWeddingDateFields {
  const cleanIso = weddingDateIso?.trim() || '';
  if (!isWeddingDate(cleanIso)) return {
    valid: false, year: 0, month: 0, day: 0, dayPadded: '', monthPadded: '',
    dayOfWeekVi: 'Chưa chọn ngày', dayOfWeekUpperVi: '', dayOfWeekEn: '', monthNameVi: '',
    monthShortEn: '', monthFullEn: '', dotFormat: '', slashFormat: '', dashFormat: '',
    enCoverFormat: '', viFullDate: '', countdownTargetIso: '',
  };
  const [yStr, mStr, dStr] = cleanIso.split('-');
  const year = Number(yStr), month = Number(mStr), day = Number(dStr);
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  const dayPadded = String(day).padStart(2, '0');
  const monthPadded = String(month).padStart(2, '0');
  const dayOfWeekVi = VI_WEEKDAYS[dow] || 'Thứ Bảy';
  const dayOfWeekUpperVi = dayOfWeekVi.toUpperCase();
  const dayOfWeekEn = EN_WEEKDAYS[dow] || 'Saturday';
  const monthShortEn = EN_MONTHS_SHORT[month - 1] || 'MAY';
  const monthFullEn = EN_MONTHS_FULL[month - 1] || 'MAY';

  const cleanTime = /^([01]?\d|2[0-3]):[0-5]\d$/.test((ceremonyTime || '').trim())
    ? ceremonyTime.trim().padStart(5, '0')
    : '';

  return {
    valid: true,
    year,
    month,
    day,
    dayPadded,
    monthPadded,
    dayOfWeekVi,
    dayOfWeekUpperVi,
    dayOfWeekEn,
    monthNameVi: `Tháng ${monthPadded}`,
    monthShortEn,
    monthFullEn,
    dotFormat: `${dayPadded}.${monthPadded}.${year}`,
    slashFormat: `${dayPadded}/${monthPadded}/${year}`,
    dashFormat: `${dayPadded}-${monthPadded}-${year}`,
    enCoverFormat: `${dayPadded} ${monthShortEn} ${year}`,
    viFullDate: `Ngày ${dayPadded} tháng ${monthPadded} năm ${year}`,
    countdownTargetIso: cleanTime ? `${year}-${monthPadded}-${dayPadded}T${cleanTime}:00+07:00` : '',
  };
}

/**
 * Chuyển vùng cắt chuẩn hóa `{ x, y, zoom }` (0..1) sang `backgroundPosition` và `backgroundSize`
 */
export function cropToBackgroundStyle(crop?: CineLovePhotoCrop): {
  bgPosition: string;
  bgSize: string;
} {
  if (!crop) {
    return { bgPosition: '50% 50%', bgSize: 'cover' };
  }
  const xPct = Math.round(Math.min(1, Math.max(0, crop.x ?? 0.5)) * 100);
  const yPct = Math.round(Math.min(1, Math.max(0, crop.y ?? 0.5)) * 100);
  const zoom = Math.min(2.5, Math.max(1, crop.zoom ?? 1));
  const bgSize = zoom <= 1.02 ? 'cover' : `${Math.round(zoom * 100)}%`;
  return {
    bgPosition: `${xPct}% ${yPct}%`,
    bgSize,
  };
}

/**
 * Tạo đường dẫn thêm sự kiện cưới vào Google Calendar
 */
export function buildGoogleCalendarUrl(sharedData?: CineLoveSharedData): string {
  return googleWeddingCalendarUrl(sharedData);
}

export function downloadWeddingIcsFile(sharedData?: CineLoveSharedData): boolean {
  const content = weddingIcs(sharedData);
  if (!content) return false;
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'lich-cuoi-lovea.ics';
  document.body.appendChild(anchor);
  anchor.click(); anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

const VIETQR_BANK_MAP: Record<string, string> = {
  vietcombank: 'VCB',
  vcb: 'VCB',
  techcombank: 'TCB',
  tcb: 'TCB',
  mbbank: 'MB',
  mb: 'MB',
  'mb bank': 'MB',
  acb: 'ACB',
  bidv: 'BIDV',
  vietinbank: 'ICB',
  ctg: 'ICB',
  tpbank: 'TPB',
  vpbank: 'VPB',
  agribank: 'VBA',
  sacombank: 'STB',
  vib: 'VIB',
  hdbank: 'HDB',
  shb: 'SHB',
  seabank: 'SEAB',
  msb: 'MSB',
  ocb: 'OCB',
  eximbank: 'EIB',
  lpbank: 'LPB',
};

export function getBankQrImageUrl(acc: CineLoveBankAccount): string {
  if (acc.qrImageUrl && acc.qrImageUrl.trim()) {
    return acc.qrImageUrl.trim();
  }
  const cleanBank = (acc.bankName || '').trim().toLowerCase();
  const bankCode =
    VIETQR_BANK_MAP[cleanBank] ||
    Object.entries(VIETQR_BANK_MAP).find(([k]) => cleanBank.includes(k))?.[1] ||
    acc.bankName.trim().replace(/\s+/g, '');
  const cleanAccNo = (acc.accountNumber || '').trim().replace(/\s+/g, '');
  const cleanHolder = (acc.accountHolder || '').trim();
  if (bankCode && /^\d{4,30}$/.test(cleanAccNo) && cleanHolder && !['0123456789', '9876543210'].includes(cleanAccNo)) {
    return `https://img.vietqr.io/image/${encodeURIComponent(bankCode)}-${encodeURIComponent(
      cleanAccNo
    )}-compact2.png?accountName=${encodeURIComponent(cleanHolder)}${acc.transferNote?.trim() ? `&addInfo=${encodeURIComponent(acc.transferNote.trim())}` : ''}`;
  }
  return '';
}

export function buildGoogleMapsUrls(
  mapUrl?: string,
  mapQuery?: string,
  fallbackText?: string
): { embedUrl: string; openUrl: string; queryLabel: string } {
  const rawUrl = (mapUrl || '').trim();
  const rawQuery = (mapQuery ?? fallbackText ?? '').trim();

  // Nếu người dùng dán một URL Google Maps có chứa tọa độ hoặc tên địa điểm, cố gắng rút trích query cho iframe embed
  let extractedQuery = rawQuery;
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      const qParam = parsed.searchParams.get('q') || parsed.searchParams.get('query');
      if (qParam) {
        extractedQuery = qParam;
      } else if (parsed.pathname.includes('/place/')) {
        const seg = parsed.pathname.split('/place/')[1]?.split('/')[0];
        if (seg) extractedQuery = decodeURIComponent(seg.replace(/\+/g, ' '));
      }
    } catch {}
  }

  const finalQuery = extractedQuery;
  const embedUrl = finalQuery ? `https://maps.google.com/maps?q=${encodeURIComponent(
    finalQuery
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed` : '';

  const openUrl =
    rawUrl && (rawUrl.startsWith('https://') || rawUrl.startsWith('http://'))
      ? rawUrl
      : finalQuery ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(finalQuery)}` : '';

  return { embedUrl, openUrl, queryLabel: finalQuery };
}

export function isLikelyAddressOrMapNode(text?: string, label?: string): boolean {
  const combined = `${text || ''} ${label || ''}`.toLowerCase().trim();
  if (!combined) return false;
  if (
    combined === 'maps' ||
    combined === 'map' ||
    combined === 'chỉ đường' ||
    combined === 'xem bản đồ' ||
    combined === 'bản đồ' ||
    combined.includes('chỉ đường') ||
    combined.includes('google map') ||
    combined.includes('xem bản đồ')
  ) {
    return true;
  }
  return (
    combined.includes('địa chỉ') ||
    combined.includes('address') ||
    combined.includes('street') ||
    combined.includes('phường') ||
    combined.includes('quận') ||
    combined.includes('hà nội') ||
    combined.includes('hồ chí minh') ||
    combined.includes('tp.') ||
    combined.includes('palace') ||
    combined.includes('center') ||
    combined.includes('hotel') ||
    combined.includes('sảnh') ||
    combined.includes('tầng')
  );
}

function extractUrlFromBgImage(bgImage: string | null | undefined): string {
  if (!bgImage || bgImage === 'none') return '';
  const match = bgImage.match(/url\(["']?(.*?)["']?\)/i);
  return match ? match[1] : '';
}

/**
 * Kiểm tra & làm sạch URL ảnh trước khi gán vào CSS backgroundImage (Chống lỗi cú pháp CSS & XSS)
 */
function sanitizeCssImageUrl(rawUrl: string, doc: Document): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const isSafeProtocol =
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/');
  if (!isSafeProtocol) return null;
  return resolveCleanTemplateImageUrl(trimmed, getTemplateImageOverrides(doc)).replace(/["\\()\n\r]/g, (ch) => `\\${ch}`);
}

function rgbToHex(color: string): string {
  if (!color) return '#1f2937';
  if (color.startsWith('#')) return color;
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) return '#1f2937';
  const r = parseInt(match[1], 10).toString(16).padStart(2, '0');
  const g = parseInt(match[2], 10).toString(16).padStart(2, '0');
  const b = parseInt(match[3], 10).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

/**
 * Tự động nạp các bộ phông chữ nghệ thuật của CineLove (`https://assets.cinelove.me/fonts/webfonts/<slug>/font.css`)
 * và Google Fonts để tránh hiện tượng trình duyệt dùng phông mặc định làm chữ bị nở rộng và chồng chéo lên nhau.
 */
function ensureCineLoveWebfontsLoaded(doc: Document): void {
  if (!doc.head) return;
  void ensureTemplateFonts(doc);
  const registeredFamilies = new Set(Array.from(doc.fonts).map((face) =>
    face.family.replace(/['"]/g, '').toLowerCase()
  ));
  const currentFamilies = Array.from(doc.querySelectorAll<HTMLElement>('[contenteditable]'))
    .map((element) => element.style.fontFamily.replace(/['"]/g, '').split(',')[0]?.trim().toLowerCase())
    .filter((family): family is string => Boolean(family));
  if (currentFamilies.every((family) => registeredFamilies.has(family) ||
    /^(arial|sans-serif|serif|monospace|cursive|inherit|initial|times new roman|helvetica)$/.test(family))) return;

  // 1. Nạp bộ Google Fonts cưới phổ biến hỗ trợ tiếng Việt
  const gfId = 'cinelove-google-fonts-pack';
  if (!doc.getElementById(gfId)) {
    const link = doc.createElement('link');
    link.id = gfId;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Dancing+Script:wght@500;700&family=Great+Vibes&family=Montserrat:wght@400;500;600;700&family=Noto+Serif+TC:wght@500;700&family=Pattaya&family=Playfair+Display:ital,wght@0,500;0,700;1,400&display=swap';
    doc.head.appendChild(link);
  }

  // 2. Quét tất cả font-family trên các node chữ của mẫu và nạp file font.css tương ứng từ CDN CineLove
  const systemFonts = new Set([
    'arial',
    'sans-serif',
    'serif',
    'monospace',
    'cursive',
    'inherit',
    'initial',
    'montserrat',
    'playfair display',
    'cormorant garamond',
    'great vibes',
    'pattaya',
    'be vietnam pro',
    'noto serif tc',
    'dancing script',
    'times new roman',
    'helvetica',
  ]);

  const textEls = Array.from(doc.querySelectorAll<HTMLElement>('[contenteditable]'));
  const loadedSlugs = new Set<string>();

  for (const el of textEls) {
    const rawFamily = (el.style.fontFamily || '').replace(/['"]/g, '').split(',')[0]?.trim();
    if (!rawFamily || systemFonts.has(rawFamily.toLowerCase())) continue;
    // Registered local faces take precedence over the legacy CDN fallback.
    if (Array.from(doc.fonts).some((face) => face.family.replace(/['"]/g, '').toLowerCase() === rawFamily.toLowerCase())) continue;

    const slugKebab = rawFamily
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slugCompact = rawFamily.toLowerCase().replace(/[^a-z0-9]+/g, '');

    for (const slug of [slugKebab, slugCompact]) {
      if (!slug || loadedSlugs.has(slug)) continue;
      loadedSlugs.add(slug);
      const linkId = `cl-webfont-${slug}`;
      if (!doc.getElementById(linkId)) {
        const link = doc.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        link.href = `https://assets.cinelove.me/fonts/webfonts/${slug}/font.css`;
        doc.head.appendChild(link);
      }
    }
  }
}

/**
 * Tìm phần tử gốc định vị (`outerEl` có `position: absolute; top; left`) và phần tử nội dung bên trong của 1 `nodeId`
 */
export function getNodeElements(doc: Document, nodeId: string): {
  outerEl: HTMLElement | null;
  componentEl: HTMLElement | null;
  textEditableEl: HTMLElement | null;
  photoBgEl: HTMLElement | null;
  calendarBoxEl: HTMLElement | null;
  mapContainerEl: HTMLElement | null;
  qrBoxEl: HTMLElement | null;
} {
  const matches = Array.from(
    doc.querySelectorAll<HTMLElement>(`[data-node-id="${CSS.escape(nodeId)}"]`)
  );
  if (matches.length === 0) {
    return {
      outerEl: null,
      componentEl: null,
      textEditableEl: null,
      photoBgEl: null,
      calendarBoxEl: null,
      mapContainerEl: null,
      qrBoxEl: null,
    };
  }

  let outerEl = matches[0];
  // Trong một số mẫu (như simple-map-container), thẻ có position:absolute nằm ở parentElement của [data-transition-key][data-node-id]
  if (
    outerEl.style.position !== 'absolute' &&
    outerEl.parentElement &&
    outerEl.parentElement.style.position === 'absolute'
  ) {
    outerEl = outerEl.parentElement;
  }

  const componentEl = outerEl;

  const textEditableEl =
    outerEl.querySelector<HTMLElement>('[contenteditable]') ||
    (outerEl.classList.contains('text-box-component')
      ? (outerEl.firstElementChild as HTMLElement | null)
      : null);

  const qrBoxEl = outerEl.classList.contains('qr-box-component')
    ? outerEl
    : outerEl.querySelector<HTMLElement>('.qr-box-component');

  const mapContainerEl = outerEl.classList.contains('simple-map-container')
    ? outerEl
    : outerEl.querySelector<HTMLElement>('.simple-map-container');

  // Lưu ý: Không lấy photoBgEl nếu đây là Hộp quà mừng cưới (.qr-box-component)
  const photoBgEl = qrBoxEl ? null : outerEl.querySelector<HTMLElement>('.photo-bg-wrap');
  const calendarBoxEl = outerEl.querySelector<HTMLElement>('.calendar.componentBOX');

  return {
    outerEl,
    componentEl,
    textEditableEl,
    photoBgEl,
    calendarBoxEl,
    mapContainerEl,
    qrBoxEl,
  };
}

/**
 * Lưu trữ nguyên vẹn inline style và nội dung gốc của phần tử lần đầu tiên trước khi chỉnh sửa.
 * Giúp việc Hoàn tác (Undo) / Khôi phục gốc (Reset) trả về đúng 100% thiết kế ban đầu mà KHÔNG làm lệch bố cục các phần tử chưa chạm tới!
 */
const originalCalendarMarkup = new WeakMap<HTMLElement, string>();
const originalNodeMetadata = new WeakMap<HTMLElement, CineLoveNodeMeta>();
const originalVideoSources = new WeakMap<HTMLVideoElement,string | null>();
const originalCountdownStyles = new WeakMap<HTMLElement,string | null>();
function annotateSourceCalendar(calendar: HTMLElement) {
  calendar.querySelectorAll<HTMLElement>('.one-body > div, .two-date > div, .template-three > div').forEach(cell => {
    const raw = cell.textContent?.trim() || '';
    if (!cell.matches('.body-week,.body-year,.empty') && /^(?:[1-9]|[12]\d|3[01])$/.test(raw)) cell.dataset.calendarDay = raw;
  });
}

function snapshotOriginalElementState(
  outerEl: HTMLElement,
  textEditableEl: HTMLElement | null,
  photoBgEl: HTMLElement | null,
  calendarBoxEl: HTMLElement | null
): void {
  if (!outerEl.hasAttribute('data-cl-orig-style')) {
    outerEl.setAttribute('data-cl-orig-style', outerEl.getAttribute('style') || '');
  }
  if (textEditableEl && !textEditableEl.hasAttribute('data-cl-orig-style')) {
    textEditableEl.setAttribute(
      'data-cl-orig-style',
      textEditableEl.getAttribute('style') || ''
    );
    textEditableEl.setAttribute('data-cl-orig-text', textEditableEl.innerText || '');
  }
  if (photoBgEl && !photoBgEl.hasAttribute('data-cl-orig-style')) {
    photoBgEl.setAttribute('data-cl-orig-style', photoBgEl.getAttribute('style') || '');
  }
  if (calendarBoxEl && !calendarBoxEl.hasAttribute('data-cl-orig-style')) {
    calendarBoxEl.setAttribute('data-cl-orig-style', calendarBoxEl.getAttribute('style') || '');
  }
  if (calendarBoxEl && !originalCalendarMarkup.has(calendarBoxEl)) originalCalendarMarkup.set(calendarBoxEl, calendarBoxEl.innerHTML);
  const video=outerEl.querySelector<HTMLVideoElement>('video');
  if(video && !originalVideoSources.has(video))originalVideoSources.set(video,video.getAttribute('src'));
  const qr = outerEl.matches('.qr-box-component') ? outerEl : outerEl.querySelector<HTMLElement>('.qr-box-component');
  if (qr && !originalQrDisplays.has(qr)) originalQrDisplays.set(qr, { value: qr.style.getPropertyValue('display'), priority: qr.style.getPropertyPriority('display') });
  const countdown=outerEl.querySelector<HTMLElement>('.countdown.componentBOX');
  if(countdown && !originalCountdownStyles.has(countdown))originalCountdownStyles.set(countdown,countdown.getAttribute('style'));
}

/**
 * Tự động phát hiện và chống chồng chéo các khung chữ (Text Overlap Fix)
 * Khi một dòng tiêu đề hoặc địa chỉ dài bị xuống dòng và đè lên dòng chữ ngay sát bên dưới trong cùng một cột dọc,
 * hàm sẽ tự động đẩy nhẹ dòng chữ bên dưới xuống để bố cục luôn thoáng đẹp, không đè chữ.
 */
export function resolveTextVerticalOverlaps(doc: Document): void {
  if (getTemplateFontState(doc) === 'loading') {
    void ensureTemplateFonts(doc).then(() => resolveTextVerticalOverlaps(doc));
    return;
  }
  const textBoxes = Array.from(doc.querySelectorAll<HTMLElement>('.text-box-component')).filter(
    (el) => el.style.position === 'absolute' && el.offsetParent !== null
  );

  // Lưu top gốc nếu chưa lưu
  for (const box of textBoxes) {
    if (!box.hasAttribute('data-cl-base-top')) {
      const t = parseFloat(box.style.top || '0');
      if (!Number.isNaN(t)) {
        box.setAttribute('data-cl-base-top', String(t));
      }
    }
  }

  // Sắp xếp theo tọa độ top tăng dần
  const sorted = [...textBoxes].sort(
    (a, b) => parseFloat(a.style.top || '0') - parseFloat(b.style.top || '0')
  );

  for (let i = 0; i < sorted.length; i++) {
    const upper = sorted[i];
    // Preserve native artwork. Reflow only a box the user actually changed.
    if (!upper.hasAttribute('data-cl-dirty')) continue;
    const upperTextEl = upper.querySelector<HTMLElement>('[contenteditable]');
    if (!upperTextEl) continue;

    const upperFontSize = parseFloat(upperTextEl.style.fontSize || '16') || 16;
    // Bỏ qua các chữ nghệ thuật làm nền trang trí (chữ cái đơn lẻ cỡ rất lớn > 60px hoặc xoay nghiêng)
    const upperTransform = upper.style.transform || '';
    if (
      upperFontSize > 60 ||
      (upperTransform.includes('rotate(') && !upperTransform.includes('rotate(0deg)'))
    ) {
      continue;
    }

    const upperTop = parseFloat(upper.style.top || '0') || 0;
    const upperLeft = parseFloat(upper.style.left || '0') || 0;
    const upperWidth = upper.offsetWidth || parseFloat(upper.style.width || '0') || 0;
    const upperHeight = upper.offsetHeight || 0;
    if (upperWidth < 75 || upperHeight <= 0) continue;

    // Kiểm tra xem upper có bị xuống từ 2 dòng trở lên hay không
    const approxLineHeight = upperFontSize * 1.38;
    if (upperHeight < approxLineHeight * 1.65) continue;

    const upperBottom = upperTop + upperHeight;

    for (let j = i + 1; j < sorted.length; j++) {
      const lower = sorted[j];
      const lowerTextEl = lower.querySelector<HTMLElement>('[contenteditable]');
      if (!lowerTextEl) continue;

      const lowerTop = parseFloat(lower.style.top || '0') || 0;
      // Chỉ xét các phần tử nằm ngay bên dưới trong khoảng 110px nhưng không phải cùng 1 vị trí (shadow copy có hiệu số top < 4px)
      if (lowerTop - upperTop < 5) continue;
      if (lowerTop - upperTop > 120) break;

      const lowerLeft = parseFloat(lower.style.left || '0') || 0;
      const lowerWidth = lower.offsetWidth || parseFloat(lower.style.width || '0') || 0;

      // Kiểm tra 2 khung chữ có giao nhau theo chiều ngang (> 50% chiều rộng của khung nhỏ hơn) hay không
      const overlapX =
        Math.min(upperLeft + upperWidth, lowerLeft + lowerWidth) -
        Math.max(upperLeft, lowerLeft);
      const minW = Math.min(upperWidth, lowerWidth);

      if (minW > 0 && overlapX > minW * 0.5 && upperBottom > lowerTop - 2) {
        const neededTop = Math.round((upperBottom + 4) * 10) / 10;
        if (!lower.hasAttribute('data-cl-dirty')) {
          lower.style.top = `${neededTop}px`;
        }
      }
    }
  }
  resolveAllTemplateCollisions(doc);
}

/**
 * Trích xuất thông tin Tháng, Năm, Ngày cưới có gắn trái tim từ `.calendar.componentBOX`
 */
function extractCalendarMetadata(calendarBoxEl: HTMLElement): {
  month: number | undefined;
  year: number | undefined;
  days: number[];
  heartSrc: string;
} {
  let month: number | undefined;
  let year: number | undefined;
  const days: number[] = [];

  const heartImg = calendarBoxEl.querySelector<HTMLImageElement>('img.heart-date');
  const heartSrc = heartImg?.getAttribute('src') || DEFAULT_HEART_IMG;

  const highlightedEls = calendarBoxEl.querySelectorAll<HTMLElement>('.colorF');
  highlightedEls.forEach((el) => {
    const d = parseInt(el.innerText.trim(), 10);
    if (!Number.isNaN(d) && d >= 1 && d <= 31 && !days.includes(d)) {
      days.push(d);
    }
  });

  const oneHead = calendarBoxEl.querySelector<HTMLElement>('.one-head');
  if (oneHead) {
    const parts = oneHead.innerText.trim().split(/[./\s-]+/);
    if (parts.length >= 2) {
      const m = parseInt(parts[0], 10);
      const y = parseInt(parts[1], 10);
      if (m >= 1 && m <= 12) month = m;
      if (y >= 1900 && y <= 9999) year = y;
    }
  }

  const twoHead = calendarBoxEl.querySelector<HTMLElement>('.two-head');
  if (twoHead && twoHead.children.length >= 2) {
    const m = parseInt((twoHead.children[0] as HTMLElement).innerText.trim(), 10);
    const y = parseInt((twoHead.children[1] as HTMLElement).innerText.trim(), 10);
    if (m >= 1 && m <= 12) month = m;
    if (y >= 1900 && y <= 9999) year = y;
  }

  return { month, year, days, heartSrc };
}

/**
 * Cập nhật DOM của `.calendar.componentBOX` (hỗ trợ cả 3 kiểu lịch: template-one, template-two, template-three)
 */
export function updateCalendarElementDOM(
  calendarBoxEl: HTMLElement,
  month: number | undefined,
  year: number | undefined,
  selectedDays: number[],
  heartSrc: string = DEFAULT_HEART_IMG
): void {
  if (!Number.isInteger(month) || !month || month < 1 || month > 12 || !Number.isInteger(year) || !year || year < 1900 || year > 9999) return;
  const safeMonth = month;
  const safeYear = year;
  const activeDays = selectedDays || [];
  const totalDays = new Date(safeYear, safeMonth, 0).getDate();
  const firstDayDow = new Date(safeYear, safeMonth - 1, 1).getDay();
  const sundayFirst = (calendarBoxEl.matches('.calendar') ? calendarBoxEl : calendarBoxEl.querySelector<HTMLElement>('.calendar'))?.dataset.clWeekStartsOn === 'sunday';
  const emptyCount = sundayFirst ? firstDayDow : (firstDayDow + 6) % 7;

  const createDayCellsHtml = (includeEmptyCells: boolean) => {
    let html = '';
    if (includeEmptyCells) {
      for (let i = 0; i < emptyCount; i++) {
        html += '<div class="empty"><div></div></div>';
      }
    }
    for (let d = 1; d <= totalDays; d++) {
      const isSelected = activeDays.includes(d);
      if (isSelected) {
        html += `<div data-calendar-day="${d}" style="cursor:pointer"><img class="heart-date" src="${heartSrc}" alt="heart"><div class="colorF">${d}</div></div>`;
      } else {
        html += `<div data-calendar-day="${d}" style="cursor:pointer"><div>${d}</div></div>`;
      }
    }
    return html;
  };

  const weekHeadersHtml =
    '<div class="body-week">T2</div><div class="body-week">T3</div><div class="body-week">T4</div><div class="body-week">T5</div><div class="body-week">T6</div><div class="body-week">T7</div><div class="body-week">CN</div>';

  const tplOne = calendarBoxEl.querySelector<HTMLElement>('.template-one');
  if (tplOne) {
    const oneHead = tplOne.querySelector<HTMLElement>('.one-head');
    if (oneHead) {
      oneHead.textContent = `${safeMonth}.${safeYear}`;
    }
    const oneBody = tplOne.querySelector<HTMLElement>('.one-body');
    if (oneBody) {
      const bodyYearEl = oneBody.querySelector<HTMLElement>('.body-year');
      const yearColor = bodyYearEl?.style.color || oneHead?.style.backgroundColor || '#f27862';
      oneBody.innerHTML = `${weekHeadersHtml}${createDayCellsHtml(
        true
      )}<div class="body-year" style="color:${yearColor}">${safeYear}</div>`;
    }
    return;
  }

  const tplTwo = calendarBoxEl.querySelector<HTMLElement>('.template-two');
  if (tplTwo) {
    const twoHead = tplTwo.querySelector<HTMLElement>('.two-head');
    if (twoHead) {
      twoHead.innerHTML = `<div>${safeMonth}</div><div>${safeYear}</div>`;
    }
    const twoDate = tplTwo.querySelector<HTMLElement>('.two-date');
    if (twoDate) {
      twoDate.innerHTML = `${weekHeadersHtml}${createDayCellsHtml(true)}`;
    }
    return;
  }

  const tplThree = calendarBoxEl.querySelector<HTMLElement>('.template-three');
  if (tplThree) {
    const hadEmpty = tplThree.querySelector('.empty') !== null;
    tplThree.innerHTML = createDayCellsHtml(sundayFirst || hadEmpty);
  }
}

/**
 * Hiển thị Popup Hộp Quà Mừng Cưới (Mã QR Cô Dâu & Chú Rể) ngay bên trong thiệp
 */
function escapeMarkup(value: string): string { return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!)); }

export function openCineLoveGiftQrModal(
  doc: Document,
  settings?: CineLovePageSettings
): void {
  const win = doc.defaultView;
  if (!win) return;
  const frame = win.frameElement;
  const hostFocus = frame?.ownerDocument.activeElement;
  const previousFocus = (hostFocus && hostFocus !== frame ? hostFocus : doc.activeElement) as HTMLElement | null;
  const existing = doc.getElementById(GIFT_MODAL_ID);
  if (existing) {
    existing.remove();
  }

  const accounts: CineLoveBankAccount[] = settings?.qrBankAccounts || [];
  if (!accounts.length) return;

  const overlay = doc.createElement('div');
  overlay.id = GIFT_MODAL_ID;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Hộp quà mừng cưới');
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 999999;
    background: rgba(15, 23, 42, 0.72);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 14px;
    font-family: 'Be Vietnam Pro', system-ui, -apple-system, sans-serif;
  `;

  const cardsHtml = accounts
    .map((acc) => {
      const qrImg = escapeMarkup(sanitizeCssImageUrl(resolveEditorImageUrl(getBankQrImageUrl(acc)), doc) || '');
      const roleTitle =
        acc.role === 'groom' ? '🤵 Mừng cưới Chú Rể / Nhà Trai' : '👰 Mừng cưới Cô Dâu / Nhà Gái';
      const badgeColor = acc.role === 'groom' ? '#1e3a8a' : '#e11d48';
      const badgeBg = acc.role === 'groom' ? '#eff6ff' : '#fff1f2';

      return `
        <div style="border: 1.5px solid #fecdd3; border-radius: 18px; background: #ffffff; padding: 14px; text-align: center; box-shadow: 0 6px 18px rgba(225, 29, 72, 0.06);">
          <div style="display: inline-block; background: ${badgeBg}; color: ${badgeColor}; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 999px; margin-bottom: 10px;">
            ${roleTitle}
          </div>
          <div style="width: 176px; height: 176px; margin: 0 auto 10px; border-radius: 14px; border: 1px solid #f1f5f9; background: #fff; padding: 6px; display: flex; align-items: center; justify-content: center;">
            <img src="${qrImg}" alt="${roleTitle}" style="width: 160px; height: 160px; max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 8px; display: block;" />
          </div>
          <div style="font-size: 13px; font-weight: 800; color: #111827; text-transform: uppercase;">
            ${escapeMarkup(acc.accountHolder || 'CHỦ TÀI KHOẢN')}
          </div>
          <div style="font-size: 12px; font-weight: 600; color: #4b5563; margin-top: 2px;">
            Ngân hàng: <strong style="color: #e11d48;">${escapeMarkup(acc.bankName || 'Ngân hàng')}</strong>
          </div>
          <div style="font-size: 13px; font-weight: 800; font-family: monospace; color: #111827; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 10px; padding: 6px 10px; margin-top: 6px;">
            STK: ${escapeMarkup(acc.accountNumber || '---')}
          </div>
          ${acc.transferNote?.trim() ? `<p style="font-size:12px;line-height:1.6;margin:10px 0;overflow-wrap:anywhere">Nội dung chuyển khoản: <strong>${escapeMarkup(acc.transferNote)}</strong></p>` : ''}
          <div style="display: flex; gap: 6px; justify-content: center; margin-top: 8px;">
            <button
              type="button"
              data-copy-stk="${escapeMarkup(acc.accountNumber || '')}"
              style="flex: 1; background: #e11d48; color: #ffffff; border: none; border-radius: 10px; padding: 7px 10px; font-size: 11px; font-weight: 700; cursor: pointer;"
            >
              📋 Sao chép STK
            </button>
            <a
              href="${qrImg}"
              target="_blank"
              rel="noopener noreferrer"
              style="background: #f1f5f9; color: #334155; text-decoration: none; border-radius: 10px; padding: 7px 10px; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center;"
            >
              🔍 Mở ảnh QR
            </a>
          </div>
        </div>
      `;
    })
    .join('');

  overlay.innerHTML = `
    <div style="width: 100%; max-width: 440px; max-height: 90vh; overflow-y: auto; background: #fffafb; border-radius: 24px; border: 2px solid #fecdd3; box-shadow: 0 25px 60px rgba(0,0,0,0.35); padding: 18px; position: relative;">
      <button
        type="button"
        data-close-gift-modal="1"
        aria-label="Đóng hộp mừng cưới"
        style="position: absolute; top: 12px; right: 12px; width: 32px; height: 32px; border-radius: 999px; border: 1px solid #e2e8f0; background: #ffffff; color: #475569; font-size: 15px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center;"
      >
        ✕
      </button>
      <div style="text-align: center; padding-right: 20px; margin-bottom: 14px;">
        <div style="display: inline-flex; align-items: center; gap: 6px; background: #ffe4e6; color: #e11d48; font-size: 11px; font-weight: 800; padding: 4px 12px; border-radius: 999px;">
          🎁 HỘP QUÀ MỪNG CƯỚI
        </div>
        <h3 style="margin: 6px 0 3px; font-size: 17px; font-weight: 800; color: #111827;">
          Gửi Quà Mừng Tới Cô Dâu & Chú Rể
        </h3>
        <p style="margin: 0; font-size: 11px; color: #64748b; line-height: 1.4;">
          Quét mã QR bằng ứng dụng ngân hàng hoặc sao chép số tài khoản bên dưới
        </p>
      </div>
      <div style="display: grid; grid-template-columns: 1fr; gap: 12px;">
        ${cardsHtml}
      </div>
    </div>
  `;

  let copyTimer: number | undefined;
  const close = () => { if (copyTimer !== undefined) win.clearTimeout(copyTimer); overlay.remove(); if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true }); };
  overlay.addEventListener('click', async (ev) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    if (target === overlay || target.closest('[data-close-gift-modal]')) {
      close();
      return;
    }
    const copyBtn = target.closest<HTMLElement>('[data-copy-stk]');
    if (copyBtn) {
      const stk = copyBtn.getAttribute('data-copy-stk') || '';
      const origText = copyBtn.textContent;
      let status = overlay.querySelector<HTMLElement>('[data-gift-copy-status]');
      if (!status) { status = doc.createElement('p'); status.dataset.giftCopyStatus = 'true'; status.style.cssText = 'font:12px/1.5 system-ui;margin:12px 0 0;text-align:center;overflow-wrap:anywhere'; overlay.firstElementChild?.append(status); }
      try {
        if (!stk || !win.navigator.clipboard) throw new Error('Clipboard unavailable');
        await win.navigator.clipboard.writeText(stk);
        if (!overlay.isConnected) return;
        copyBtn.textContent = 'Đã sao chép STK'; status.setAttribute('role', 'status'); status.textContent = 'Đã sao chép số tài khoản.';
      } catch {
        if (!overlay.isConnected) return;
        status.setAttribute('role', 'alert'); status.textContent = 'Trình duyệt chưa cho phép sao chép. Bạn có thể chọn và sao chép số tài khoản phía trên.';
      }
      if (copyTimer !== undefined) win.clearTimeout(copyTimer);
      copyTimer = win.setTimeout(() => {
        copyBtn.textContent = origText;
      }, 1800);
    }
  });

  overlay.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const controls = Array.from(overlay.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex="0"]'));
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first?.focus(); }
  });
  overlay.querySelectorAll('img').forEach(image => image.addEventListener('error', () => { image.alt = 'Chưa tải được mã QR. Vui lòng kiểm tra tài khoản hoặc tải lại.'; image.removeAttribute('src'); }, { once: true }));
  overlay.querySelectorAll<HTMLElement>('button,a').forEach(control => { control.style.minHeight = '44px'; });
  const closeButton = overlay.querySelector<HTMLElement>('[data-close-gift-modal]');
  if (closeButton) { closeButton.style.width = '44px'; closeButton.style.height = '44px'; }
  doc.body.appendChild(overlay);
  overlay.querySelector<HTMLElement>('[data-close-gift-modal]')?.focus();
}

/**
 * Bơm CSS hỗ trợ chế độ Editor và Guest View:
 * - Chống lỗi `.component-hovered { position: relative }` của CineLove làm nhảy phần tử `position: absolute`
 * - Bỏ khóa `pointer-events: none` trên các thẻ chữ `[contenteditable]`, Lịch cưới, Hộp quà QR và Bản đồ
 * - Trong Editor: Mặc định khóa `Animation = paused` để canvas đứng yên khi sửa chữ; cho phép bật `Xem hiệu ứng`
 * - Hỗ trợ `@media (prefers-reduced-motion: reduce)` và chế độ giảm tải trên thiết bị yếu (`reduceMotionOnLowEnd`)
 */
export function injectCineLoveEditorStyles(
  doc: Document,
  isEditorMode: boolean,
  options?: {
    isAnimationPaused?: boolean;
    animationPreset?: CineLoveAnimationPreset;
    reduceMotionOnLowEnd?: boolean;
    designState?: Record<string, CineLoveNodeOverride>;
  },
  designStateFallback?: Record<string, CineLoveNodeOverride>
): void {
  cleanTemplateWatermarks(doc);
  ensureCineLoveWebfontsLoaded(doc);

  const isAnimationPaused = options?.isAnimationPaused ?? isEditorMode;
  const animationPreset = options?.animationPreset || 'default';
  const reduceMotion = Boolean(options?.reduceMotionOnLowEnd);
  const storedDesignState = options?.designState || designStateFallback;
  const effectiveDesignState = storedDesignState && resolveEditorDesignImages(storedDesignState);

  let styleEl = doc.getElementById(EDITOR_STYLE_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = doc.createElement('style');
    styleEl.id = EDITOR_STYLE_ID;
    doc.head.appendChild(styleEl);
  }

  // TẠO CSS OVERRIDE TỨC THÌ CHO TOÀN BỘ ẢNH ĐÃ ĐƯỢC THAY THẾ
  // Giải quyết triệt để lỗi "nhảy/chớp ảnh mẫu cũ rồi mới chuyển sang ảnh mới"
  let photoInstantOverrideCss = '';
  if (effectiveDesignState) {
    for (const [nodeId, override] of Object.entries(effectiveDesignState)) {
      if (override.imageUrl) {
        const safeUrl = sanitizeCssImageUrl(override.imageUrl, doc);
        if (safeUrl) {
          let pos = '';
          let size = '';
          if (override.crop) {
            const cropStyles = cropToBackgroundStyle(override.crop);
            pos = `background-position: ${cropStyles.bgPosition} !important;`;
            size = `background-size: ${cropStyles.bgSize} !important;`;
          } else {
            if (override.bgPosition) pos = `background-position: ${override.bgPosition} !important;`;
            if (override.bgSize) size = `background-size: ${override.bgSize} !important;`;
          }
          photoInstantOverrideCss += `
            [data-node-id="${nodeId}"] .photo-box-component,
            [data-node-id="${nodeId}"] [style*="background-image"],
            [data-node-id="${nodeId}"].photo-box-component,
            [data-node-id="${nodeId}"] .componentBOX {
              background-image: url("${safeUrl}") !important;
              ${pos}
              ${size}
            }
          `;
        }
      }
    }
  }

  const presetCss =
    animationPreset === 'none' || reduceMotion
      ? `
        [data-transition-key] {
          opacity: 1 !important;
          transform: none !important;
          transition: none !important;
          animation: none !important;
        }
      `
      : animationPreset === 'romantic_float'
      ? `
        [data-transition-key] {
          transition: opacity 0.75s ease-out, transform 0.75s cubic-bezier(0.22, 1, 0.36, 1) !important;
        }
        .photo-box-component, .material-component {
          animation: animation-float 4.2s ease-in-out infinite !important;
        }
      `
      : animationPreset === 'fade' || animationPreset === 'fade_soft'
      ? `
        [data-transition-key] {
          transition: opacity 0.85s ease-out !important;
        }
      `
      : animationPreset === 'slide'
      ? `
        [data-transition-key] {
          transition: opacity 0.65s ease-out, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1) !important;
        }
      `
      : animationPreset === 'zoom' || animationPreset === 'cinematic_zoom'
      ? `
        [data-transition-key] {
          transition: opacity 0.8s ease-out, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }
      `
      : '';

  styleEl.textContent = `
    :root {
      --color-primary: #e11d48 !important;
    }
    .text-box-component {
      box-sizing: border-box !important;
    }
    .text-box-component [contenteditable] {
      word-break: normal !important;
      overflow-wrap: break-word !important;
    }
    .text-box-component[data-cl-autofit="1"] [contenteditable],
    .cl-name-nowrap {
      white-space: nowrap !important;
      word-break: keep-all !important;
    }
    /* CineLove Official Opening & Motion Animation Keyframes */
    @keyframes opening-envelope-rise-up {
      0% { opacity: 0; transform: translateY(34px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes opening-envelope-fade-in {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }
    @keyframes opening-envelope-rise-away {
      0% { opacity: 1; transform: translateY(0); }
      100% { opacity: 0; transform: translateY(-40px); }
    }
    @keyframes opening-envelope-bg-fade-out {
      0% { opacity: 1; }
      100% { opacity: 0; }
    }
    @keyframes photobooth-fade-up {
      0% { opacity: 0; transform: translateY(18px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes photobooth-fade-out {
      0% { opacity: 1; transform: scale(1); }
      100% { opacity: 0; transform: scale(0.96); pointer-events: none; }
    }
    @keyframes photobooth-strip-jitter {
      0% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
      100% { transform: translateY(0); }
    }
    @keyframes tap-hint-pulse-animation {
      0%, 100% { opacity: 0.45; transform: translateY(0); }
      50% { opacity: 0.95; transform: translateY(-3px); }
    }
    @keyframes damNgo_petalFall__CgaEV {
      0% { transform: translate3d(0, -25px, 0) rotate(0deg); opacity: 0; }
      15% { opacity: 0.9; }
      85% { opacity: 0.9; }
      100% { transform: translate3d(var(--petal-x, 80px), 105vh, 0) rotate(var(--petal-rot, 360deg)); opacity: 0; }
    }
    @keyframes animation-float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
    }
    @keyframes animation-bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    @keyframes animation-pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.03); }
    }
    @keyframes animation-wiggle {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(-3deg); }
      75% { transform: rotate(3deg); }
    }
    @keyframes animation-shake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-4px); }
      40%, 80% { transform: translateX(4px); }
    }
    @keyframes snowflakes-fall {
      0% { transform: translateY(0); opacity: 0.9; }
      100% { transform: translateY(105vh); opacity: 0.2; }
    }
    @keyframes snowflakes-shake {
      0%, 100% { transform: translateX(0); }
      50% { transform: translateX(35px); }
    }
    /* Ẩn nút nổi "Chỉnh sửa mẫu này" và màn chắn loading trắng mặc định của CineLove */
    .guest-ui_btn__XnG2z,
    [class*="guest-ui_btn"],
    a[href*="cinelove.me"] {
      display: none !important;
    }
    /* Hỗ trợ chuẩn Accessibility: Khi thiết bị bật prefers-reduced-motion, giảm/tắt hiệu ứng chuyển động không thiết yếu */
    @media (prefers-reduced-motion: reduce) {
      [data-transition-key],
      #root-page-container *,
      #root-page-container *::before,
      #root-page-container *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
      [data-transition-key] {
        opacity: 1 !important;
        transform: none !important;
      }
    }
    ${presetCss}
    ${photoInstantOverrideCss}
    /* QUAN TRỌNG: Giữ nguyên position:absolute cho các node có data-node-id khi hover/select (Tránh lỗi CSS gốc của CineLove gán position:relative làm chồng chữ) */
    #root-page-container [data-node-id].component-hovered,
    #root-page-container [data-node-id].component-selected,
    #root-page-container [data-node-id].text-box-editing {
      position: absolute !important;
    }
    /* Cho phép bấm vào Hộp quà QR (.qr-box-component), nút mở bản đồ, thư viện ảnh và nút Thêm vào lịch ở mọi chế độ */
    .qr-box-component,
    .qr-box-component *,
    .photo-gallery-wrapper,
    .photo-gallery-wrapper *,
    [data-cl-open-map-btn],
    [data-cl-map-url],
    [data-cl-add-calendar-btn] {
      cursor: pointer !important;
      pointer-events: auto !important;
    }
    /* Chống tràn ngang canvas */
    #root-page-container,
    #app-view-index,
    .pc-content {
      overflow-x: hidden !important;
    }

    ${
      isEditorMode
        ? `
      /* Mở khóa cuộn mượt toàn bộ canvas trong chế độ Editor */
      [data-autoscroll-root] {
        overflow-y: auto !important;
        touch-action: auto !important;
        scroll-behavior: smooth;
      }
      /* Trong lúc chỉnh sửa: vô hiệu hóa độ lệch chuyển động của transition-key để canvas không xô lệch */
      [data-transition-key] {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
        animation: none !important;
      }
      .photo-component,
      .photo-bg-wrap,
      .text-box-component,
      .cl-reveal-img,
      .cl-reveal-text {
        opacity: 1 !important;
        visibility: visible !important;
        filter: none !important;
      }
      `
        : `
      /* Chế độ xem trước / Demo CineLove: chuẩn đường cong gia tốc MeHappy */
      [data-transition-key] {
        will-change: opacity, transform, filter;
        transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1),
                    transform 0.85s cubic-bezier(0.22, 1, 0.36, 1),
                    filter 0.85s ease-out !important;
      }
      [data-transition-key].is-revealed {
        opacity: 1 !important;
        transform: var(--cl-rest-transform, none) !important;
        filter: blur(0px) !important;
      }
      .photo-component,
      .photo-bg-wrap,
      .photo-box-component img,
      .gallery-item img,
      [class*="gallery"] img,
      [class*="album"] img {
        will-change: opacity, filter;
        transition: opacity 0.95s cubic-bezier(0.22, 1, 0.36, 1),
                    filter 0.85s ease-out !important;
      }
      .is-revealed .photo-component,
      .is-revealed .photo-bg-wrap,
      .is-revealed .photo-box-component img,
      .is-revealed .gallery-item img,
      .is-revealed [class*="gallery"] img,
      .is-revealed [class*="album"] img,
      .photo-component.is-revealed,
      .photo-bg-wrap.is-revealed {
        opacity: 1 !important;
        filter: blur(0px) !important;
      }
      .cl-reveal-text,
      .text-box-component,
      .event-box-component,
      .calendar-box-component,
      .simple-map-container,
      .qr-box-component {
        will-change: opacity, filter;
        transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1),
                    filter 0.85s ease-out !important;
      }
      .is-revealed .cl-reveal-text,
      .is-revealed .text-box-component,
      .is-revealed .event-box-component,
      .is-revealed .calendar-box-component,
      .is-revealed .simple-map-container,
      .is-revealed .qr-box-component,
      .cl-reveal-text.is-revealed,
      .text-box-component.is-revealed,
      .event-box-component.is-revealed,
      .calendar-box-component.is-revealed,
      .simple-map-container.is-revealed,
      .qr-box-component.is-revealed {
        opacity: 1 !important;
        filter: blur(0px) !important;
      }
      `
    }
    .cl-scroll-reveal-item.is-hero-item {
      opacity: 0;
      transform: scale(1.04);
      transition: opacity 1.4s cubic-bezier(0.16, 1, 0.3, 1), transform 1.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .cl-scroll-reveal-item.is-hero-item.is-revealed {
      opacity: 1 !important;
      transform: scale(1) !important;
    }
    body.cl-editor-mode .cl-scroll-reveal-item:not([data-node-id]),
    body.cl-editor-mode [data-transition-key],
    #root-page-container.cl-editor-active .cl-scroll-reveal-item:not([data-node-id]),
    #root-page-container.cl-editor-active [data-transition-key] {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
      filter: none !important;
    }
    ${
      isEditorMode
        ? `
      /* Mở khóa cuộn mượt toàn bộ canvas 500px trong chế độ Editor */
      [data-autoscroll-root] {
        overflow-y: auto !important;
        touch-action: auto !important;
        scroll-behavior: smooth;
      }
      ${
        isAnimationPaused
          ? `
      /* Animation = paused trong lúc chỉnh sửa để canvas không rung/chuyển động khi đang gõ chữ */
      [data-transition-key] {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
        animation: none !important;
      }
      #root-page-container * {
        animation-play-state: paused !important;
      }
      `
          : `
      /* Đang bật "Xem hiệu ứng" ngay trên Editor */
      [data-transition-key] {
        transition: opacity 0.7s ease-out, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      `
      }
      /* Mở khóa pointer-events:auto trên tất cả các thẻ chữ, lịch, hộp quà, thư viện ảnh và bản đồ */
      .text-box-component,
      .text-box-component *,
      [contenteditable],
      .calendar.componentBOX,
      .calendar.componentBOX *,
      .simple-map-container,
      .simple-map-container *,
      .qr-box-component,
      .qr-box-component *,
      .photo-gallery-wrapper,
      .photo-gallery-wrapper * {
        pointer-events: auto !important;
      }
      /* Vô hiệu hóa nhận chuột trên các lớp họa tiết trang trí (.material-component) để không chặn nhấp đúp vào chữ/lịch bên dưới */
      .material-component,
      .material-component * {
        pointer-events: none !important;
      }
      /* Viền hover nét đứt chuẩn thiết kế */
      [data-node-id].component-hovered::after {
        content: "";
        position: absolute;
        inset: -3px;
        border: 1.5px dashed #e11d48 !important;
        border-radius: 6px;
        background: rgba(225, 29, 72, 0.03);
        pointer-events: none;
        z-index: 9998;
      }
      /* Viền chọn lớp (Selected Node) & đang sửa chữ trực tiếp */
      [data-node-id][data-cinelove-selected="true"]::after,
      .text-box-editing::after {
        content: "";
        position: absolute;
        inset: -3px;
        border: 2px solid #e11d48 !important;
        border-radius: 6px;
        box-shadow: 0 0 0 4px rgba(225, 29, 72, 0.16);
        pointer-events: none;
        z-index: 9999;
      }
      /* Nhãn gợi ý nhỏ gọn trên đỉnh phần tử đang chọn */
      [data-node-id][data-cinelove-selected="true"]::before {
        content: attr(data-cinelove-hint);
        position: absolute;
        top: -22px;
        left: 0;
        background: #e11d48;
        color: #ffffff;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 10px;
        font-weight: 600;
        line-height: 1;
        padding: 4px 8px;
        border-radius: 999px;
        white-space: nowrap;
        pointer-events: none;
        z-index: 10000;
        box-shadow: 0 2px 6px rgba(225, 29, 72, 0.3);
      }
      [data-node-id] {
        cursor: pointer;
      }
      [contenteditable="true"] {
        outline: none !important;
        cursor: text !important;
        user-select: text !important;
        -webkit-user-select: text !important;
        background: rgba(255, 241, 242, 0.72) !important;
        box-shadow: 0 0 0 2px #e11d48 !important;
        border-radius: 4px;
        min-height: 1em;
        position: relative;
        z-index: 10001;
      }
    `
        : ''
    }
  `;

  const loadingOverlay = doc.querySelector<HTMLElement>(
    '#root-page-container > .absolute.inset-0.bg-white.z-50'
  );
  if (loadingOverlay) {
    loadingOverlay.style.display = 'none';
  }
}



/**
 * Quét toàn bộ các phần tử có `data-node-id` trên `#root-page-container`
 */
interface ReviewedEditorSource {
  bride?: string;
  groom?: string;
  weddingDate?: string;
  nameBindings: Map<string, 'brideName' | 'groomName'>;
  dateNodeIds: Set<string>;
  dateParts: Map<string, 'day' | 'month' | 'year'>;
  combinedNameNodeIds: Set<string>;
  brideFirst: boolean;
}

const reviewedSources = new WeakMap<CineLoveNodeMeta[], ReviewedEditorSource>();

export function reviewedCompositeBindings(nodes: CineLoveNodeMeta[]) {
  const source = reviewedSources.get(nodes);
  return source ? [...source.combinedNameNodeIds].map(nodeId => ({ nodeId,
    fields: source.brideFirst ? ['brideName', 'groomName'] as const : ['groomName', 'brideName'] as const,
    separator: '&',
  })) : [];
}

function parseReviewedWeddingDate(value: string): string | undefined {
  value = value.normalize('NFC');
  const iso = value.match(/\b(\d{4})[-.](\d{1,2})[-.](\d{1,2})\b/);
  const local = value.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{4})\b/);
  const written = value.match(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/iu);
  const english = value.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s+(\d{4})/i);
  const englishDayFirst = value.match(/\b(\d{1,2})\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{4})\b/i);
  const englishMonths = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const parts = iso ? [Number(iso[1]), Number(iso[2]), Number(iso[3])]
    : local || written ? [Number((local || written)![3]), Number((local || written)![2]), Number((local || written)![1])]
    : english ? [Number(english[3]), englishMonths.indexOf(english[1].toLowerCase()) + 1, Number(english[2])]
    : englishDayFirst ? [Number(englishDayFirst[3]), englishMonths.findIndex(month => month.startsWith(englishDayFirst[2].slice(0, 3).toLowerCase())) + 1, Number(englishDayFirst[1])] : null;
  if (!parts) return undefined;
  const [year, month, day] = parts;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return undefined;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function readReviewedEditorSource(doc: Document, nodes: CineLoveNodeMeta[], overrides: Record<string, CineLoveNodeOverride> = {}): ReviewedEditorSource | undefined {
  const profile = getWeddingCoverV5(getSourceTemplate(doc)?.slug || '');
  if (!profile) {
    const explicit = nodes.flatMap(node => {
      const value = sourceNameRole(node.defaultText || '');
      const text = overrides[node.nodeId]?.text;
      return value ? [{ ...value, name: text === undefined ? value.name : sourceNameRole(text)?.name || text.trim(), id: node.nodeId }] : [];
    });
    if (!explicit.length) return undefined;
    const bride = explicit.find(item => item.field === 'brideName')?.name, groom = explicit.find(item => item.field === 'groomName')?.name;
    const nameBindings = new Map<string, 'brideName' | 'groomName'>(explicit.map(item => [item.id, item.field]));
    const normalize = (value: string) => value.normalize('NFC').trim().toLocaleLowerCase('vi');
    for (const node of nodes) {
      const text = normalize(node.defaultText || '');
      if (bride && text === normalize(bride)) nameBindings.set(node.nodeId, 'brideName');
      if (groom && text === normalize(groom)) nameBindings.set(node.nodeId, 'groomName');
    }
    return { bride, groom, nameBindings, dateNodeIds: new Set(), dateParts: new Map(), combinedNameNodeIds: new Set(), brideFirst: false };
  }
  const read = (id: string) => {
    const { textEditableEl, componentEl } = getNodeElements(doc, id);
    return overrides[id]?.text ?? nodes.find(node => node.nodeId === id)?.defaultText ?? textEditableEl?.getAttribute('data-cl-orig-text') ?? textEditableEl?.innerText ?? componentEl?.innerText ?? '';
  };
  const clean = (value: string) => (sourceNameRole(value)?.name || value.replace(/^(?:bride|groom|cô\s*dâu|chú\s*rể)\s*[/:：|-]\s*/iu, '')).replace(/\s+/g, ' ').trim();
  const names = profile.nameNodes.flatMap(id => read(id).split(/\s*(?:&|\+)\s*/)).map(clean).filter(Boolean);
  const bride = profile.brideFirst ? names[0] : names[1];
  const groom = profile.brideFirst ? names[1] : names[0];
  const nameBindings = new Map<string, 'brideName' | 'groomName'>();
  if (bride && groom) {
    // Repeated names inherit an already reviewed role; visual position alone is insufficient.
    for (const node of nodes) {
      const text = clean(node.defaultText || '');
      if (bride !== groom && text === bride) nameBindings.set(node.nodeId, 'brideName');
      if (bride !== groom && text === groom) nameBindings.set(node.nodeId, 'groomName');
    }
    if (profile.nameNodes.length === 2) {
      nameBindings.set(profile.nameNodes[0], profile.brideFirst ? 'brideName' : 'groomName');
      nameBindings.set(profile.nameNodes[1], profile.brideFirst ? 'groomName' : 'brideName');
    }
  }
  const dateNodeIds = new Set<string>('dateNodes' in profile ? profile.dateNodes : [profile.dateNode]);
  const dateParts = new Map<string, 'day' | 'month' | 'year'>();
  if ('dateNodes' in profile && profile.dateNodes.length === 3) profile.dateNodes.forEach((id, index) => dateParts.set(id, (['day', 'month', 'year'] as const)[index]));
  let dateText = 'dateNodes' in profile ? profile.dateNodes.map(id => read(id).match(/\d+/)?.[0] || '').join('/') : read(profile.dateNode);
  if ('sourceCalendarNode' in profile && ![...dateNodeIds].some(id => overrides[id]?.text !== undefined)) {
    try {
      const source = JSON.parse(doc.getElementById('cinelove-source-template')?.textContent || '{}');
      dateText = source.nodes?.[profile.sourceCalendarNode]?.props?.selectedDate || dateText;
    } catch { /* The reviewed date text remains the fallback. */ }
  }
  const combinedNameNodeIds = new Set(profile.nameNodes.length === 1 && names.length === 2 ? profile.nameNodes : []);
  const weddingDate = parseReviewedWeddingDate(dateText);
  if (weddingDate) for (const node of nodes) {
    const raw = (node.defaultText || '').trim();
    // Exact repeats of the reviewed date are aliases. Story sentences and different event dates remain unresolved.
    if (/^\d{1,2}[./-]\d{1,2}[./-]\d{4}$/.test(raw) && parseReviewedWeddingDate(raw) === weddingDate) dateNodeIds.add(node.nodeId);
  }
  return { bride, groom, weddingDate, nameBindings, dateNodeIds, dateParts, combinedNameNodeIds, brideFirst: Boolean(profile.brideFirst) };
}

export function scanCineLoveNodes(doc: Document): CineLoveNodeMeta[] {
  applySourceTemplate(doc);
  const seen = new Set<string>();
  const nodes: CineLoveNodeMeta[] = [];

  const allElements = Array.from(doc.querySelectorAll<HTMLElement>('[data-node-id]'));
  for (const el of allElements) {
    const nodeId = el.getAttribute('data-node-id');
    if (!nodeId || seen.has(nodeId)) continue;
    seen.add(nodeId);

    const {
      outerEl,
      componentEl,
      textEditableEl,
      photoBgEl,
      calendarBoxEl,
      mapContainerEl,
      qrBoxEl,
    } = getNodeElements(doc, nodeId);
    if (!outerEl || !componentEl) continue;

    // Lưu snapshot style gốc trước khi làm bất kỳ thao tác nào
    snapshotOriginalElementState(outerEl, textEditableEl, photoBgEl, calendarBoxEl);

    const top = parseFloat(outerEl.style.top || '0') || 0;
    const left = parseFloat(outerEl.style.left || '0') || 0;
    const rawStyleWidth = outerEl.style.width || '';
    const width =
      rawStyleWidth.endsWith('px') && parseFloat(rawStyleWidth) > 0
        ? parseFloat(rawStyleWidth)
        : outerEl.offsetWidth || 120;
    const rawStyleHeight = outerEl.style.height || '';
    const height =
      rawStyleHeight.endsWith('px') && parseFloat(rawStyleHeight) > 0
        ? parseFloat(rawStyleHeight)
        : outerEl.offsetHeight || 40;

    let type: CineLoveNodeType = 'other';
    let label = `Mục ${nodeId.slice(-4)}`;

    if (
      componentEl.classList.contains('animated-envelope-component') ||
      outerEl.querySelector('.animated-envelope-component')
    ) {
      type = 'envelope';
      label = 'Phong bì mở thiệp';
    } else if (qrBoxEl) {
      type = 'qrgift';
      label = '🎁 Hộp quà mừng cưới (QR Cô Dâu & Chú Rể)';
    } else if (mapContainerEl) {
      type = 'map';
      label = '📍 Bản đồ chỉ đường Google Maps';
    } else if (calendarBoxEl) {
      type = 'calendar';
      label = '📅 Lịch tháng & Ngày cưới trái tim';
    } else if (outerEl.querySelector('.countdown.componentBOX')) {
      type = 'countdown'; label = 'Đếm ngược của mẫu';
    } else if (outerEl.querySelector('video')) {
      type = 'video'; label = 'Video nền của mẫu';
    } else if (textEditableEl || componentEl.classList.contains('text-box-component')) {
      type = 'text';
      if (textEditableEl) {
        textEditableEl.removeAttribute('disabled');
        textEditableEl.style.pointerEvents = 'auto';
      }
      const rawText = (textEditableEl || componentEl).innerText?.replace(/\s+/g, ' ').trim() || '';
      label = rawText ? (rawText.length > 34 ? `${rawText.slice(0, 34)}...` : rawText) : 'Dòng chữ';
    } else if (photoBgEl || outerEl.querySelector('.photo-component')) {
      type = 'photo';
      label =
        outerEl.getAttribute('data-cl-qr-label') ||
        `Ảnh cưới (${Math.round(width)}×${Math.round(height)})`;
    } else if (outerEl.querySelector('form, input, textarea, select')) {
      type = 'rsvp';
      label = 'Biểu mẫu xác nhận tham dự (RSVP)';
    } else if (outerEl.querySelector('.material-component')) {
      outerEl.style.pointerEvents = 'none';
    }

    const meta: CineLoveNodeMeta = {
      nodeId,
      type,
      label,
      top: Math.round(top),
      left: Math.round(left),
      width: Math.round(width),
      height: Math.round(height),
    };

    if (type === 'text' && textEditableEl) {
      const computed = doc.defaultView?.getComputedStyle(textEditableEl);
      meta.defaultText = textEditableEl.getAttribute('data-cl-orig-text') ?? textEditableEl.innerText ?? '';
      meta.defaultColor = rgbToHex(textEditableEl.style.color || computed?.color || '#1f2937');
      meta.defaultFontSize = textEditableEl.style.fontSize || computed?.fontSize || '16px';
      meta.defaultFontFamily =
        (textEditableEl.style.fontFamily || computed?.fontFamily || 'sans-serif').replace(
          /['"]/g,
          ''
        );
      meta.defaultFontWeight = textEditableEl.style.fontWeight || computed?.fontWeight || '400';
      meta.defaultTextAlign = textEditableEl.style.textAlign || computed?.textAlign || 'center';
      meta.defaultLetterSpacing =
        textEditableEl.style.letterSpacing || computed?.letterSpacing || '0em';
      meta.defaultLineHeight = textEditableEl.style.lineHeight || computed?.lineHeight || '1.4';
    }

    if (type === 'photo' && photoBgEl) {
      const computed = doc.defaultView?.getComputedStyle(photoBgEl);
      meta.defaultImageUrl = extractUrlFromBgImage(
        photoBgEl.style.backgroundImage || computed?.backgroundImage
      );
      meta.defaultBgPosition =
        photoBgEl.style.backgroundPosition || computed?.backgroundPosition || '50% 50%';
      meta.defaultBgSize = outerEl.hasAttribute('data-cl-qr-photo')
        ? 'contain'
        : photoBgEl.style.backgroundSize || computed?.backgroundSize || 'cover';
    }

    if (type === 'calendar' && calendarBoxEl) {
      // Annotate source cells without rebuilding the original calendar artwork.
      annotateSourceCalendar(calendarBoxEl);
      const calMeta = extractCalendarMetadata(calendarBoxEl);
      meta.defaultCalendarMonth = calMeta.month;
      meta.defaultCalendarYear = calMeta.year;
      meta.defaultCalendarDays = calMeta.days;
      meta.defaultHeartImgSrc = calMeta.heartSrc;
      meta.defaultColor = rgbToHex(calendarBoxEl.style.color || '#000000');
      meta.defaultFontSize = calendarBoxEl.style.fontSize || '14px';
    }

    if (type === 'map' && mapContainerEl) {
      const source = mapContainerEl.querySelector<HTMLIFrameElement>('iframe')?.src || mapContainerEl.querySelector<HTMLAnchorElement>('a[href]')?.href || '';
      meta.defaultMapUrl = source;
      meta.defaultMapQuery = mapContainerEl.getAttribute('data-address') || '';
    }
    if(type === 'countdown') {
      const props=getSourceTemplate(doc)?.nodes[nodeId]?.props;
      meta.defaultCountdownDate=typeof props?.selectedDate === 'string' ? props.selectedDate : undefined;
      meta.defaultCountdownTime=typeof props?.selectedTime === 'string' ? props.selectedTime : undefined;
      const box=outerEl.querySelector<HTMLElement>('.countdown');
      meta.defaultColor=rgbToHex(box?.style.color || '#000000');meta.defaultFontSize=box?.style.fontSize;
    }
    if(type === 'video') meta.defaultVideoUrl=outerEl.querySelector<HTMLVideoElement>('video')?.getAttribute('src') || undefined;

    if (type !== 'other') {
      const original = originalNodeMetadata.get(outerEl);
      if (!original) originalNodeMetadata.set(outerEl, { ...meta });
      nodes.push(original ? { ...original } : meta);
    }
  }

  const sorted = nodes.sort((a, b) => a.top - b.top || a.left - b.left);
  const reviewed = readReviewedEditorSource(doc, sorted);
  const enriched = enrichNodesWithSemanticBindings(sorted, reviewed);
  if (reviewed) reviewedSources.set(enriched, reviewed);
  return enriched;
}

/**
 * Tự động phân tích ngữ nghĩa & gán `fieldBinding` + `photoSlotIndex` + `sectionLabel` cho toàn bộ node trên mẫu thiệp.
 * Đây là nền tảng cho Binding Engine (Một giá trị -> Nhiều vị trí) và thanh Image Slot Strip.
 */
function enrichNodesWithSemanticBindings(sortedNodes: CineLoveNodeMeta[], reviewed?: ReviewedEditorSource): CineLoveNodeMeta[] {
  const maxTop = Math.max(...sortedNodes.map((n) => n.top), 1000);

  let photoCounter = 0;
  let foundVenueName = false;

  for (const node of sortedNodes) {
    const ratio = node.top / maxTop;
    node.sectionLabel =
      ratio <= 0.22
        ? 'Trang bìa · Mở đầu'
        : ratio <= 0.52
        ? 'Thông tin Lễ & Gia đình'
        : ratio <= 0.8
        ? 'Album giữa thiệp'
        : 'Cuối thiệp · Lời cảm ơn';

    if (node.type === 'photo') {
      photoCounter += 1;
      node.photoSlotIndex = photoCounter;
      if (!node.label.startsWith('📱 Ảnh mã QR')) {
        node.label =
          photoCounter === 1
            ? 'Ảnh bìa'
            : `Ảnh ${String(photoCounter).padStart(2, '0')}`;
      }
      continue;
    }

    if (node.type === 'calendar') {
      node.fieldBinding = 'calendar';
      node.bindingOrigin = 'structure';
      continue;
    }
    if(node.type === 'countdown'){node.fieldBinding='countdown';node.bindingOrigin='structure';continue;}

    if (node.type === 'map') {
      node.fieldBinding = 'map';
      node.bindingOrigin = 'structure';
      continue;
    }

    if (node.type === 'text') {
      const raw = (node.defaultText || '').replace(/\s+/g, ' ').trim();
      const lower = raw.toLowerCase();

      const reviewedNameBinding = reviewed?.nameBindings.get(node.nodeId);
      if (reviewedNameBinding) {
        node.fieldBinding = reviewedNameBinding;
        node.bindingOrigin = 'reviewed';
        continue;
      }
      if (reviewed?.dateNodeIds.has(node.nodeId)) {
        node.fieldBinding = 'weddingDate'; node.bindingOrigin = 'reviewed'; node.datePart = reviewed.dateParts.get(node.nodeId); continue;
      }

      // 1. Kiểm tra dòng chữ chỉ chứa Thứ trong tuần (Trường dẫn xuất từ weddingDate)
      if (
        /^(vào\s+)?(thứ\s+(hai|ba|tư|năm|sáu|bảy|2|3|4|5|6|7)|chủ\s*nhật|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i.test(
          raw
        )
      ) {
        node.suggestedFieldBinding = 'dayOfWeek';
        node.bindingOrigin = 'candidate';
        continue;
      }

      // 2. Kiểm tra dòng chữ chứa Ngày cưới (DD.MM.YYYY, DD/MM/YYYY, DD MAY YYYY, Ngày DD tháng MM năm YYYY)
      if (
        /\b\d{1,2}[./-]\d{1,2}[./-]20\d{2}\b/.test(raw) ||
        /\b\d{1,2}\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s+20\d{2}\b/i.test(
          raw
        ) ||
        /\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s+\d{1,2},?\s+20\d{2}\b/i.test(
          raw
        ) ||
        /ngày\s+\d{1,2}\s+tháng\s+\d{1,2}(\s+năm\s+20\d{2})?/i.test(raw)
      ) {
        if (reviewed?.dateNodeIds.has(node.nodeId)) { node.fieldBinding = 'weddingDate'; node.bindingOrigin = 'reviewed'; }
        else { node.suggestedFieldBinding = 'weddingDate'; node.bindingOrigin = 'candidate'; }
        continue;
      }

      // 3. Kiểm tra dòng chữ chứa Giờ sự kiện (10:30, 11h30, 18:00...)
      if (
        (/\b\d{1,2}[:h]\d{2}\b/i.test(raw) && raw.length <= 48) ||
        /^(vào\s+lúc|đón\s+khách|khai\s+tiệc)\s*[:-]?\s*\d{1,2}/i.test(raw)
      ) {
        node.suggestedFieldBinding = /khai\s+tiệc|tiệc/iu.test(raw) ? 'receptionTime' : 'ceremonyTime';
        node.bindingOrigin = 'candidate';
        continue;
      }

      // 4. Kiểm tra Địa điểm / Địa chỉ tiệc cưới
      if (isLikelyAddressOrMapNode(raw, node.label) && raw.length > 8) {
        if (
          !foundVenueName &&
          (lower.includes('palace') ||
            lower.includes('center') ||
            lower.includes('hotel') ||
            lower.includes('trung tâm') ||
            lower.includes('nhà hàng') ||
            lower.includes('sảnh'))
        ) {
          foundVenueName = true;
          node.suggestedFieldBinding = 'venueName';
          node.bindingOrigin = 'candidate';
        } else {
          node.suggestedFieldBinding = 'venueAddress';
          node.bindingOrigin = 'candidate';
        }
      }
    }
  }

  return sortedNodes;
}

/**
 * Trích xuất dữ liệu gốc ban đầu (`sharedData`) từ các node vừa quét trên mẫu thiệp (nếu người dùng chưa sửa)
 */
export function extractInitialSharedDataFromNodes(
  nodes: CineLoveNodeMeta[],
  fallback: CineLoveSharedData
): CineLoveSharedData {
  const result: CineLoveSharedData = {
    ...fallback,
    events: fallback.events ? [...fallback.events] : [],
  };

  const groomNode = nodes.find((n) => n.fieldBinding === 'groomName' && n.defaultText?.trim());
  const brideNode = nodes.find((n) => n.fieldBinding === 'brideName' && n.defaultText?.trim());
  if (groomNode?.defaultText) {
    result.groomName = groomNode.defaultText.replace(/\s+/g, ' ').trim();
  }
  if (brideNode?.defaultText) {
    result.brideName = brideNode.defaultText.replace(/\s+/g, ' ').trim();
  }

  const reviewed = reviewedSources.get(nodes);
  if (reviewed?.groom) result.groomName = reviewed.groom;
  if (reviewed?.bride) result.brideName = reviewed.bride;
  if (reviewed?.weddingDate) {
    result.weddingDate = reviewed.weddingDate;
  } else {
    // A written ceremony date outranks an unrelated decorative month calendar.
    const dateNode = nodes.find(node => node.fieldBinding === 'weddingDate' && parseReviewedWeddingDate(node.defaultText || ''));
    const parsed = parseReviewedWeddingDate(dateNode?.defaultText || '');
    if (parsed) result.weddingDate = parsed;
  }

  const venueNode = nodes.find((n) => n.fieldBinding === 'venueName' && n.defaultText?.trim());
  const addrNode = nodes.find((n) => n.fieldBinding === 'venueAddress' && n.defaultText?.trim());
  if (venueNode?.defaultText) {
    result.venueName = venueNode.defaultText.replace(/\s+/g, ' ').trim();
  }
  if (addrNode?.defaultText) {
    result.venueAddress = addrNode.defaultText.replace(/\s+/g, ' ').trim();
  }

  return result;
}

/** Canvas edits update the same semantic document as forms; detached text stays local. */
export function sharedDataFromNodeEdit(nodes: CineLoveNodeMeta[], nodeId: string, override: CineLoveNodeOverride, shared: CineLoveSharedData): Partial<CineLoveSharedData> | null {
  if (override.binding === null || override.text === undefined) return null;
  const reviewed = reviewedSources.get(nodes);
  if (reviewed?.combinedNameNodeIds.has(nodeId)) {
    const names = override.text.split(/\s*(?:&|\+)\s*/);
    if (names.length !== 2) return null;
    return { brideName: names[reviewed.brideFirst ? 0 : 1].trim(), groomName: names[reviewed.brideFirst ? 1 : 0].trim() };
  }
  const meta = nodes.find(node => node.nodeId === nodeId);
  const binding = override.binding ?? meta?.fieldBinding;
  if (!binding) return null;
  if (binding === 'weddingDate') {
    let date = parseReviewedWeddingDate(override.text);
    if (meta?.datePart) {
      const current = eventBoundSharedData(shared, override.eventId).weddingDate.split('-');
      const match = override.text.match(/\d+/g);
      if (current.length === 3 && match?.length === 1) {
        const index = meta.datePart === 'year' ? 0 : meta.datePart === 'month' ? 1 : 2;
        current[index] = match[0].padStart(index === 0 ? 4 : 2, '0');
        const proposed = current.join('-'); if (isWeddingDate(proposed)) date = proposed;
      }
    }
    if (date && override.eventId) return { events: shared.events.map(event => event.id === override.eventId ? { ...event, date, syncWithMainDate: false } : event) };
    return date ? { weddingDate: date, events: synchronizeEventDates(shared.events || [], date) } : null;
  }
  if (binding === 'ceremonyTime' || binding === 'receptionTime') {
    const match = override.text.match(/\b([01]?\d|2[0-3])\s*(?::|h|giờ)\s*([0-5]\d)\b/iu);
    if (!match) return null;
    const time = `${match[1].padStart(2, '0')}:${match[2]}`;
    return override.eventId ? { events: shared.events.map(event => event.id === override.eventId ? { ...event, time } : event) } : { [binding]: time };
  }
  if (override.eventId && (binding === 'venueName' || binding === 'venueAddress')) return {
    events: shared.events.map(event => event.id === override.eventId ? { ...event, [binding === 'venueName' ? 'venue' : 'address']: override.text! } : event),
  };
  if (binding === 'brideName' || binding === 'groomName') return { [binding]: sourceNameRole(override.text)?.name || override.text };
  if (['venueName', 'venueAddress', 'ceremonyTime', 'receptionTime', 'brideShortName', 'groomShortName', 'brideFatherName', 'brideMotherName', 'groomFatherName', 'groomMotherName', 'invitationText', 'loveStory'].includes(binding)) return { [binding]: override.text };
  return null;
}

/**
 * Định dạng thông minh văn bản của một node dựa trên `fieldBinding` và `sharedData`
 * Giữ nguyên kiểu chữ hoa/thường và định dạng ngày (`23 MAY 2026`, `23.05.2026`, `23/05/2026`, `Ngày 23 tháng 05...`) của mẫu gốc!
 */
export function formatBoundTextForNode(
  originalText: string,
  binding: CineLoveFieldBinding,
  sharedData: CineLoveSharedData
): string {
  if (binding === 'lunarDate') return weddingLunarLabel(sharedData.weddingDate) || originalText;
  const orig = originalText || '';
  const isAllUpper =
    orig.length > 2 && orig === orig.toUpperCase() && orig !== orig.toLowerCase();
  const derived = deriveWeddingDateFields(
    sharedData.weddingDate,
    sharedData.ceremonyTime
  );

  switch (binding) {
    case 'brideShortName': case 'groomShortName': case 'brideFatherName': case 'brideMotherName': case 'groomFatherName': case 'groomMotherName': case 'invitationText': case 'loveStory':
      return sharedData[binding] || '';
    case 'groomName':
      return (sourceNameRole(orig)?.prefix || '') + (isAllUpper ? sharedData.groomName.toUpperCase() : sharedData.groomName);

    case 'brideName':
      return (sourceNameRole(orig)?.prefix || '') + (isAllUpper ? sharedData.brideName.toUpperCase() : sharedData.brideName);

    case 'dayOfWeek': {
      if (/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i.test(orig)) {
        return isAllUpper ? derived.dayOfWeekEn.toUpperCase() : derived.dayOfWeekEn;
      }
      const prefixMatch = orig.match(/^(vào\s+)/i);
      const prefix = prefixMatch ? prefixMatch[1] : '';
      const val = `${prefix}${derived.dayOfWeekVi}`;
      return isAllUpper ? val.toUpperCase() : val;
    }

    case 'weddingDate': {
      let next = orig;
      // 1. Nếu có kèm Thứ trong cùng dòng chữ ngày, tự động đồng bộ luôn Thứ!
      next = next.replace(
        /(thứ\s+(?:hai|ba|tư|năm|sáu|bảy|2|3|4|5|6|7)|chủ\s*nhật)/gi,
        (m) => (m === m.toUpperCase() ? derived.dayOfWeekUpperVi : derived.dayOfWeekVi)
      );
      next = next.replace(
        /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
        (m) => (m === m.toUpperCase() ? derived.dayOfWeekEn.toUpperCase() : derived.dayOfWeekEn)
      );

      // 2. Nếu có định dạng Tiếng Việt: "Ngày 23 tháng 05 năm 2026"
      if (/ngày\s+\d{1,2}\s+tháng\s+\d{1,2}/i.test(next)) {
        next = next.replace(
          /ngày\s+\d{1,2}\s+tháng\s+\d{1,2}(\s+năm\s+20\d{2})?/gi,
          (m) => {
            const hasYear = /năm/i.test(m);
            const rep = hasYear
              ? `Ngày ${derived.dayPadded} tháng ${derived.monthPadded} năm ${derived.year}`
              : `Ngày ${derived.dayPadded} tháng ${derived.monthPadded}`;
            return m === m.toUpperCase() ? rep.toUpperCase() : rep;
          }
        );
        return next;
      }

      // 3. Nếu có định dạng Tiếng Anh trên bìa: "23 MAY 2026" hoặc "23 JUNE 2026"
      if (
        /\b\d{1,2}\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s+20\d{2}\b/i.test(
          next
        )
      ) {
        return next.replace(
          /\b\d{1,2}\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s+20\d{2}\b/gi,
          derived.enCoverFormat
        );
      }

      // 4. Nếu có định dạng "MAY 23, 2026"
      if (
        /\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s+\d{1,2},?\s+20\d{2}\b/i.test(
          next
        )
      ) {
        return next.replace(
          /\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s+\d{1,2},?\s+20\d{2}\b/gi,
          `${derived.monthShortEn} ${derived.dayPadded}, ${derived.year}`
        );
      }

      // 5. Định dạng số có dấu phân cách: DD.MM.YYYY, DD/MM/YYYY, DD-MM-YYYY
      if (/\b\d{1,2}([./-])\d{1,2}\1(20\d{2})\b/.test(next)) {
        return next.replace(/\b\d{1,2}([./-])\d{1,2}\1(20\d{2})\b/g, (_m, sep) => {
          return `${derived.dayPadded}${sep}${derived.monthPadded}${sep}${derived.year}`;
        });
      }

      return derived.dotFormat;
    }

    case 'ceremonyTime': {
      const targetTime = sharedData.ceremonyTime;
      if (/\b\d{1,2}[:h]\d{2}\b/i.test(orig)) {
        return orig.replace(/\b\d{1,2}[:h]\d{2}\b/i, targetTime);
      }
      return targetTime;
    }

    case 'receptionTime': {
      const targetTime = sharedData.receptionTime;
      if (/\b\d{1,2}[:h]\d{2}\b/i.test(orig)) {
        return orig.replace(/\b\d{1,2}[:h]\d{2}\b/i, targetTime);
      }
      return targetTime;
    }

    case 'venueName':
      return isAllUpper ? sharedData.venueName.toUpperCase() : sharedData.venueName;

    case 'venueAddress':
      return sharedData.venueAddress;

    default:
      return orig;
  }
}

/**
 * BINDING ENGINE: Đồng bộ dữ liệu từ `sharedData` (Single Source of Truth) sang toàn bộ các node liên kết trên thiệp!
 * Chỉ với 1 thao tác sửa Tên Cô Dâu/Chú Rể, Ngày cưới, Giờ hoặc Địa điểm:
 * -> Bìa thiệp, Thân thiệp, Lịch tháng (khoanh trái tim), Thứ trong tuần, Giờ tiệc và Bản đồ tự động cập nhật đồng loạt.
 */
export function synchronizeSharedDataToOverrides(
  nodes: CineLoveNodeMeta[],
  currentOverrides: Record<string, CineLoveNodeOverride>,
  sharedData: CineLoveSharedData,
  fieldsToSync?: CineLoveFieldBinding[]
): Record<string, CineLoveNodeOverride> {
  const nextOverrides: Record<string, CineLoveNodeOverride> = { ...currentOverrides };
  const derived = deriveWeddingDateFields(
    sharedData.weddingDate,
    sharedData.ceremonyTime
  );
  const shouldSyncField = (f?: CineLoveFieldBinding, eventLinked = false) => {
    if (!f) return false;
    if (fieldsToSync && !fieldsToSync.includes(f) && !(f === 'lunarDate' && fieldsToSync.includes('weddingDate'))) return false;
    if (
      (f === 'weddingDate' || f === 'dayOfWeek' || f === 'lunarDate' || f === 'calendar') &&
      sharedData.syncDateEverywhere === false && !eventLinked
    ) {
      return false;
    }
    return true;
  };

  const reviewed = reviewedSources.get(nodes);
  for (const node of nodes) {
    if (reviewed?.combinedNameNodeIds.has(node.nodeId) && nextOverrides[node.nodeId]?.binding !== null) {
      const parts = (nextOverrides[node.nodeId]?.text ?? node.defaultText ?? '').split(/(\s*(?:&|\+)\s*)/);
      let changed = false;
      if (parts.length === 3) {
        for (const [binding, next] of [['brideName', sharedData.brideName], ['groomName', sharedData.groomName]] as const) {
          if (!fieldsToSync || fieldsToSync.includes(binding)) {
            const index = (binding === 'brideName') === reviewed.brideFirst ? 0 : 2;
            parts[index] = next;
            changed = true;
          }
        }
      }
      if (changed) nextOverrides[node.nodeId] = { ...nextOverrides[node.nodeId], nodeId: node.nodeId, type: 'text', text: parts.join('') };
      continue;
    }
    const binding = nextOverrides[node.nodeId]?.binding === undefined ? node.fieldBinding : nextOverrides[node.nodeId]?.binding || undefined;
    const eventLinked = Boolean(nextOverrides[node.nodeId]?.eventId);
    if (eventLinked && !sharedData.events.some(event => event.id === nextOverrides[node.nodeId]?.eventId)) continue;
    if (!shouldSyncField(binding, eventLinked)) continue;
    const scopedShared = eventBoundSharedData(sharedData, nextOverrides[node.nodeId]?.eventId);
    const scopedDate = eventLinked ? deriveWeddingDateFields(scopedShared.weddingDate, scopedShared.ceremonyTime) : derived;
    if (binding && ['weddingDate', 'dayOfWeek', 'lunarDate', 'calendar'].includes(binding) && !scopedDate.valid) continue;

    const existing = nextOverrides[node.nodeId] || {
      nodeId: node.nodeId,
      type: node.type,
    };
    if(node.type === 'countdown' && binding === 'countdown') {
      if(sharedData.syncCountdown === false) {
        const restored={...existing};delete restored.countdownTargetIso;delete restored.bindingError;
        if(Object.keys(restored).every(key=>key==='nodeId'||key==='type'))delete nextOverrides[node.nodeId];else nextOverrides[node.nodeId]=restored;
      } else {
        const event=selectedWeddingEvent(sharedData);
        const instant=event && weddingEventInstant(event);
        nextOverrides[node.nodeId]={...existing,countdownTargetIso:instant?instant.toISOString():'',bindingError:instant?undefined:event&&isWeddingDate(event.date)?'invalid-time':'invalid-date'};
      }
      continue;
    }

    if (node.type === 'calendar' && binding === 'calendar') {
      nextOverrides[node.nodeId] = {
        ...existing,
        type: 'calendar',
        calendarMonth: scopedDate.month,
        calendarYear: scopedDate.year,
        calendarDays: [scopedDate.day],
      };
      continue;
    }

    if (node.type === 'map' && binding === 'map') {
      nextOverrides[node.nodeId] = {
        ...existing,
        type: 'map',
        mapUrl: scopedShared.mapUrl,
        mapQuery: `${scopedShared.venueName}, ${scopedShared.venueAddress}`.replace(/^,\s*|,\s*$/g, ''),
      };
      continue;
    }

    if (node.type === 'text' && binding) {
      const baseText = node.defaultText || existing.text || '';
      const formatted = binding === 'weddingDate' && node.datePart && isWeddingDate(scopedShared.weddingDate)
        ? baseText.replace(/\d+/, previous => {
          const parts = scopedShared.weddingDate.split('-'); const value = parts[node.datePart === 'year' ? 0 : node.datePart === 'month' ? 1 : 2];
          return node.datePart === 'year' || previous.length === 2 ? value : String(Number(value));
        })
        : formatBoundTextForNode(baseText, binding, scopedShared);
      const updatedNode: CineLoveNodeOverride = {
        ...existing,
        type: 'text',
        text: formatted,
        bindingError: undefined,
      };
      if (binding === 'venueName' || binding === 'venueAddress') {
        updatedNode.mapUrl = scopedShared.mapUrl;
        updatedNode.mapQuery = `${scopedShared.venueName}, ${scopedShared.venueAddress}`.replace(
          /^,\s*|,\s*$/g,
          ''
        );
      }
      nextOverrides[node.nodeId] = updatedNode;
    }
  }

  return nextOverrides;
}

let activeAutoScrollId: number | null = null;
let activeAutoScrollDoc: Document | null = null;
let activeAutoScrollTimer: number | null = null;
let activeAutoScrollCleanup: (() => void) | null = null;

export function stopCineLoveSlowAutoScroll(doc?: Document): void {
  if (doc && activeAutoScrollDoc && doc !== activeAutoScrollDoc) return;
  activeAutoScrollCleanup?.(); activeAutoScrollCleanup = null;
  if (activeAutoScrollTimer !== null) {
    window.clearTimeout(activeAutoScrollTimer);
    activeAutoScrollTimer = null;
  }
  if (activeAutoScrollId !== null) {
    cancelAnimationFrame(activeAutoScrollId);
    activeAutoScrollId = null;
  }
  const targetDoc = doc || activeAutoScrollDoc;
  if (targetDoc) {
    targetDoc.documentElement.style.scrollBehavior = '';
  }
  activeAutoScrollDoc = null;
}

/**
 * Tự động cuộn trang thiệp xuống với tốc độ chậm, êm đềm (42px/giây) khi người xem mở phong bì thư.
 * Tự động dừng ngay lập tức khi người xem tương tác (chạm màn hình, lăn chuột, bấm phím) để trao quyền kiểm soát 100%.
 */
export function startCineLoveSlowAutoScroll(
  doc: Document,
  speedPxPerSec = 42,
  delayMs = 0,
  onStop?: () => void
): () => void {
  if (!doc) return () => {};
  stopCineLoveSlowAutoScroll();

  const targetWin = doc.defaultView || window;
  let isRunning = true;
  let cancelOpeningWait = () => {};
  let lastTime = performance.now();

  const getScrollRoot = () => {
    return (
      doc.getElementById('root-page-container') ||
      doc.querySelector<HTMLElement>('[data-autoscroll-root]') ||
      doc.scrollingElement ||
      doc.documentElement
    );
  };

  const handleUserInteract = () => {
    if (!isRunning) return;
    cleanup();
    onStop?.();
  };

  const cleanup = () => {
    if (!isRunning) return;
    isRunning = false;
    cancelOpeningWait();
    if (activeAutoScrollTimer !== null) {
      window.clearTimeout(activeAutoScrollTimer);
      activeAutoScrollTimer = null;
    }
    if (activeAutoScrollId !== null) {
      cancelAnimationFrame(activeAutoScrollId);
      activeAutoScrollId = null;
    }
    activeAutoScrollDoc = null;
    activeAutoScrollCleanup = null;
    targetWin.removeEventListener('wheel', handleUserInteract);
    targetWin.removeEventListener('touchstart', handleUserInteract);
    targetWin.removeEventListener('mousedown', handleUserInteract);
    targetWin.removeEventListener('keydown', handleUserInteract);
  };

  targetWin.addEventListener('wheel', handleUserInteract, { passive: true });
  targetWin.addEventListener('touchstart', handleUserInteract, { passive: true });
  targetWin.addEventListener('mousedown', handleUserInteract, { passive: true });
  targetWin.addEventListener('keydown', handleUserInteract, { passive: true });

  activeAutoScrollDoc = doc;
  activeAutoScrollCleanup = cleanup;

  const startAnimation = () => {
    if (!isRunning) return;
    lastTime = performance.now();

    const step = (now: number) => {
      if (!isRunning) return;
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      const scrollRoot = getScrollRoot();
      if (scrollRoot && scrollRoot !== doc.documentElement && scrollRoot !== doc.body) {
        const maxScroll = scrollRoot.scrollHeight - scrollRoot.clientHeight;
        if (scrollRoot.scrollTop >= maxScroll - 4) {
          cleanup();
          onStop?.();
          return;
        }
        scrollRoot.scrollTop += speedPxPerSec * delta;
      } else {
        const currentY = targetWin.scrollY || doc.documentElement.scrollTop;
        const maxScroll = doc.documentElement.scrollHeight - targetWin.innerHeight;
        if (currentY >= maxScroll - 4) {
          cleanup();
          onStop?.();
          return;
        }
        targetWin.scrollBy(0, speedPxPerSec * delta);
      }

      activeAutoScrollId = requestAnimationFrame(step);
    };

    activeAutoScrollId = requestAnimationFrame(step);
  };

  // Tự động cuộn xuống luôn ngay lập tức khi mở thiệp (delayMs mặc định = 0)
  cancelOpeningWait = waitForSourceOpeningComplete(doc, () => {
    if (!isRunning) return;
    if (delayMs <= 0) startAnimation();
    else activeAutoScrollTimer = window.setTimeout(startAnimation, delayMs);
  });
  return cleanup;
}

const ATMOSPHERIC_CONTAINER_ID = 'cinelove-atmospheric-effects';

/**
 * Hiệu ứng khí quyển rơi lãng mạn (Cánh hoa đào, Tim hồng, Ánh sao lấp lánh) chuẩn CineLove
 */
export function injectCineLoveAtmosphericEffects(
  doc: Document,
  effect: 'hearts' | 'petals' | 'sparkles' | 'none' = 'none'
): void {
  if (!doc) return;
  const existing = doc.getElementById(ATMOSPHERIC_CONTAINER_ID);
  if (effect === 'none') {
    if (existing) existing.remove();
    return;
  }

  let container = existing;
  if (!container) {
    container = doc.createElement('div');
    container.id = ATMOSPHERIC_CONTAINER_ID;
    container.setAttribute('aria-hidden', 'true');
    container.style.cssText = `
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      overflow: hidden;
      z-index: 99998;
    `;
    (doc.body || doc.documentElement).appendChild(container);
  }

  container.innerHTML = '';
  const count = 18;
  const particleChars: Record<'hearts' | 'petals' | 'sparkles', string[]> = {
    hearts: ['💕', '💖', '💗', '🤍', '🌸'],
    petals: ['🌸', '🌺', '✨', '🌸', '💮'],
    sparkles: ['✨', '⭐', '🌟', '💫', '✨'],
  };
  const chars = particleChars[effect] || particleChars.hearts;

  for (let i = 0; i < count; i++) {
    const el = doc.createElement('div');
    const char = chars[i % chars.length];
    const left = Math.random() * 95 + 2.5;
    const duration = 6 + Math.random() * 7;
    const delay = Math.random() * 5.5;
    const size = 14 + Math.random() * 12;
    const sway = 24 + Math.random() * 45;
    const rot = 160 + Math.random() * 360;

    el.textContent = char;
    el.style.cssText = `
      position: absolute;
      top: -28px;
      left: ${left}%;
      font-size: ${size}px;
      opacity: 0;
      pointer-events: none;
      user-select: none;
      animation: damNgo_petalFall__CgaEV ${duration}s linear ${delay}s infinite;
      --petal-x: ${sway}px;
      --petal-rot: ${rot}deg;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.12));
    `;
    container.appendChild(el);
  }
}

/**
 * Đóng hoặc mở phong bì / rèm che / photobooth / cửa trượt trong canvas CineLove (hỗ trợ cả 5 mẫu mở màn)
 */
export function toggleCineLoveEnvelope(doc: Document, open: boolean, autoScroll = false): void {
  if (!doc) return;

  setSourceOpening(doc, open);

  if (open) {
    if (autoScroll) {
      startCineLoveSlowAutoScroll(doc, 42, 0);
    }
  } else {
    stopCineLoveSlowAutoScroll(doc);
    scrollCanvasPosition(doc, 'top');
  }

  const scrollRoot = doc.querySelector<HTMLElement>('[data-autoscroll-root]');
  if (scrollRoot) {
    scrollRoot.style.overflowY = 'auto';
  }
}

/**
 * Gắn tương tác 1 chạm mở thiệp và phát nhạc tự động trên tất cả các lớp mở màn CineLove
 */
const openingNotifications = new WeakMap<Document, { notify?: () => void }>();
export function bindCineLoveOpeningInteraction(doc: Document, onOpen?: () => void): void {
  const previous = openingNotifications.get(doc);
  if (previous) { previous.notify = onOpen; return; }
  const state = { notify: onOpen };
  openingNotifications.set(doc, state);
  // Source cover owns gestures/audio/motion. The host only observes completion.
  doc.addEventListener('cl:cover-open', () => state.notify?.());
}

/**
 * Cập nhật iframe bản đồ `.simple-map-container` và gắn nút nổi "📍 Mở Google Maps chỉ đường"
 */
function syncMapContainerElement(
  doc: Document,
  mapContainerEl: HTMLElement,
  override?: CineLoveNodeOverride,
  settings?: CineLovePageSettings
): void {
  const identity = mapContainerEl.closest('[data-node-id]')?.getAttribute('data-node-id')
    || mapContainerEl.querySelector('[data-node-id]')?.getAttribute('data-node-id');
  const sourceAddress = identity ? getSourceTemplate(doc)?.nodes[identity]?.props.address : undefined;
  const explicitMap = override?.mapUrl !== undefined || override?.mapQuery !== undefined;
  const personalizedMap = settings?.sharedData?.personalizedFields?.some(field => ['map', 'venueName', 'venueAddress'].includes(field));
  // No map data in an untouched compatibility source means keep its real map.
  // Explicitly clearing a map is a different action and must not invent a venue.
  if (!explicitMap && !personalizedMap && !settings?.mapUrl?.trim() && !settings?.venueAddress?.replace(/[,\s]/g, '') && !sourceAddress) return;
  const { embedUrl, openUrl, queryLabel } = buildGoogleMapsUrls(
    override?.mapUrl ?? settings?.mapUrl,
    override?.mapQuery ?? settings?.venueAddress ?? (typeof sourceAddress === 'string' ? sourceAddress : undefined)
  );

  const iframe = mapContainerEl.querySelector<HTMLIFrameElement>('iframe');
  if (iframe && iframe.getAttribute('src') !== (embedUrl || 'about:blank')) {
    iframe.setAttribute('src', embedUrl || 'about:blank');
  }

  let openBtn = mapContainerEl.querySelector<HTMLAnchorElement>('[data-cl-open-map-btn]');
  if (!openBtn) {
    openBtn = doc.createElement('a');
    openBtn.setAttribute('data-cl-open-map-btn', '1');
    openBtn.target = '_blank';
    openBtn.rel = 'noopener noreferrer';
    openBtn.style.cssText = `
      position: absolute;
      right: 10px;
      bottom: 10px;
      z-index: 50;
      background: #e11d48;
      color: #ffffff;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 700;
      padding: 6px 12px;
      border-radius: 999px;
      text-decoration: none;
      box-shadow: 0 4px 12px rgba(225, 29, 72, 0.35);
      display: inline-flex;
      align-items: center;
      gap: 4px;
      pointer-events: auto;
    `;
    mapContainerEl.style.position = 'relative';
    mapContainerEl.appendChild(openBtn);
  }
  openBtn.href = openUrl;
  openBtn.hidden = !openUrl;
  openBtn.style.display = openUrl ? 'inline-flex' : 'none';
  const address = mapContainerEl.querySelector<HTMLAnchorElement>('[data-cl-map-address]');
  if (address) { address.href = openUrl; address.textContent = queryLabel + ' ↗'; }
  openBtn.title = `Mở Google Maps: ${queryLabel}`;
  openBtn.textContent = '📍 Mở Google Maps chỉ đường ↗';
}

/**
 * Tạo nút tiện ích nổi (Hộp quà mừng cưới QR & Mở bản đồ nhanh) ở góc dưới thiệp nếu mẫu chưa có sẵn hoặc khi khách xem thiệp
 */
const originalQrDisplays = new WeakMap<HTMLElement, { value: string; priority: string }>();
function syncFloatingGuestWidgets(
  doc: Document,
  settings?: CineLovePageSettings,
  isEditorMode = false,
  designState: Record<string, CineLoveNodeOverride> = {}
): void {
  const existing = doc.getElementById(FLOATING_WIDGETS_ID);
  if (existing) existing.remove();

  const showToolbar = isEditorMode || settings?.showBottomToolbar !== false;

  // Luôn gắn sự kiện click vào mọi .qr-box-component có sẵn trên mẫu thiệp để mở Popup QR Cô Dâu Chú Rể
  const qrBoxes = doc.querySelectorAll<HTMLElement>('.qr-box-component');
  qrBoxes.forEach((box) => {
    if (!originalQrDisplays.has(box)) originalQrDisplays.set(box, { value: box.style.getPropertyValue('display'), priority: box.style.getPropertyPriority('display') });
    const id = box.closest<HTMLElement>('[data-node-id]')?.dataset.nodeId;
    const allowed = (isEditorMode || (settings?.giftEnabled === true && settings.giftConfirmed === true && !!settings.qrBankAccounts.length)) && !(id && designState[id]?.hidden);
    box.hidden = !allowed;
    box.tabIndex = allowed ? 0 : -1; box.setAttribute('role', 'button'); box.setAttribute('aria-haspopup', 'dialog');
    if (!allowed) { box.style.setProperty('display', 'none', 'important'); box.onclick = null; box.onkeydown = null; return; }
    const original = originalQrDisplays.get(box)!;
    if (original.value) box.style.setProperty('display', original.value, original.priority); else box.style.removeProperty('display');
    box.style.cursor = 'pointer';
    box.title = 'Nhấp để mở Hộp quà mừng cưới (Mã QR Cô Dâu & Chú Rể)';
    box.onclick = (ev) => {
      ev.stopPropagation();
      openCineLoveGiftQrModal(doc, settings);
    };
    box.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); box.click(); } };
  });

  // Gắn nút "📅 Thêm vào Lịch" bên dưới Lịch cưới (.calendar.componentBOX) khi bật đồng bộ nút nhắc lịch
  const showAddCal =
    showToolbar &&
    settings?.showAddToCalendarButton !== false &&
    settings?.sharedData?.syncAddToCalendar !== false;
  const calBoxes = doc.querySelectorAll<HTMLElement>('.calendar.componentBOX');
  calBoxes.forEach((calBox) => {
    const existingBtn = calBox.querySelector<HTMLAnchorElement>('[data-cl-add-calendar-btn]');
    if (!showAddCal) {
      if (existingBtn) existingBtn.remove();
      return;
    }

    const gcalUrl = buildGoogleCalendarUrl(settings?.sharedData);
    if (!gcalUrl) { existingBtn?.remove(); return; }
    let btn = existingBtn;
    if (!btn) {
      btn = doc.createElement('a');
      btn.setAttribute('data-cl-add-calendar-btn', '1');
      btn.target = '_blank';
      btn.rel = 'noopener noreferrer';
      btn.style.cssText = `
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        margin: 8px auto 2px;
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(225, 29, 72, 0.92);
        color: #ffffff !important;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 10px;
        font-weight: 700;
        text-decoration: none;
        box-shadow: 0 3px 10px rgba(225, 29, 72, 0.25);
        pointer-events: auto;
      `;
      calBox.appendChild(btn);
    }
    btn.href = gcalUrl;
    btn.textContent = '📅 Thêm ngày cưới vào Lịch';
  });
}

/**
 * Áp dụng trạng thái `designState` (Content/Design Overrides) lên DOM của mẫu CineLove:
 * - TUYỆT ĐỐI KHÔNG ghi đè `top`, `left`, `width`, `height` của các node chưa chỉnh sửa (Ngăn chặn 100% lỗi làm tròn số lẻ gây xuống dòng và đè chữ).
 * - Khôi phục chính xác `data-cl-orig-style` cho các node vừa được Hoàn tác (Undo) hoặc Khôi phục gốc (Reset).
 */
export function applyDesignStateToCanvas(
  doc: Document,
  designState: Record<string, CineLoveNodeOverride>,
  settings?: CineLovePageSettings,
  isEditorMode = false,
  nodesMeta?: CineLoveNodeMeta[],
  onEnvelopeOpen?: () => void
): void {
  if (!doc) return;
  doc.documentElement.dataset.loveaScrollController = 'host';
  designState = resolveEditorDesignImages(designState);
  applySourceTemplate(doc);

  // 1. Khôi phục các phần tử đã từng chỉnh sửa (data-cl-dirty="1") nhưng vừa được Undo / Reset
  const dirtyElements = Array.from(doc.querySelectorAll<HTMLElement>('[data-cl-dirty="1"]'));
  for (const dirtyOuter of dirtyElements) {
    const nodeId =
      dirtyOuter.getAttribute('data-node-id') ||
      dirtyOuter.querySelector<HTMLElement>('[data-node-id]')?.getAttribute('data-node-id');
    if (!nodeId) continue;

    const { outerEl, textEditableEl, photoBgEl, calendarBoxEl } = getNodeElements(doc, nodeId);
    if (!outerEl) continue;

    const origOuterStyle = outerEl.getAttribute('data-cl-orig-style');
    if (origOuterStyle !== null) {
      outerEl.setAttribute('style', origOuterStyle);
    }
    if (textEditableEl) {
      const origTextStyle = textEditableEl.getAttribute('data-cl-orig-style');
      if (origTextStyle !== null) {
        textEditableEl.setAttribute('style', origTextStyle);
      }
      textEditableEl.removeAttribute('disabled');
      textEditableEl.style.pointerEvents = 'auto';
      const origText = textEditableEl.getAttribute('data-cl-orig-text');
      if (origText !== null && doc.activeElement !== textEditableEl) {
        textEditableEl.innerText = origText;
      }
    }
    if (photoBgEl) {
      const origPhotoStyle = photoBgEl.getAttribute('data-cl-orig-style');
      if (origPhotoStyle !== null) {
        photoBgEl.setAttribute('style', origPhotoStyle);
      }
    }
    const video=outerEl.querySelector<HTMLVideoElement>('video');
    if(video?.dataset.loveaVideoOverride==='true' && designState[nodeId]?.videoUrl===undefined){
      const source=originalVideoSources.get(video);
      if(source!=null)video.setAttribute('src',source);else video.removeAttribute('src');
      delete video.dataset.loveaVideoOverride;video.load();
    }
    applyEditorNodeMotion(outerEl);
    const countdown=outerEl.querySelector<HTMLElement>('.countdown.componentBOX');
    if(countdown && originalCountdownStyles.has(countdown)){
      const original=originalCountdownStyles.get(countdown);
      if(original!=null)countdown.setAttribute('style',original);else countdown.removeAttribute('style');
    }

    if (calendarBoxEl) {
      const origCalStyle = calendarBoxEl.getAttribute('data-cl-orig-style');
      if (origCalStyle !== null) {
        calendarBoxEl.setAttribute('style', origCalStyle);
      }
      const original = originalCalendarMarkup.get(calendarBoxEl);
      if (original !== undefined) { calendarBoxEl.innerHTML = original; annotateSourceCalendar(calendarBoxEl); }
    }
    outerEl.removeAttribute('data-cl-dirty');
  }

  // 2. Chỉ áp dụng các thuộc tính thực sự có trong `designState`
  for (const [nodeId, override] of Object.entries(designState || {})) {
    const {
      outerEl,
      componentEl,
      textEditableEl,
      photoBgEl,
      calendarBoxEl,
      mapContainerEl,
    } = getNodeElements(doc, nodeId);
    if (!outerEl || !componentEl) continue;

    snapshotOriginalElementState(outerEl, textEditableEl, photoBgEl, calendarBoxEl);
    const semanticCounter=override.type==='countdown' && Object.keys(override).every(key=>['nodeId','type','binding','eventId','bindingError','countdownTargetIso'].includes(key));
    if(!semanticCounter || override.eventId)outerEl.setAttribute('data-cl-dirty','1');

    if (typeof override.hidden === 'boolean') {
      outerEl.style.display = override.hidden ? 'none' : '';
    }
    // Event visibility is derived; never replace the user's own hidden override.
    if (override.binding !== null && override.eventId && settings?.sharedData?.events.some(event => event.id === override.eventId && event.isVisible === false)) {
      outerEl.style.setProperty('display', 'none', 'important');
    }
    if (typeof override.left === 'number') {
      outerEl.style.left = `${override.left}px`;
    }
    if (typeof override.top === 'number') {
      outerEl.style.top = `${override.top}px`;
    }
    if (typeof override.width === 'number') {
      outerEl.style.width = `${override.width}px`;
      componentEl.style.width = `${override.width}px`;
    }
    if (typeof override.height === 'number') {
      outerEl.style.height = `${override.height}px`;
    }
    if (typeof override.opacity === 'number') {
      outerEl.style.opacity = String(override.opacity);
    }
    applyEditorNodeMotion(outerEl, override.motion);
    const counter=outerEl.querySelector<HTMLElement>('.countdown.componentBOX');
    if(counter && override.countdownTargetIso!==undefined)counter.dataset.loveaCountdownTarget=override.countdownTargetIso;
    if(counter && override.color)counter.style.color=override.color;
    if(counter && override.fontSize)counter.style.fontSize=override.fontSize;
    const video=outerEl.querySelector<HTMLVideoElement>('video');
    if(video && override.videoUrl!==undefined && video.getAttribute('src')!==override.videoUrl){video.src=override.videoUrl;video.dataset.loveaVideoOverride='true';}

    if (textEditableEl) {
      if (override.text !== undefined && doc.activeElement !== textEditableEl) {
        textEditableEl.innerText = override.text;
      }
      if (override.color) textEditableEl.style.color = override.color;
      if (override.fontSize) textEditableEl.style.fontSize = override.fontSize;
      if (override.fontFamily) textEditableEl.style.fontFamily = override.fontFamily;
      if (override.fontWeight) textEditableEl.style.fontWeight = override.fontWeight;
      if (override.textAlign) textEditableEl.style.textAlign = override.textAlign;
      if (override.letterSpacing) textEditableEl.style.letterSpacing = override.letterSpacing;
      if (override.lineHeight) textEditableEl.style.lineHeight = override.lineHeight;

      // Nếu dòng chữ này được gắn link Google Maps hoặc địa chỉ bản đồ
      if (override.mapUrl || override.mapQuery) {
        const { openUrl } = buildGoogleMapsUrls(
          override.mapUrl,
          override.mapQuery,
          override.text || textEditableEl.innerText
        );
        outerEl.setAttribute('data-cl-map-url', openUrl);
        outerEl.title = `Nhấp để mở Google Maps: ${openUrl}`;
      } else {
        outerEl.removeAttribute('data-cl-map-url');
      }
    }

    if (photoBgEl) {
      const isQrPhoto = outerEl.hasAttribute('data-cl-qr-photo');
      if (override.imageUrl) {
        const safeUrl = sanitizeCssImageUrl(override.imageUrl, doc);
        if (safeUrl) {
          photoBgEl.style.backgroundImage = `url("${safeUrl}")`;
          if (isQrPhoto && !override.crop && !override.bgSize) {
            photoBgEl.style.backgroundSize = 'contain';
            photoBgEl.style.backgroundPosition = 'center';
            photoBgEl.style.backgroundRepeat = 'no-repeat';
          }
        }
      }
      if (override.crop) {
        const { bgPosition, bgSize } = cropToBackgroundStyle(override.crop);
        photoBgEl.style.backgroundPosition = bgPosition;
        photoBgEl.style.backgroundSize = bgSize;
      } else {
        if (override.bgPosition) {
          photoBgEl.style.backgroundPosition = override.bgPosition;
        }
        if (override.bgSize) {
          photoBgEl.style.backgroundSize = override.bgSize;
        }
      }
    }

    if (calendarBoxEl) {
      const meta = nodesMeta?.find((m) => m.nodeId === nodeId);
      const currentMeta = extractCalendarMetadata(calendarBoxEl);
      updateCalendarElementDOM(
        calendarBoxEl,
        override.calendarMonth ?? meta?.defaultCalendarMonth ?? currentMeta.month,
        override.calendarYear ?? meta?.defaultCalendarYear ?? currentMeta.year,
        override.calendarDays ?? meta?.defaultCalendarDays ?? currentMeta.days,
        meta?.defaultHeartImgSrc || currentMeta.heartSrc
      );
      if (override.color) calendarBoxEl.style.color = override.color;
      if (override.fontSize) calendarBoxEl.style.fontSize = override.fontSize;
    }

    if (mapContainerEl) {
      syncMapContainerElement(doc, mapContainerEl, override, settings);
    }
  }

  // 3. Đồng bộ tất cả các khung bản đồ `.simple-map-container` trên thiệp (kể cả khi chưa có override riêng)
  doc.querySelectorAll<HTMLElement>('.countdown[data-lovea-countdown-target]').forEach(counter=>{
    const id=counter.closest('[data-node-id]')?.getAttribute('data-node-id');
    if(!id || designState[id]?.countdownTargetIso===undefined)delete counter.dataset.loveaCountdownTarget;
  });
  doc.dispatchEvent(new (doc.defaultView?.CustomEvent || CustomEvent)('cl:countdown-data'));
  const allMaps = Array.from(doc.querySelectorAll<HTMLElement>('.simple-map-container'));
  for (const mapEl of allMaps) {
    const nodeEl = mapEl.closest<HTMLElement>('[data-node-id]');
    const nodeId = nodeEl?.getAttribute('data-node-id');
    const override = nodeId ? designState?.[nodeId] : undefined;
    syncMapContainerElement(doc, mapEl, override, settings);
  }

  // 4. Tự động gắn link Google Maps cho các nút chữ "Maps" / "Chỉ đường" có sẵn trên mẫu thiệp
  const allTextComponents = Array.from(doc.querySelectorAll<HTMLElement>('.text-box-component'));
  for (const textComp of allTextComponents) {
    const nodeId = textComp.getAttribute('data-node-id');
    const override = nodeId ? designState?.[nodeId] : undefined;
    if (override?.mapUrl || override?.mapQuery) continue; // Đã xử lý ở bước 2

    const cleanTxt = (textComp.innerText || '').trim().toLowerCase();
    if (
      cleanTxt === 'maps' ||
      cleanTxt === 'map' ||
      cleanTxt === 'chỉ đường' ||
      cleanTxt === 'xem bản đồ' ||
      cleanTxt === 'bản đồ'
    ) {
      const { openUrl } = buildGoogleMapsUrls(settings?.mapUrl, settings?.venueAddress);
      textComp.setAttribute('data-cl-map-url', openUrl);
      textComp.title = 'Nhấp để mở bản đồ Google Maps';
    }
  }

  // 5. Đồng bộ sự kiện click mở Hộp quà mừng cưới QR Cô Dâu & Chú Rể
  syncFloatingGuestWidgets(doc, settings, isEditorMode, designState);

  // 6. Ở chế độ Xem thử / Khách mời: cho phép click vào bất kỳ phần tử nào có `data-cl-map-url` để mở Google Maps
  if (!isEditorMode) {
    const mapLinks = doc.querySelectorAll<HTMLElement>('[data-cl-map-url]');
    mapLinks.forEach((el) => {
      el.onclick = (ev) => {
        const url = el.getAttribute('data-cl-map-url');
        if (url) {
          ev.stopPropagation();
          window.open(url, '_blank', 'noopener,noreferrer');
        }
      };
    });
  }

  // 7. Chống đè chữ khi có đoạn văn bản dài xuống dòng
  resolveTextVerticalOverlaps(doc);

  // 8. Bơm hiệu ứng khí quyển rơi lãng mạn (Cánh hoa đào, Tim hồng, Ánh sao)
  injectCineLoveAtmosphericEffects(doc, settings?.snowflakeEffect || 'none');

  const sd = settings?.sharedData;
  const v5 = doc.querySelector('[data-v5-cover]');
  const v5Profile = getWeddingCoverV5(getSourceTemplate(doc)?.slug || '');
  const originalSource = readReviewedEditorSource(doc, nodesMeta || []);
  const linkedOverrides = Object.fromEntries(Object.entries(designState).filter(([, node]) => node.binding !== null));
  const editedSource = readReviewedEditorSource(doc, nodesMeta || [], linkedOverrides);
  const explicitFields = new Set(sd?.personalizedFields || []);
  const editedProfileNames = Boolean(v5Profile?.nameNodes.some(id => typeof linkedOverrides[id]?.text === 'string'));
  const editedProfileDate = Boolean(v5Profile && [...(originalSource?.dateNodeIds || [])].some(id => typeof linkedOverrides[id]?.text === 'string'));
  // Unknown defaults never personalize a cover. Reviewed source text survives a fresh draft.
  const bride = explicitFields.has('brideName') ? sd?.brideName : editedProfileNames ? editedSource?.bride : originalSource?.bride;
  const groom = explicitFields.has('groomName') ? sd?.groomName : editedProfileNames ? editedSource?.groom : originalSource?.groom;
  const weddingDate = explicitFields.has('weddingDate') ? sd?.weddingDate : editedProfileDate ? editedSource?.weddingDate : originalSource?.weddingDate;
  const dateLabel = weddingDate?.split('-').reverse().join('/');
  const coverFields = {
    ...(bride ? { bride } : {}),
    ...(groom ? { groom } : {}),
    ...(dateLabel ? { date: dateLabel } : {}),
  };
  if (Object.keys(coverFields).length) {
    const coupleNames = bride && groom ? `${groom} & ${bride}` : undefined;
    syncBespokeEntryCoverNames(doc, { coupleNames, dateLabel });
    doc.dispatchEvent(new (doc.defaultView?.CustomEvent || CustomEvent)('cl:entry-cover-data', { detail: coverFields }));
  }

  if (v5 && v5Profile) {
    const photo = v5Profile.photoNodes.map(id => designState[id]?.imageUrl).find(Boolean);
    v5.dispatchEvent(new CustomEvent('v5:data', { detail: { ...coverFields, photo } }));
    if (isEditorMode || settings?.openingEffect === 'direct') {
      v5.dispatchEvent(new CustomEvent('v5:open', {detail:{immediate:true}}));
    }
  }

  if (!isEditorMode && settings?.openingEffect === 'direct') {
    toggleCineLoveEnvelope(doc, true, false);
  }

  // 9. Gắn tương tác 1 chạm mở thiệp + tự động phát nhạc + cuộn chậm cho tất cả các lớp mở màn
  bindCineLoveOpeningInteraction(doc, () => {
    if (onEnvelopeOpen) {
      onEnvelopeOpen();
    }
  });

  // 10. Đồng bộ bài hát nhạc nền vào thẻ <audio> trong iframe
  if (settings?.audioUrl) {
    try {
      let audioEl = doc.querySelector<HTMLAudioElement>('audio');
      if (!audioEl) {
        audioEl = doc.createElement('audio');
        audioEl.setAttribute('data-cl-user-audio', 'true');
        audioEl.loop = true;
        audioEl.preload = 'metadata';
        (doc.body || doc.documentElement).appendChild(audioEl);
      }
      if (!audioEl.hasAttribute('data-cl-original-audio-src')) audioEl.setAttribute('data-cl-original-audio-src', audioEl.getAttribute('src') || '');
      const audioUrl = resolveEditorImageUrl(settings.audioUrl);
      if (audioEl.src !== audioUrl && !audioEl.src.endsWith(audioUrl)) {
        audioEl.src = audioUrl;
      }
    } catch {}
  } else if (settings?.audioKey === 'template-default') {
    const audio = doc.querySelector<HTMLAudioElement>('audio[data-cl-original-audio-src]');
    if (audio) {
      audio.pause();
      if (audio.hasAttribute('data-cl-user-audio')) audio.remove();
      else {
        const original = audio.getAttribute('data-cl-original-audio-src');
        if (original) audio.setAttribute('src', original); else audio.removeAttribute('src');
        audio.removeAttribute('data-cl-original-audio-src'); audio.load();
      }
    }
  }

  // 11. Kiến trúc Reveal Compositor-only + Lazy Loading Native (Tái tạo trọn vẹn cảm giác video thiệp cưới)
  setupCineLoveCinematicReveals(doc, isEditorMode);
  syncEditorCountdown(doc, settings);
}

/**
 * Đánh dấu viền đỏ và nhãn hướng dẫn thân thiện cho phần tử đang được chọn trên Canvas
 */
export function highlightSelectedNodeOnCanvas(doc: Document, selectedNodeId: string | null): void {
  if (!doc) return;
  const prev = doc.querySelectorAll<HTMLElement>('[data-cinelove-selected="true"]');
  prev.forEach((el) => {
    el.removeAttribute('data-cinelove-selected');
    el.removeAttribute('data-cinelove-hint');
  });

  if (!selectedNodeId) return;
  const {
    componentEl,
    outerEl,
    textEditableEl,
    photoBgEl,
    calendarBoxEl,
    mapContainerEl,
    qrBoxEl,
  } = getNodeElements(doc, selectedNodeId);
  const target = componentEl || outerEl;
  if (target) {
    target.setAttribute('data-cinelove-selected', 'true');
    if (qrBoxEl) {
      target.setAttribute(
        'data-cinelove-hint',
        '🎁 Hộp quà mừng cưới · Nhấp để xem & sửa mã QR Cô Dâu Chú Rể'
      );
    } else if (mapContainerEl) {
      target.setAttribute(
        'data-cinelove-hint',
        '📍 Bản đồ đám cưới · Gắn link Google Maps ở bảng bên phải'
      );
    } else if (textEditableEl) {
      target.setAttribute('data-cinelove-hint', '✏️ Đang chọn chữ · Nhấp đúp để gõ trực tiếp');
    } else if (calendarBoxEl) {
      target.setAttribute(
        'data-cinelove-hint',
        '📅 Đang chọn Lịch cưới · Bấm vào ngày bất kỳ để đổi trái tim'
      );
    } else if (photoBgEl) {
      target.setAttribute('data-cinelove-hint', '🖼️ Đang chọn khung ảnh · Đổi ảnh ở bảng bên phải');
    } else {
      target.setAttribute('data-cinelove-hint', '✨ Đang chọn thành phần thiệp');
    }
  }
}

export function scrollCanvasToNode(doc: Document, nodeId: string): void {
  const { outerEl } = getNodeElements(doc, nodeId);
  if (!outerEl) return;
  outerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

export function scrollCanvasPosition(doc: Document, position: 'top' | 'middle' | 'bottom'): void {
  const scrollRoot =
    doc.querySelector<HTMLElement>('[data-autoscroll-root]') ||
    doc.scrollingElement ||
    doc.documentElement;
  if (!scrollRoot) return;
  const maxScroll = scrollRoot.scrollHeight;
  const targetTop =
    position === 'top' ? 0 : position === 'middle' ? Math.round(maxScroll * 0.45) : maxScroll;
  scrollRoot.scrollTo({ top: targetTop, behavior: 'smooth' });
}

/**
 * Tìm phần tử `data-node-id` chính xác tại tọa độ chuột `(clientX, clientY)` bằng `doc.elementsFromPoint`.
 * Giải quyết triệt để lỗi các khung viền PNG trong suốt hoặc lớp phủ có z-index cao chặn mất cú nhấp đúp vào chữ bên dưới!
 */
// iframe nodes belong to another JavaScript realm; parent-window instanceof
// checks reject real pointer targets. Verify node identity against its document.
function isDocumentElement(doc: Document, value: EventTarget | null): value is Element {
  const node = value as Node | null;
  return !!node && node.nodeType === 1 && node.ownerDocument === doc;
}
function isDocumentNode(doc: Document, value: EventTarget | null): value is Node {
  const node = value as Node | null;
  return !!node && typeof node.nodeType === 'number' && node.ownerDocument === doc;
}

function findBestNodeAtPoint(
  doc: Document,
  clientX: number,
  clientY: number,
  fallbackTarget: EventTarget | null,
  preferTextOnly = false
): string | null {
  try {
    const stack = doc.elementsFromPoint(clientX, clientY) as HTMLElement[];
    if (stack && stack.length > 0) {
      // 1. Nếu là nhấp đúp (preferTextOnly), ưu tiên tuyệt đối tìm dòng chữ nằm dưới con trỏ chuột
      if (preferTextOnly) {
        for (const el of stack) {
          const textComp = el.closest<HTMLElement>('.text-box-component');
          const id = textComp?.getAttribute('data-node-id');
          if (id) return id;
        }
      }

      // 2. Ưu tiên các thành phần tương tác cụ thể: Lịch, Hộp quà QR, Bản đồ, Chữ
      for (const el of stack) {
        const interactiveComp = el.closest<HTMLElement>(
          '.calendar.componentBOX, .qr-box-component, .simple-map-container, .text-box-component'
        );
        if (interactiveComp) {
          const nodeEl = interactiveComp.closest<HTMLElement>('[data-node-id]');
          const id = nodeEl?.getAttribute('data-node-id');
          if (id) return id;
        }
      }

      // 3. Tiếp theo mới xét tới Khung ảnh cưới (.photo-component / .photo-bg-wrap)
      for (const el of stack) {
        const nodeEl = el.closest<HTMLElement>('[data-node-id]');
        const id = nodeEl?.getAttribute('data-node-id');
        if (!id) continue;
        const { photoBgEl } = getNodeElements(doc, id);
        if (photoBgEl) return id;
      }
    }
  } catch {}

  if (isDocumentElement(doc, fallbackTarget)) {
    const nodeEl = fallbackTarget.closest<HTMLElement>('[data-node-id]');
    return nodeEl?.getAttribute('data-node-id') || null;
  }
  return null;
}

/**
 * Gắn các sự kiện tương tác trực tiếp trên Canvas 500px:
 * - Click chọn chữ/ảnh/lịch/bản đồ/hộp quà QR
 * - Bấm trực tiếp vào Hộp quà (`.qr-box-component`) để mở Popup mã QR Cô Dâu & Chú Rể ngay trên thiệp
 * - Bấm trực tiếp vào một ngày trên Lịch cưới để gắn trái tim cho ngày đó
 * - Nhấp đúp (Double-click) vào bất kỳ dòng chữ nào để gõ thay đổi chữ ngay lập tức
 */
export function bindCineLoveEditorEvents(
  doc: Document,
  callbacks: {
    canEditText?: (nodeId: string) => boolean;
    onSelectNode: (nodeId: string) => void;
    onInlineTextChange: (nodeId: string, newText: string) => void;
    onDoubleClickTextNode?: (
      nodeId: string,
      anchorRect: { top: number; left: number; width: number; height: number }
    ) => void;
    onCalendarDayClick?: (nodeId: string, clickedDay: number) => void;
    onQrGiftBoxClick?: (nodeId: string) => void;
    onEnvelopeOpen?: () => void;
    onInlineEditEscape?: () => void;
  }
): () => void {
  let hoveredEl: HTMLElement | null = null;
  let editingTextEl: HTMLElement | null = null;
  let editingWrapperEl: HTMLElement | null = null;

  const handleMouseOver = (e: MouseEvent) => {
    const nodeId = findBestNodeAtPoint(doc, e.clientX, e.clientY, e.target, false);
    if (hoveredEl) {
      hoveredEl.classList.remove('component-hovered');
      hoveredEl = null;
    }
    if (nodeId) {
      const { componentEl } = getNodeElements(doc, nodeId);
      if (componentEl) {
        componentEl.classList.add('component-hovered');
        hoveredEl = componentEl;
      }
    }
  };

  const handleMouseOut = () => {
    if (hoveredEl) {
      hoveredEl.classList.remove('component-hovered');
      hoveredEl = null;
    }
  };

  const stopInlineEditing = () => {
    if (editingTextEl) {
      editingTextEl.setAttribute('contenteditable', 'false');
      editingTextEl = null;
    }
    if (editingWrapperEl) {
      editingWrapperEl.classList.remove('text-box-editing');
      editingWrapperEl = null;
    }
  };

  const handleClick = (e: MouseEvent) => {
    // Nếu bấm vào trong Popup Hộp quà QR đang mở hoặc nút Mở Google Maps thì để mặc định xử lý
    if (
      isDocumentElement(doc, e.target) &&
      (e.target.closest(`#${GIFT_MODAL_ID}`) || e.target.closest('[data-cl-open-map-btn]'))
    ) {
      return;
    }

    // Nếu bấm vào nắp phong bì / cánh cổng / rèm che đang đóng -> kích hoạt mở thiệp
    if (
      isDocumentElement(doc, e.target) &&
      e.target.closest(
        '[data-cl-open-bound], .envelope-container.close, .card-opening-overlay, .photobooth-opening:not(.is-exiting), .canvas-sliding-door:not(.is-open), [data-cl-entry-cover]:not(.is-open)'
      )
    ) {
      callbacks.onEnvelopeOpen?.();
      return;
    }

    // Nếu người dùng đang gõ chữ trực tiếp và bấm chuột vào chính ô chữ đó để đặt con trỏ -> giữ nguyên!
    if (editingTextEl && isDocumentNode(doc, e.target) && editingTextEl.contains(e.target)) {
      return;
    }

    const nodeId = findBestNodeAtPoint(doc, e.clientX, e.clientY, e.target, false);
    if (!nodeId) {
      stopInlineEditing();
      return;
    }

    const { textEditableEl, calendarBoxEl, qrBoxEl } = getNodeElements(doc, nodeId);
    if (editingTextEl && editingTextEl !== textEditableEl) {
      stopInlineEditing();
    }

    // Nếu bấm vào Hộp quà mừng cưới (.qr-box-component) -> Mở cả Popup QR Cô Dâu Chú Rể lẫn bảng chỉnh sửa QR
    if (qrBoxEl) {
      callbacks.onSelectNode(nodeId);
      callbacks.onQrGiftBoxClick?.(nodeId);
      return;
    }

    // Nếu bấm vào một ô ngày cụ thể (1..31) trên Lịch cưới trên Canvas -> Đổi ngày trái tim ngay!
    if (calendarBoxEl && isDocumentElement(doc, e.target) && callbacks.onCalendarDayClick) {
      const dayCell = e.target.closest<HTMLElement>('[data-calendar-day]');
      if (dayCell) {
        const clickedDay = parseInt(dayCell.getAttribute('data-calendar-day') || '', 10);
        if (!Number.isNaN(clickedDay) && clickedDay >= 1 && clickedDay <= 31) {
          callbacks.onSelectNode(nodeId);
          callbacks.onCalendarDayClick(nodeId, clickedDay);
          return;
        }
      }
    }

    callbacks.onSelectNode(nodeId);
  };

  const handleDoubleClick = (e: MouseEvent) => {
    const nodeId = findBestNodeAtPoint(doc, e.clientX, e.clientY, e.target, true);
    if (!nodeId) return;

    const { outerEl, componentEl, textEditableEl } = getNodeElements(doc, nodeId);
    if (!textEditableEl || !componentEl || !outerEl) return;

    e.preventDefault();
    e.stopPropagation();

    stopInlineEditing();
    callbacks.onSelectNode(nodeId);

    if (callbacks.canEditText?.(nodeId) === false) return;

    editingTextEl = textEditableEl;
    editingWrapperEl = componentEl;
    componentEl.classList.add('text-box-editing');

    // Gọi thanh sửa chữ nổi ngay trên Canvas + kích hoạt contentEditable trực tiếp
    const rect = outerEl.getBoundingClientRect();
    callbacks.onDoubleClickTextNode?.(nodeId, {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });

    const activateContentEditable = () => {
      textEditableEl.removeAttribute('disabled');
      textEditableEl.style.pointerEvents = 'auto';
      textEditableEl.setAttribute('contenteditable', 'true');
      doc.defaultView?.focus();
      textEditableEl.focus();

      try {
        const selection = doc.getSelection();
        if (selection) {
          const range = doc.createRange();
          range.selectNodeContents(textEditableEl);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      } catch {}
    };

    activateContentEditable();

    const handleInput = () => {
      callbacks.onInlineTextChange(nodeId, textEditableEl.innerText);
    };

    const handleKeyDown = (ke: KeyboardEvent) => {
      ke.stopPropagation();
      if (ke.key === 'Escape') {
        textEditableEl.blur();
        callbacks.onInlineEditEscape?.();
      }
    };

    const handleBlur = () => {
      callbacks.onInlineTextChange(nodeId, textEditableEl.innerText);
      textEditableEl.removeEventListener('input', handleInput);
      textEditableEl.removeEventListener('keydown', handleKeyDown);
      textEditableEl.removeEventListener('blur', handleBlur);
      stopInlineEditing();
    };

    textEditableEl.addEventListener('input', handleInput);
    textEditableEl.addEventListener('keydown', handleKeyDown);
    textEditableEl.addEventListener('blur', handleBlur);
  };

  doc.addEventListener('mouseover', handleMouseOver);
  doc.addEventListener('mouseout', handleMouseOut);
  doc.addEventListener('click', handleClick, true);
  doc.addEventListener('dblclick', handleDoubleClick, true);

  return () => {
    stopInlineEditing();
    doc.removeEventListener('mouseover', handleMouseOver);
    doc.removeEventListener('mouseout', handleMouseOut);
    doc.removeEventListener('click', handleClick, true);
    doc.removeEventListener('dblclick', handleDoubleClick, true);
  };
}

