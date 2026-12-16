import { getLoveaSourceTemplateElement } from '../../utils/loveaIdentity';
import { weddingPhotoLabels, weddingPhotoRole } from './weddingPhotoRoles';
import reviewedWeddingPhotos from './reviewedWeddingPhotos.json';
import { resolveEditorImageUrl, resolveEditorDesignImages } from './editorMedia';
import { eventBoundSharedData } from './editorBindings';
import { syncEditorCountdown } from './editorCountdown';
import { googleWeddingCalendarUrl, isWeddingDate, weddingIcs, synchronizeEventDates, weddingLunarLabel, selectedWeddingEvent, weddingEventInstant } from './editorEvents';
import {getWeddingCoverV5} from '../invitation/weddingCoverV5';
import { sourceNameRole } from './editorFieldCatalog';
import { setSourceOpening, waitForSourceOpeningComplete } from '../invitation/sourceOpening';
import { applySourceTemplate, getSourceTemplate } from '../invitation/sourceTemplateRuntime';
import { syncBespokeEntryCoverNames } from '../invitation/bespokeEntryCovers';
import { sourceCoupleNames } from './sourceCoupleNames';
import reviewedCoupleFields from './reviewedCoupleFields.json';
import { splitCoupleText } from './coupleText';
import {
  cleanTemplateWatermarks,
  detectTemplateSlugFromDoc,
  setupLoveaCinematicReveals,
  triggerNodeReveal,
  checkTemplateScrollReveals,
  scanAndPrepareRevealNodes,
  resolveAllTemplateCollisions,
  getTemplateImageOverrides,
} from '../invitation/templateDomSync';
import { ensureTemplateFonts, getTemplateFontState } from '../invitation/fonts/templateFontLoader';
import { resolveCleanTemplateImageUrl } from '../invitation/templateCleanImages';

export {
  setupLoveaCinematicReveals,
  triggerNodeReveal,
  checkTemplateScrollReveals,
  scanAndPrepareRevealNodes,
};
import type {
  LoveaAnimationPreset,
  LoveaFieldBinding,
  LoveaNodeMeta,
  LoveaNodeOverride,
  LoveaNodeType,
  LoveaPageSettings,
  LoveaPhotoCrop,
  LoveaSharedData,
} from './loveaTypes';

const EDITOR_STYLE_ID = 'lovea-studio-editor-styles';
const GIFT_MODAL_ID = 'lovea-gift-qr-modal-overlay';
const FLOATING_WIDGETS_ID = 'lovea-floating-guest-widgets';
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
export function cropToBackgroundStyle(crop?: LoveaPhotoCrop): {
  bgPosition: string;
  bgSize: string;
} {
  if (!crop) {
    return { bgPosition: '50% 50%', bgSize: 'cover' };
  }
  if (crop.fit === 'contain' && crop.zoom <= 1.02) return { bgPosition: '50% 50%', bgSize: 'contain' };
  const xPct = Math.round(Math.min(1, Math.max(0, crop.x ?? 0.5)) * 100);
  const yPct = Math.round(Math.min(1, Math.max(0, crop.y ?? 0.5)) * 100);
  const zoom = Math.min(2.5, Math.max(1, crop.zoom ?? 1));
  const base = crop.imageAspect && crop.frameAspect ? Math.max(1, crop.imageAspect / crop.frameAspect) : 1;
  const bgSize = zoom <= 1.02 ? 'cover' : `${Math.round(base * zoom * 100)}%`;
  return {
    bgPosition: `${xPct}% ${yPct}%`,
    bgSize,
  };
}

/**
 * Tạo đường dẫn thêm sự kiện cưới vào Google Calendar
 */
export function buildGoogleCalendarUrl(sharedData?: LoveaSharedData): string {
  return googleWeddingCalendarUrl(sharedData);
}

export function downloadWeddingIcsFile(sharedData?: LoveaSharedData): boolean {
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
 * Tự động nạp các bộ phông chữ nghệ thuật của Lovea (`https://assets.cinelove.me/fonts/webfonts/<slug>/font.css`)
 * và Google Fonts để tránh hiện tượng trình duyệt dùng phông mặc định làm chữ bị nở rộng và chồng chéo lên nhau.
 */
function ensureLoveaWebfontsLoaded(doc: Document): void {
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
  const gfId = 'lovea-google-fonts-pack';
  if (!doc.getElementById(gfId)) {
    const link = doc.createElement('link');
    link.id = gfId;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Dancing+Script:wght@500;700&family=Great+Vibes&family=Montserrat:wght@400;500;600;700&family=Noto+Serif+TC:wght@500;700&family=Pattaya&family=Playfair+Display:ital,wght@0,500;0,700;1,400&display=swap';
    doc.head.appendChild(link);
  }

  // 2. Quét tất cả font-family trên các node chữ của mẫu và nạp file font.css tương ứng từ CDN Lovea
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
  return readNodeElements(doc.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(nodeId)}"]`));
}

function readNodeElements(element: HTMLElement | null) {
  if (!element) {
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

  let outerEl = element;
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
const originalNodeMetadata = new WeakMap<HTMLElement, LoveaNodeMeta>();
const originalVideoSources = new WeakMap<HTMLVideoElement,string | null>();
const originalEnvelopePhotos = new WeakMap<HTMLImageElement, { src: string | null; position: string; fit: string }>();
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

/** Keep C42's personalized names inside the clear space alongside its portraits. */
function fitC42PersonalizedNames(doc: Document, overrides: Record<string, LoveaNodeOverride>): void {
  const slots: Record<string, { left?: number; width?: number }> = {
    gGIGEA6OsO: {}, qwGJp4zhBD: {}, nH7HtbJpq4: {}, JBgwRLwkbL: {},
    Z5yYxBQgzB: { left: 2, width: 186 }, PKNdPfREuu: { left: 348, width: 148 },
  };
  for (const [id, slot] of Object.entries(slots)) {
    const override = overrides[id];
    if (!override?.text || override.hidden || override.left !== undefined || override.width !== undefined) continue;
    const box = doc.querySelector<HTMLElement>(`.text-box-component[data-node-id="${id}"]`);
    const text = box?.querySelector<HTMLElement>('[contenteditable]');
    if (!box || !text) continue;
    if (slot.left !== undefined) box.style.left = `${slot.left}px`;
    if (slot.width !== undefined) box.style.width = `${slot.width}px`;
    const original = doc.createElement('div');
    original.setAttribute('style', text.getAttribute('data-cl-orig-style') || '');
    const requestedSize = parseFloat(override.fontSize || original.style.fontSize || '');
    const baseSize = Number.isFinite(requestedSize) ? Math.min(160, Math.max(12, requestedSize)) : 24;
    text.style.whiteSpace = 'normal';
    text.style.wordBreak = 'normal';
    text.style.overflowWrap = 'anywhere';
    text.style.fontSize = `${baseSize}px`;
    if (text.scrollHeight > baseSize * 2.7) {
      let low = 12, high = baseSize;
      for (let i = 0; i < 9; i += 1) {
        const size = (low + high) / 2;
        text.style.fontSize = `${size}px`;
        if (text.scrollHeight > size * 2.7) high = size;
        else low = size;
      }
      text.style.fontSize = `${low}px`;
    }
  }
}

export function isLongSynchronizedName(value: string, names: string[]): boolean {
  if (!value || value.length > 512) return false;
  const normalized = value.trim().toLocaleLowerCase();
  if (normalized.length > 30 && names.includes(normalized)) return true;
  const isPair = (first: string, second: string) => {
    if (!normalized.startsWith(first) || !normalized.endsWith(second) || normalized.length <= first.length + second.length) return false;
    const separator = normalized.slice(first.length, normalized.length - second.length);
    const token = separator.trim();
    return token === '&' || token === '+' || token === '-' || (!token && separator.includes('\n'));
  };
  return names.length === 2 && names[0] !== names[1] && (isPair(names[0], names[1]) || isPair(names[1], names[0]));
}

/** Fit long synchronized couple names while leaving other text and artwork untouched. */
function fitLongSynchronizedNames(doc: Document, overrides: Record<string, LoveaNodeOverride>, settings?: LoveaPageSettings, slug?: string): void {
  const names = [settings?.sharedData?.groomName, settings?.sharedData?.brideName]
    .map(name => name?.trim().toLocaleLowerCase()).filter((name): name is string => !!name);
  if (!names.some(name => name.length > 30)) return;
  for (const [id, override] of Object.entries(overrides)) {
    if (override.hidden || !override.text || !isLongSynchronizedName(override.text, names)) continue;
    const box = doc.querySelector<HTMLElement>(`.text-box-component[data-node-id="${CSS.escape(id)}"]`);
    const text = box?.querySelector<HTMLElement>('[contenteditable]');
    if (!box || !text) continue;
    // C122 places the original short names on either side of the ampersand.
    // Long replacements must stay within those two separate columns.
    if (slug === 'thiep-cuoi-122' && override.left === undefined && override.width === undefined) {
      if (id === 'vFlbIwbvQF') { box.style.left = '0px'; box.style.width = '205px'; }
      if (id === 'QZkDGxi4Jw') { box.style.left = '280px'; box.style.width = '220px'; }
    }
    if (slug === 'thiep-cuoi-43' && override.left === undefined && override.width === undefined) {
      if (id === 'qIIt9TOXTj') { box.style.left = '25px'; box.style.width = '178px'; }
      if (id === 'a4FcmC9IT0') { box.style.left = '295px'; box.style.width = '178px'; }
    }
    if (slug === 'thiep-cuoi-52' && id === '8vY2cUil6y' && override.left === undefined && override.width === undefined) {
      box.style.left = '4px'; box.style.width = '227px';
    }
    if (slug === 'thiep-cuoi-117' && id === 'wGk0GJqtnt' && override.left === undefined && override.width === undefined) {
      box.style.width = '350px';
    }
    if (slug === 'thiep-cuoi-23' && id === 'FuZOaq8kuY' && override.left === undefined && override.width === undefined && override.top === undefined) {
      box.style.left = '10px'; box.style.width = '194px'; box.style.top = '907px';
    }
    if (slug === 'thiep-cuoi-48' && id === 'ZJ2fiWLKI1' && override.left === undefined && override.width === undefined) {
      box.style.width = '220px';
    }
    if (slug === 'thiep-cuoi-101' && ['XDTQBNkalD', 'jYfOdrlVWk'].includes(id) && override.left === undefined && override.width === undefined) {
      box.style.left = '65px'; box.style.width = '370px';
    }
    if (slug === 'thiep-cuoi-46' && override.left === undefined && override.width === undefined) {
      if (id === 'Mfku3HbDcr') box.style.width = '220px';
      if (id === 'gn0hgVmVaD') { box.style.left = '260px'; box.style.width = '237px'; }
    }
    if (slug === 'thiep-cuoi-62' && id === 'ajyg5_dnWC' && override.left === undefined && override.width === undefined) {
      box.style.left = '135px'; box.style.width = '168px';
    }
    if (slug === 'thiep-cuoi-85' && id === 'cge1zZ_xLd' && override.left === undefined && override.width === undefined) {
      box.style.left = '86px'; box.style.width = '410px';
    }
    if (slug === 'thiep-cuoi-63' && id === 'WhHb_jgS9G' && override.left === undefined && override.width === undefined) {
      box.style.left = '160px'; box.style.width = '140px';
    }
    if (slug === 'thiep-cuoi-123' && id === 'B7QU-HwZut' && override.left === undefined && override.width === undefined) {
      box.style.left = '135px'; box.style.width = '185px';
    }
    if (slug === 'thiep-cuoi-138' && ['5z3UIndkmc', 'UIb3ADLSHK'].includes(id)) {
      if (override.left === undefined && override.width === undefined) { box.style.left = '20px'; box.style.width = '460px'; }
      if (override.lineHeight === undefined) text.style.lineHeight = '1.2';
    }
    if (slug === 'thiep-cuoi-61' && id === 'fHygYzN2B6' && override.top === undefined) {
      box.style.top = '1868px';
    }
    const original = doc.createElement('div'); original.setAttribute('style', text.getAttribute('data-cl-orig-style') || '');
    const requested = parseFloat(override.fontSize || original.style.fontSize || '');
    const limit = slug === 'thiep-cuoi-50' && id === 'xCRtByonvb' ? 36
      : slug === 'thiep-cuoi-59' && id === 'FB9fusYAlw' ? 24 : 160;
    const base = Number.isFinite(requested) ? Math.min(limit, Math.max(12, requested)) : 24;
    text.style.whiteSpace = 'normal'; text.style.wordBreak = 'normal'; text.style.overflowWrap = 'anywhere'; text.style.fontSize = `${base}px`;
    if (text.scrollHeight <= base * 2.7) continue;
    let low = 12, high = base;
    for (let i = 0; i < 9; i += 1) {
      const size = (low + high) / 2; text.style.fontSize = `${size}px`;
      if (text.scrollHeight > size * 2.7) high = size; else low = size;
    }
    text.style.fontSize = `${low}px`;
  }
}

const c55CalendarTop = new WeakMap<HTMLElement, string>();
function fitC55Calendar(doc: Document, overrides: Record<string, LoveaNodeOverride>, settings?: LoveaPageSettings): void {
  const calendar = doc.querySelector<HTMLElement>('[data-node-id="4uFnBy_I7S"][style*="position"]');
  const name = doc.querySelector<HTMLElement>('.text-box-component[data-node-id="27m6dHNm-_"]');
  const text = name?.querySelector<HTMLElement>('[contenteditable]');
  if (!calendar || !name || !text || overrides['4uFnBy_I7S']?.top !== undefined) return;
  if (!c55CalendarTop.has(calendar)) c55CalendarTop.set(calendar, calendar.style.top);
  const originalTop = c55CalendarTop.get(calendar)!;
  calendar.style.top = originalTop;
  const names = [settings?.sharedData?.groomName, settings?.sharedData?.brideName]
    .map(value => value?.trim().toLocaleLowerCase()).filter((value): value is string => !!value);
  const override = overrides['27m6dHNm-_'];
  if (!override?.text || !names.some(value => value.length > 30) || !isLongSynchronizedName(override.text, names)) return;
  text.style.lineHeight = '1';
  const start = parseFloat(originalTop);
  if (!Number.isFinite(start)) return;
  const shift = Math.max(0, name.offsetTop + name.offsetHeight + 3 - start);
  if (shift <= 12) calendar.style.top = `${start + shift}px`;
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
  const heading = calendarBoxEl.querySelector<HTMLElement>('[data-cl-calendar-heading]');
  if (heading) {
    heading.textContent = `THÁNG ${safeMonth} · ${safeYear}`;
    heading.closest('[data-cl-complete-calendar]')?.setAttribute('aria-label',
      `Lịch tháng ${safeMonth} năm ${safeYear}${activeDays.length ? ', ngày cưới ' + activeDays.join(', ') : ''}`);
  }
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
/** Remove stale modal overlays without deleting the original gift element. */
export function openLoveaGiftQrModal(doc: Document, settings?: LoveaPageSettings): void {
  doc.querySelectorAll('[data-cl-gift-modal],#lovea-gift-qr-modal-overlay').forEach(node=>node.remove());
  const previousFocus = doc.activeElement instanceof doc.defaultView!.HTMLElement ? doc.activeElement : null;
  const overlay = doc.createElement('div');
  overlay.id = GIFT_MODAL_ID;
  overlay.dataset.clGiftModal = 'true';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Hộp quà mừng cưới');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(30,15,20,.7);display:flex;align-items:center;justify-content:center;padding:16px;font:14px system-ui,sans-serif;';
  const panel = doc.createElement('div');
  panel.style.cssText = 'background:#fffaf8;color:#38221c;border-radius:16px;padding:20px;width:min(100%,420px);max-height:90vh;overflow:auto;text-align:center;';
  const heading = doc.createElement('h2'); heading.textContent = 'Hộp quà mừng cưới'; panel.append(heading);
  const accounts = (settings?.qrBankAccounts || []).filter(account => /^\/api\/v1\/media\/[a-f0-9-]{36}\/content$/i.test(account.qrImageUrl || ''));
  if (!accounts.length) { const empty = doc.createElement('p'); empty.textContent = 'Thiệp này chưa được cấu hình mã QR nhận mừng cưới.'; panel.append(empty); }
  for (const account of accounts) {
    const section = doc.createElement('section');
    const label = doc.createElement('h3'); label.textContent = account.role === 'bride' ? 'Cô dâu' : 'Chú rể'; section.append(label);
    const img = doc.createElement('img'); img.src = resolveEditorImageUrl(account.qrImageUrl!); img.alt = `Mã QR ${label.textContent}`; img.style.cssText = 'display:block;width:min(180px,100%);height:auto;margin:auto;'; section.append(img);
    panel.append(section);
  }
  const dismiss = () => { overlay.remove(); if (previousFocus?.isConnected) previousFocus.focus(); };
  const close = doc.createElement('button'); close.type = 'button'; close.textContent = 'Đóng'; close.style.cssText = 'margin-top:16px;padding:10px 24px;cursor:pointer;'; close.onclick = dismiss; panel.append(close);
  overlay.append(panel); overlay.addEventListener('click', event => { if (event.target === overlay) dismiss(); });
  overlay.addEventListener('keydown', event => { if (event.key === 'Escape') dismiss(); else if (event.key === 'Tab') { event.preventDefault(); close.focus(); } });
  doc.body.append(overlay); close.focus();
}

export function injectLoveaEditorStyles(
  doc: Document,
  isEditorMode: boolean,
  options?: {
    isAnimationPaused?: boolean;
    animationPreset?: LoveaAnimationPreset;
    reduceMotionOnLowEnd?: boolean;
    designState?: Record<string, LoveaNodeOverride>;
  },
  designStateFallback?: Record<string, LoveaNodeOverride>
): void {
  cleanTemplateWatermarks(doc);
  ensureLoveaWebfontsLoaded(doc);

  const isAnimationPaused = options?.isAnimationPaused ?? isEditorMode;
  const animationPreset = 'default' as LoveaAnimationPreset;
  const reduceMotion = false;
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
            size = `background-size: ${cropStyles.bgSize} !important;background-repeat:no-repeat!important;`;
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
      overflow-wrap: normal !important;
    }
    .text-box-component[data-cl-autofit="1"] [contenteditable],
    .cl-name-nowrap {
      white-space: nowrap !important;
      word-break: keep-all !important;
    }
    /* Lovea Official Opening & Motion Animation Keyframes */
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
    /* Ẩn nút nổi "Chỉnh sửa mẫu này" và màn chắn loading trắng mặc định của Lovea */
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
    /* QUAN TRỌNG: Giữ nguyên position:absolute cho các node có data-node-id khi hover/select (Tránh lỗi CSS gốc của Lovea gán position:relative làm chồng chữ) */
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
      ${isAnimationPaused ? `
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
      ` : ''}
      `
        : `
      /* Chế độ xem trước / Demo Lovea: chuẩn đường cong gia tốc MeHappy */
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
      [data-node-id][data-lovea-selected="true"]::after,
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
      [data-node-id][data-lovea-selected="true"]::before {
        content: attr(data-lovea-hint);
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
      [data-lovea-movable]:not(.text-box-editing) {
        cursor: grab !important;
        touch-action: none;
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
  combinedBrideFirst?: Map<string, boolean>;
  brideFirst: boolean;
}

const reviewedSources = new WeakMap<LoveaNodeMeta[], ReviewedEditorSource>();

function linkRepeatedCoupleText(nodes: LoveaNodeMeta[], bride: string | undefined, groom: string | undefined, roles: Map<string, boolean>) {
  if (!bride || !groom || bride === groom) return;
  const normalize = (value: string) => value.normalize('NFC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi');
  const matches = (candidate: string, name: string) => {
    const text = normalize(candidate), full = normalize(name);
    return text === full || (text.split(' ').length >= 2 && full.endsWith(` ${text}`));
  };
  for (const node of nodes) {
    if (node.type !== 'text' || roles.has(node.nodeId)) continue;
    const parts = splitCoupleText(node.defaultText || '');
    if (parts.length !== 3) continue;
    if (matches(parts[0], bride) && matches(parts[2], groom)) roles.set(node.nodeId, true);
    else if (matches(parts[0], groom) && matches(parts[2], bride)) roles.set(node.nodeId, false);
  }
}

export function reviewedCompositeBindings(nodes: LoveaNodeMeta[]) {
  const source = reviewedSources.get(nodes);
  return source ? [...source.combinedNameNodeIds].map(nodeId => ({ nodeId,
    fields: (source.combinedBrideFirst?.get(nodeId) ?? source.brideFirst) ? ['brideName', 'groomName'] as const : ['groomName', 'brideName'] as const,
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

function readReviewedEditorSource(doc: Document, nodes: LoveaNodeMeta[], overrides: Record<string, LoveaNodeOverride> = {}): ReviewedEditorSource | undefined {
  const profile = getWeddingCoverV5(getSourceTemplate(doc)?.slug || detectTemplateSlugFromDoc(doc));
  if (!profile) {
    const separateRoles = sourceCoupleNames(nodes);
    const reviewedFields = (reviewedCoupleFields as Record<string, Record<string, 'brideName' | 'groomName' | 'coupleBrideFirst' | 'coupleGroomFirst'>>)[getSourceTemplate(doc)?.slug || detectTemplateSlugFromDoc(doc)];
    const combinedBrideFirst = new Map<string, boolean>();
    for (const [id, field] of Object.entries(reviewedFields || {})) if (nodes.some(node => node.nodeId === id && node.type === 'text')) {
      if (field === 'brideName' || field === 'groomName') separateRoles.set(id, field);
      else combinedBrideFirst.set(id, field === 'coupleBrideFirst');
    }
    const explicit = nodes.flatMap(node => {
      const value = sourceNameRole(node.defaultText || '');
      const text = overrides[node.nodeId]?.text;
      const field = separateRoles.get(node.nodeId);
      if (combinedBrideFirst.has(node.nodeId)) {
        const parts = splitCoupleText(text ?? node.defaultText ?? '');
        if (parts.length === 3) return [0, 2].map(index => ({ field: ((index === 0) === combinedBrideFirst.get(node.nodeId) ? 'brideName' : 'groomName') as 'brideName' | 'groomName', name: parts[index].trim(), id: node.nodeId }));
      }
      return value ? [{ ...value, name: text === undefined ? value.name : sourceNameRole(text)?.name || text.trim(), id: node.nodeId }] : field ? [{ field, name: (text ?? node.defaultText ?? '').replace(/^[\s|]+/u, ''), id: node.nodeId }] : [];
    });
    if (!explicit.length) return undefined;
    const fullNames = [...explicit].sort((a, b) => b.name.length - a.name.length);
    const bride = fullNames.find(item => item.field === 'brideName')?.name, groom = fullNames.find(item => item.field === 'groomName')?.name;
    const nameBindings = new Map<string, 'brideName' | 'groomName'>(explicit.filter(item => !combinedBrideFirst.has(item.id)).map(item => [item.id, item.field]));
    const normalize = (value: string) => value.normalize('NFC').trim().toLocaleLowerCase('vi');
    for (const node of nodes) {
      const text = normalize(node.defaultText || '');
      if (bride && text === normalize(bride)) nameBindings.set(node.nodeId, 'brideName');
      if (groom && text === normalize(groom)) nameBindings.set(node.nodeId, 'groomName');
    }
    linkRepeatedCoupleText(nodes, bride, groom, combinedBrideFirst);
    return { bride, groom, nameBindings, dateNodeIds: new Set(), dateParts: new Map(), combinedNameNodeIds: new Set(combinedBrideFirst.keys()), combinedBrideFirst, brideFirst: false };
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
      const source = JSON.parse(getLoveaSourceTemplateElement(doc)?.textContent || '{}');
      dateText = source.nodes?.[profile.sourceCalendarNode]?.props?.selectedDate || dateText;
    } catch { /* The reviewed date text remains the fallback. */ }
  }
  const combinedNameNodeIds = new Set(profile.nameNodes.length === 1 && names.length === 2 ? profile.nameNodes : []);
  const combinedBrideFirst = new Map([...combinedNameNodeIds].map(id => [id, Boolean(profile.brideFirst)]));
  linkRepeatedCoupleText(nodes, bride, groom, combinedBrideFirst);
  combinedBrideFirst.forEach((_, id) => combinedNameNodeIds.add(id));
  const weddingDate = parseReviewedWeddingDate(dateText);
  if (weddingDate) for (const node of nodes) {
    const raw = (node.defaultText || '').trim();
    // Exact repeats of the reviewed date are aliases. Story sentences and different event dates remain unresolved.
    if (/^\d{1,2}[./-]\d{1,2}[./-]\d{4}$/.test(raw) && parseReviewedWeddingDate(raw) === weddingDate) dateNodeIds.add(node.nodeId);
  }
  return { bride, groom, weddingDate, nameBindings, dateNodeIds, dateParts, combinedNameNodeIds, combinedBrideFirst, brideFirst: Boolean(profile.brideFirst) };
}

export function scanLoveaNodes(doc: Document): LoveaNodeMeta[] {
  applySourceTemplate(doc);
  const seen = new Set<string>();
  const nodes: LoveaNodeMeta[] = [];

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
    } = readNodeElements(el);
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

    let type: LoveaNodeType = 'other';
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

    const meta: LoveaNodeMeta = {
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
      const source = getSourceTemplate(doc);
      const props = source?.nodes[nodeId]?.props;
      const sourceSlug = source?.slug || detectTemplateSlugFromDoc(doc);
      const profile = getWeddingCoverV5(sourceSlug);
      const computed = doc.defaultView?.getComputedStyle(photoBgEl);
      meta.defaultImageUrl = extractUrlFromBgImage(photoBgEl.style.backgroundImage || computed?.backgroundImage);
      meta.photoRole = outerEl.hasAttribute('data-cl-qr-photo') ? 'decoration'
        : weddingPhotoRole(nodeId, outerEl.dataset.photoRole || props?.photoRole || props?.semanticRole
          || (reviewedWeddingPhotos as Record<string, Record<string, string>>)[sourceSlug]?.[nodeId], profile?.photoNodes, meta.defaultImageUrl);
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
function enrichNodesWithSemanticBindings(sortedNodes: LoveaNodeMeta[], reviewed?: ReviewedEditorSource): LoveaNodeMeta[] {
  const maxTop = Math.max(...sortedNodes.map((n) => n.top), 1000);

  let photoCounter = 0;
  let foundVenueName = false;
  const standaloneYears = sortedNodes.filter(n => /^-?20\d\d-?$/.test(n.defaultText?.trim() || ''));
  const storyYears = new Set(standaloneYears.map(n => n.defaultText?.trim())).size > 1;
  const hasMonthLabel = sortedNodes.some(n => /^tháng\s*\d{1,2}$/iu.test(n.defaultText?.normalize('NFC').trim() || ''));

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
      if (node.photoRole === 'cover-couple') node.sectionLabel = 'Bìa thiệp';
      if (!node.label.startsWith('📱 Ảnh mã QR')) {
        const roleLabel = node.photoRole && weddingPhotoLabels[node.photoRole];
        if (roleLabel && node.photoRole !== 'cover-couple') {
          const matching = sortedNodes.filter(photo => photo.type === 'photo' && photo.photoRole === node.photoRole);
          node.label = matching.length > 1 ? `${roleLabel} ${matching.indexOf(node) + 1}` : roleLabel;
        } else {
          node.label = roleLabel || `Ảnh ${String(photoCounter).padStart(2, '0')}`;
        }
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

      // Match invitation fields only. Keep biographies, story dates and RSVP deadlines independent.
      const value = raw.normalize('NFC');
      // Only the wedding milestone follows the couple's date in these story timelines.
      if (['Z4U246wMHp', 'q6aa4ykLVJ', '9jULNjbEtU'].includes(node.nodeId)) {
        node.fieldBinding = 'weddingDate';
        node.datePart = 'year';
        node.bindingOrigin = 'reviewed';
        continue;
      }
      if (!storyYears && /^-?20\d\d-?$/.test(value)) {
        node.fieldBinding = 'weddingDate';
        node.datePart = 'year';
        node.bindingOrigin = 'structure';
        continue;
      }
      if (hasMonthLabel && /^(?:1[3-9]|2\d|3[01])$/.test(value)) {
        node.fieldBinding = 'weddingDate';
        node.datePart = 'day';
        node.bindingOrigin = 'structure';
        continue;
      }
      if (/^(?:tại\s+)?(?:trống đồng palace|(?:promes|adora) center|an lam retreats|happy banquet hall|(?:the )?(?:cinelove|lovea) (?:palace|hotel)|trung tâm văn hoá thể thao|(?:nhà\s+)?tư gia(?:\s|$)|nhà hàng\s|trung tâm (?:tiệc|hội nghị|sự kiện)|sảnh\s|khách sạn\s)|^[^,]{2,45}\s(?:palace|wedding center|hotel|wedding hall)$/iu.test(value) && value.length < 90) {
        node.fieldBinding = 'venueName';
        node.bindingOrigin = 'structure';
        continue;
      }
      if (/^\(?(?:tức|nhằm|âm lịch)/iu.test(value) && /tháng|âm lịch/iu.test(value)) {
        node.fieldBinding = 'lunarDate';
        node.bindingOrigin = 'structure';
        continue;
      }
      if (/^(?:tháng\s*\d{1,2}|năm\s*20\d\d)$/iu.test(value)) {
        node.fieldBinding = 'weddingDate';
        node.datePart = /^tháng/iu.test(value) ? 'month' : 'year';
        node.bindingOrigin = 'structure';
        continue;
      }
      const invitationSentence = /^(?:vui lòng giữ lịch cho ngày|vào ngày|"?chúng tôi đã quyết định ngày|vào lúc \d+ giờ \d+,)/iu.test(value)
        && /\d+ tháng \d+ năm 20\d\d/iu.test(value);
      if (invitationSentence || /^(?:[a-z]+\s*\.\s*20\d\d|20\d\d \d\d \d\d \||(?:tháng\s*)?\d{1,2}\s*[./]\s*20\d\d$|\d{1,2}\s+tháng\s+\d{1,2}\s+năm\s+20\d\d)/iu.test(value)
        || value.length < 85 && !/rsvp|until|deadline|hẹn hò|quen nhau|sinh nhật|ngày sinh|kỷ niệm|lần đầu|cầu hôn/iu.test(value)
        && (/\b(?:202[4-9]|20[3-9]\d)\b/.test(value) && /\d\s*[./-]\s*\d|\d\s*tháng|20\d\d\s*\/\s*[a-z]{3}$|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d/iu.test(value)
          || /(?:thứ\s+(?:hai|ba|tư|năm|sáu|bảy)|chủ nhật)/iu.test(value) && /\d[:h]|^thứ|^chủ nhật/iu.test(value))) {
        node.fieldBinding = 'weddingDate';
        node.bindingOrigin = 'structure';
        continue;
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
  nodes: LoveaNodeMeta[],
  fallback: LoveaSharedData
): LoveaSharedData {
  const result: LoveaSharedData = {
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
export function sharedDataFromNodeEdit(nodes: LoveaNodeMeta[], nodeId: string, override: LoveaNodeOverride, shared: LoveaSharedData): Partial<LoveaSharedData> | null {
  if (override.binding === null || override.text === undefined) return null;
  const reviewed = reviewedSources.get(nodes);
  if (reviewed?.combinedNameNodeIds.has(nodeId)) {
    const parts = splitCoupleText(override.text);
    if (parts.length !== 3) return null;
    const brideFirst = reviewed.combinedBrideFirst?.get(nodeId) ?? reviewed.brideFirst;
    return { brideName: parts[brideFirst ? 0 : 2].trim(), groomName: parts[brideFirst ? 2 : 0].trim() };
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
  binding: LoveaFieldBinding,
  sharedData: LoveaSharedData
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
      return (sourceNameRole(orig)?.prefix || orig.match(/^[\s|]+(?=\p{L})/u)?.[0] || '') + (isAllUpper ? sharedData.groomName.toUpperCase() : sharedData.groomName);

    case 'brideName':
      return (sourceNameRole(orig)?.prefix || orig.match(/^[\s|]+(?=\p{L})/u)?.[0] || '') + (isAllUpper ? sharedData.brideName.toUpperCase() : sharedData.brideName);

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
      let next = orig.normalize('NFC');
      if (/^[a-z]+\s*\.\s*20\d\d$/i.test(next.trim())) return derived.monthFullEn + ' . ' + derived.year;
      if (/^(?:tháng\s*)?\d{1,2}\s*[./]\s*20\d\d$/iu.test(next.trim())) return next.replace(/\d{1,2}(\s*[./]\s*)20\d\d/, derived.monthPadded + '$1' + derived.year);
      if (/^20\d\d \d\d \d\d \|/.test(next)) return next.replace(/^20\d\d \d\d \d\d \| [A-Z]{3}/, [derived.year, derived.monthPadded, derived.dayPadded].join(' ') + ' | ' + derived.dayOfWeekEn.slice(0,3).toUpperCase());
      if (/^20\d\d\s*\/\s*[a-z]{3}$/i.test(next.trim())) return derived.year + ' / ' + derived.monthShortEn;
      if (/^20\d\d([./-])\d{1,2}\1\d{1,2}\b/.test(next.trim())) return next.replace(/20\d\d([./-])\d{1,2}\1\d{1,2}/, (_, sep) => [derived.year, derived.monthPadded, derived.dayPadded].join(sep));
      const lunar = weddingLunarLabel(sharedData.weddingDate);
      if (lunar) {
        next = next.replace(/\((?:tức ngày\s+|âm lịch:\s*)?\d{1,2}\s+tháng\s+\d{1,2}(?:\s+năm\s+[^)]*)?(?:\s+âm lịch)?\)/iu, () => '(Âm lịch: ' + lunar + ')');
      }
      if (lunar) next = next.replace(/(âm lịch:?\s*)\d{1,2}\/\d{1,2}/iu, (_, prefix) => prefix + lunar.split(' năm')[0])
        .replace(/\d{1,2}\/\d{1,2}(?=\s*âm lịch)/iu, lunar.split(' năm')[0]);
      next = next.replace(/(\d)\s*([./-])\s*(?=\d)/g, '$1$2');
      next = next.replace(/(\d{1,2})\s+tháng\s+\d{1,2}\s+năm\s+20\d\d/giu, derived.dayPadded + ' tháng ' + derived.monthPadded + ' năm ' + derived.year);
      next = next.replace(/\d{1,2}\s+tháng\s+\d{1,2}\s+20\d\d/giu, derived.dayPadded + ' Tháng ' + derived.monthPadded + ' ' + derived.year);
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

      return next !== orig || /thứ|chủ nhật/iu.test(next) ? next : derived.dotFormat;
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
  nodes: LoveaNodeMeta[],
  currentOverrides: Record<string, LoveaNodeOverride>,
  sharedData: LoveaSharedData,
  fieldsToSync?: LoveaFieldBinding[],
  mode: 'edit' | 'render' = 'edit'
): Record<string, LoveaNodeOverride> {
  const nextOverrides: Record<string, LoveaNodeOverride> = { ...currentOverrides };
  const derived = deriveWeddingDateFields(
    sharedData.weddingDate,
    sharedData.ceremonyTime
  );
  const shouldSyncField = (f?: LoveaFieldBinding, eventLinked = false) => {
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
      const parts = splitCoupleText(nextOverrides[node.nodeId]?.text ?? node.defaultText ?? '');
      let changed = false;
      if (parts.length === 3) {
        for (const [binding, next] of [['brideName', sharedData.brideName], ['groomName', sharedData.groomName]] as const) {
          if (!fieldsToSync || fieldsToSync.includes(binding)) {
            const index = (binding === 'brideName') === (reviewed.combinedBrideFirst?.get(node.nodeId) ?? reviewed.brideFirst) ? 0 : 2;
            parts[index] = next;
            changed = true;
          }
        }
      }
      if (changed) nextOverrides[node.nodeId] = { ...nextOverrides[node.nodeId], nodeId: node.nodeId, type: 'text', text: parts.join('') };
      continue;
    }
    // These source cards combine multiple fields in one text box. Preserve
    // independent event bindings and explicit detachments.
    const prior = nextOverrides[node.nodeId];
    // Mounting or previewing a saved card is not a new calendar edit.
    // Preserve unfinished input and manually edited derived date labels.
    const field = prior?.binding === undefined ? node.fieldBinding : prior.binding;
    if (mode === 'render' && prior?.text !== undefined &&
        (prior.bindingError || field === 'lunarDate' || field === 'dayOfWeek')) continue;
    if (prior?.binding === undefined && !prior?.eventId && node.type === 'text'
      && ['NNzc25blWZ', 'ne2f2s4LXb', 'B5YqyOjZRx', 'C6t10yoFu_'].includes(node.nodeId)) {
      const source = node.defaultText || '';
      let text = prior?.text ?? source;
      if (node.nodeId === 'NNzc25blWZ' && shouldSyncField('weddingDate') && derived.valid) {
        text = formatBoundTextForNode(text, 'weddingDate', sharedData);
      }
      if (shouldSyncField('venueName')) {
        text = text.replace(/(tại\s+)[\s\S]+$/iu, (_, prefix) => prefix + sharedData.venueName);
      }
      if (text !== (prior?.text ?? source)) nextOverrides[node.nodeId] = { ...prior, nodeId: node.nodeId, type: 'text', text };
      continue;
    }
    if (prior?.binding === undefined && !prior?.eventId && node.type === 'text'
      && ['5G_wr0Buhk', 'aFCfeXYl7_', 'PgIa1pbqS-'].includes(node.nodeId)) {
      const source = node.defaultText || '';
      let text = prior?.text ?? source;
      if (node.nodeId === '5G_wr0Buhk') {
        if (shouldSyncField('weddingDate') && derived.valid) {
          const lunar = weddingLunarLabel(sharedData.weddingDate);
          text = text.replace(/^.*?11h30[\s\S]*?(?=Tại\s)/iu,
            () => derived.dayOfWeekVi + ' - 11h30\n' + derived.slashFormat + '\n' + (lunar ? 'Âm lịch ' + lunar + '\n' : ''));
        }
        if (shouldSyncField('venueName')) text = text.replace(/Tại\s+[\s\S]*$/iu, () => 'Tại ' + sharedData.venueName);
      } else if (shouldSyncField('venueName') || shouldSyncField('venueAddress')) {
        const suffix = node.nodeId === 'PgIa1pbqS-' ? ' vào lúc' : '';
        const address = sharedData.personalizedFields?.includes('venueAddress') ? sharedData.venueAddress : source.replace(/ vào lúc$/i, '');
        text = [sharedData.personalizedFields?.includes('venueName') && sharedData.venueName, address].filter(Boolean).join(' · ') + suffix;
      }
      if (text !== (prior?.text ?? source)) nextOverrides[node.nodeId] = { ...prior, nodeId: node.nodeId, type: 'text', text };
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
      const updatedNode: LoveaNodeOverride = {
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

export function stopLoveaSlowAutoScroll(doc?: Document): void {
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
export function startLoveaSlowAutoScroll(
  doc: Document,
  speedPxPerSec = 42,
  delayMs = 0,
  onStop?: () => void
): () => void {
  if (!doc) return () => {};
  stopLoveaSlowAutoScroll();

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

const ATMOSPHERIC_CONTAINER_ID = 'lovea-atmospheric-effects';

/**
 * Hiệu ứng khí quyển rơi lãng mạn (Cánh hoa đào, Tim hồng, Ánh sao lấp lánh) chuẩn Lovea
 */
export function injectLoveaAtmosphericEffects(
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
 * Đóng hoặc mở phong bì / rèm che / photobooth / cửa trượt trong canvas Lovea (hỗ trợ cả 5 mẫu mở màn)
 */
export function toggleLoveaEnvelope(doc: Document, open: boolean, autoScroll = false): void {
  if (!doc) return;

  setSourceOpening(doc, open);

  if (open) {
    if (autoScroll) {
      startLoveaSlowAutoScroll(doc, 42, 0);
    }
  } else {
    stopLoveaSlowAutoScroll(doc);
    scrollCanvasPosition(doc, 'top');
  }

  const scrollRoot = doc.querySelector<HTMLElement>('[data-autoscroll-root]');
  if (scrollRoot) {
    scrollRoot.style.overflowY = 'auto';
  }
}

/**
 * Gắn tương tác 1 chạm mở thiệp và phát nhạc tự động trên tất cả các lớp mở màn Lovea
 */
const openingNotifications = new WeakMap<Document, { notify?: () => void }>();
export function bindLoveaOpeningInteraction(doc: Document, onOpen?: () => void): void {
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
  override?: LoveaNodeOverride,
  settings?: LoveaPageSettings
): void {
  const identity = mapContainerEl.closest('[data-node-id]')?.getAttribute('data-node-id')
    || mapContainerEl.querySelector('[data-node-id]')?.getAttribute('data-node-id');
  const sourceAddress = identity ? getSourceTemplate(doc)?.nodes[identity]?.props.address : undefined;
  const explicitMap = override?.mapUrl !== undefined || override?.mapQuery !== undefined;
  const personalizedMap = settings?.sharedData?.personalizedFields?.some(field => ['map', 'venueName', 'venueAddress'].includes(field));
  // No map data in an untouched compatibility source means keep its real map.
  // Explicitly clearing a map is a different action and must not invent a venue.
  if (!explicitMap && !personalizedMap && !settings?.mapUrl?.trim() && !settings?.venueAddress?.replace(/[,\s]/g, '') && !sourceAddress) return;
  const sourceQuery = !explicitMap && !personalizedMap && !settings?.mapUrl?.trim() && typeof sourceAddress === 'string'
    ? sourceAddress : undefined;
  const mapQuery = override?.mapQuery !== undefined
    ? override.mapQuery
    : personalizedMap ? settings?.venueAddress ?? '' : settings?.venueAddress?.trim() || sourceQuery;
  const { embedUrl, openUrl, queryLabel } = buildGoogleMapsUrls(
    override?.mapUrl ?? settings?.mapUrl,
    mapQuery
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
const giftSettingsByDocument = new WeakMap<Document, LoveaPageSettings | undefined>();
const giftEditorModeByDocument = new WeakMap<Document, boolean>();
const giftBoundDocuments = new WeakSet<Document>();
/** Bind the same QR dialog behavior to template detail/demo documents and invitation canvases. */
export function bindLoveaGiftQrInteractions(doc: Document, settings?: LoveaPageSettings, isEditorMode = false): void {
  giftSettingsByDocument.set(doc, settings);
  giftEditorModeByDocument.set(doc, isEditorMode);
  if (giftBoundDocuments.has(doc)) return;
  giftBoundDocuments.add(doc);
  doc.addEventListener('click', event => {
    const target = event.target;
    if (!isDocumentElement(doc, target)) return;
    if (giftEditorModeByDocument.get(doc)) return;
    if (!target.closest('.qr-box-component,[data-cl-gift-card]')) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const current = giftSettingsByDocument.get(doc);
    openLoveaGiftQrModal(doc, current);
  }, true);
}

function syncFloatingGuestWidgets(
  doc: Document,
  settings?: LoveaPageSettings,
  isEditorMode = false,
  designState: Record<string, LoveaNodeOverride> = {}
): void {
  const existing = doc.getElementById(FLOATING_WIDGETS_ID);
  if (existing) existing.remove();

  const showToolbar = isEditorMode || settings?.showBottomToolbar !== false;

  bindLoveaGiftQrInteractions(doc, settings, isEditorMode);

  // Keep only gift boxes authored in the source template. Never synthesize or remove one here.
  void designState;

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

// C62, C63 and C102 declare photo slots over archived gift buttons or text.
// Keep the original controls and their click handlers intact for reset.
const archivedQrSlots = new Map<string, [number, number, number]>([
  ['z1C6BWjtU-', [365, 6602, 96]], ['45gEYJf1Cs', [35, 6833, 96]],
  ['hIuYp-Hsru', [104, 4633, 88]], ['sf25a1L_R2', [328, 4633, 88]],
  ['0i_tp_R5fr', [171, 2871, 152]], ['E1jKy9P2zo', [175, 3177, 152]],
]);

/**
 * Áp dụng trạng thái `designState` (Content/Design Overrides) lên DOM của mẫu Lovea:
 * - TUYỆT ĐỐI KHÔNG ghi đè `top`, `left`, `width`, `height` của các node chưa chỉnh sửa (Ngăn chặn 100% lỗi làm tròn số lẻ gây xuống dòng và đè chữ).
 * - Khôi phục chính xác `data-cl-orig-style` cho các node vừa được Hoàn tác (Undo) hoặc Khôi phục gốc (Reset).
 */
export function applyDesignStateToCanvas(
  doc: Document,
  designState: Record<string, LoveaNodeOverride>,
  settings?: LoveaPageSettings,
  isEditorMode = false,
  nodesMeta?: LoveaNodeMeta[],
  onEnvelopeOpen?: () => void
): void {
  if (!doc) return;
  doc.documentElement.dataset.loveaScrollController = 'host';
  designState = resolveEditorDesignImages(designState);
  applySourceTemplate(doc);
  // Repair older drafts that saved the shared names before their source fields were linked.
  const personalizedBindings = settings?.sharedData?.personalizedFields?.filter(field => ['brideName', 'groomName', 'weddingDate', 'venueName', 'venueAddress'].includes(field));
  if (personalizedBindings?.length && settings?.sharedData) {
    designState = synchronizeSharedDataToOverrides(nodesMeta || scanLoveaNodes(doc), designState, settings.sharedData, personalizedBindings, 'render');
  }
  // Deadline copy in the archived invitations is independent of the ceremony.
  // Derive it from original text every time so clearing the deadline removes the date.
  if (settings && nodesMeta) {
    const iso = settings.rsvpDeadline || '';
    const deadline = isWeddingDate(iso) ? deriveWeddingDateFields(iso) : null;
    for (const node of nodesMeta) {
      if (!['zx5bQxZQEV', 'kj1bgUvA11', '9fFmxnmTM5'].includes(node.nodeId)) continue;
      const own = designState[node.nodeId];
      if (own?.text !== undefined || own?.binding !== undefined || !node.defaultText) continue;
      const text = node.defaultText
        .replace(/\s+trước ngày\s+\d{1,2}\.\d{1,2}\.\d{4}/iu, deadline ? ' trước ngày ' + deadline.dotFormat : '')
        .replace(/RSVP until \d{1,2} [a-z]+ \d{4}/i, deadline
          ? ['RSVP until', deadline.day, deadline.monthFullEn, deadline.year].join(' ') : 'RSVP');
      designState = { ...designState, [node.nodeId]: { ...own, nodeId: node.nodeId, type: 'text', text } };
    }
  }
  // Archived inline envelopes keep their own structure and opening animation.
  // A reviewed cover photo slot updates only the photograph inside the letter.
  const sourceSlug = getSourceTemplate(doc)?.slug || detectTemplateSlugFromDoc(doc);
  const reviewedPhotos = (reviewedWeddingPhotos as Record<string, Record<string, string>>)[sourceSlug];
  const coverPhotoId = Object.entries(reviewedPhotos || {}).find(([, role]) => role === 'cover-couple')?.[0];
  const coverPhoto = coverPhotoId ? designState[coverPhotoId] : undefined;
  doc.querySelectorAll<HTMLImageElement>('.animated-envelope-component .letter-image').forEach(image => {
    if (!originalEnvelopePhotos.has(image)) originalEnvelopePhotos.set(image, { src: image.getAttribute('src'), position: image.style.objectPosition, fit: image.style.objectFit });
    const original = originalEnvelopePhotos.get(image)!;
    const url = coverPhoto?.imageUrl && sanitizeCssImageUrl(coverPhoto.imageUrl, doc);
    if (url) {
      image.src = url;
      image.style.objectFit = coverPhoto?.crop?.fit === 'contain' ? 'contain' : original.fit;
      image.style.objectPosition = coverPhoto?.crop ? cropToBackgroundStyle(coverPhoto.crop).bgPosition : coverPhoto?.bgPosition || original.position;
    } else {
      if (original.src !== null) image.setAttribute('src', original.src);
      image.style.objectPosition = original.position;
      image.style.objectFit = original.fit;
    }
  });

  // 1. Khôi phục các phần tử đã từng chỉnh sửa (data-cl-dirty="1") nhưng vừa được Undo / Reset
  const dirtyElements = Array.from(doc.querySelectorAll<HTMLElement>('[data-cl-dirty="1"]'));
  for (const dirtyOuter of dirtyElements) {
    const nodeId =
      dirtyOuter.getAttribute('data-node-id') ||
      dirtyOuter.querySelector<HTMLElement>('[data-node-id]')?.getAttribute('data-node-id');
    if (!nodeId) continue;

    const { outerEl, textEditableEl, photoBgEl, calendarBoxEl } = getNodeElements(doc, nodeId);
    if (!outerEl) continue;

    if (archivedQrSlots.has(nodeId)) outerEl.querySelector('[data-qr-replacement]')?.remove();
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
      photoBgEl: originalPhoto,
      calendarBoxEl,
      mapContainerEl,
    } = getNodeElements(doc, nodeId);
    if (!outerEl || !componentEl) continue;

    snapshotOriginalElementState(outerEl, textEditableEl, originalPhoto, calendarBoxEl);
    let photoBgEl = originalPhoto;
    const slot = archivedQrSlots.get(nodeId);
    if (slot && !originalPhoto && override.imageUrl && sanitizeCssImageUrl(override.imageUrl, doc)) {
      const [left, top, size] = slot;
      Object.assign(outerEl.style, { left: left + 'px', top: top + 'px', width: size + 'px', height: size + 'px' });
      photoBgEl = doc.createElement('div');
      photoBgEl.dataset.qrReplacement = 'true';
      photoBgEl.style.cssText = 'position:absolute;inset:0;background:white center/contain no-repeat;pointer-events:none';
      (outerEl.querySelector('.qr-box-component') || outerEl.firstElementChild || outerEl).append(photoBgEl);
    }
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
        photoBgEl.style.backgroundRepeat = 'no-repeat';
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
  if (sourceSlug !== 'thiep-cuoi-42') {
    fitLongSynchronizedNames(doc, designState, settings, sourceSlug);
    for (const [nodeId, override] of Object.entries(designState)) {
      if (sourceSlug === 'thiep-cuoi-43' && override.left === undefined && override.width === undefined) continue;
      if (typeof override.left === 'number' && typeof override.width === 'number') {
        const { outerEl } = getNodeElements(doc, nodeId);
        if (outerEl) {
          outerEl.style.left = `${override.left}px`;
          outerEl.style.width = `${override.width}px`;
        }
      }
    }
  }
  if (sourceSlug === 'thiep-cuoi-55') fitC55Calendar(doc, designState, settings);
  if (sourceSlug === 'thiep-cuoi-42') fitC42PersonalizedNames(doc, designState);

  // 8. Bơm hiệu ứng khí quyển rơi lãng mạn (Cánh hoa đào, Tim hồng, Ánh sao)
  injectLoveaAtmosphericEffects(doc, settings?.snowflakeEffect || 'none');

  const sd = settings?.sharedData;
  const v5 = doc.querySelector('[data-v5-cover]');
  const v5Profile = getWeddingCoverV5(getSourceTemplate(doc)?.slug || detectTemplateSlugFromDoc(doc));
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
  if (dateLabel && explicitFields.has('weddingDate') && sd?.syncDateEverywhere !== false) {
    for (const label of doc.querySelectorAll<HTMLElement>('.slr-ui-date span, .photobooth-opening__date')) {
      label.textContent = dateLabel;
    }
  }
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
    toggleLoveaEnvelope(doc, true, false);
  }

  // 9. Gắn tương tác 1 chạm mở thiệp + tự động phát nhạc + cuộn chậm cho tất cả các lớp mở màn
  bindLoveaOpeningInteraction(doc, () => {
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
  setupLoveaCinematicReveals(doc, false);
  syncEditorCountdown(doc, settings);
}

/**
 * Đánh dấu viền đỏ và nhãn hướng dẫn thân thiện cho phần tử đang được chọn trên Canvas
 */
export function highlightSelectedNodeOnCanvas(doc: Document, selectedNodeId: string | null): void {
  if (!doc) return;
  const prev = doc.querySelectorAll<HTMLElement>('[data-lovea-selected="true"]');
  prev.forEach((el) => {
    el.removeAttribute('data-lovea-selected');
    el.removeAttribute('data-lovea-hint');
    el.removeAttribute('data-lovea-movable');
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
    target.setAttribute('data-lovea-selected', 'true');
    if (textEditableEl || photoBgEl) target.setAttribute('data-lovea-movable', '');
    if (qrBoxEl) {
      target.setAttribute(
        'data-lovea-hint',
        '🎁 Hộp quà mừng cưới · Nhấp để xem & sửa mã QR Cô Dâu Chú Rể'
      );
    } else if (mapContainerEl) {
      target.setAttribute(
        'data-lovea-hint',
        '📍 Bản đồ đám cưới · Gắn link Google Maps ở bảng bên phải'
      );
    } else if (textEditableEl) {
      target.setAttribute('data-lovea-hint', '✏️ Đang chọn chữ · Nhấp đúp để gõ trực tiếp');
    } else if (calendarBoxEl) {
      target.setAttribute(
        'data-lovea-hint',
        '📅 Đang chọn Lịch cưới · Bấm vào ngày bất kỳ để đổi trái tim'
      );
    } else if (photoBgEl) {
      target.setAttribute('data-lovea-hint', '🖼️ Đang chọn khung ảnh · Đổi ảnh ở bảng bên phải');
    } else {
      target.setAttribute('data-lovea-hint', '✨ Đang chọn thành phần thiệp');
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
export function bindLoveaEditorEvents(
  doc: Document,
  callbacks: {
    canEditText?: (nodeId: string) => boolean;
    onSelectNode: (nodeId: string) => void;
    onMoveNode?: (nodeId: string, position: { left: number; top: number }) => void;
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

  let drag: {
    id: number;
    nodeId: string;
    element: HTMLElement;
    startX: number;
    startY: number;
    left: number;
    top: number;
    originalLeft: string;
    originalTop: string;
    scaleX: number;
    scaleY: number;
    moved: boolean;
  } | null = null;
  let suppressClick = false;

  const handlePointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    if (!callbacks.onMoveNode || !isDocumentElement(doc, event.target)) return;
    if (event.target.closest('button, a, input, textarea, [contenteditable="true"], [data-cl-open-bound], .envelope-container.close, .card-opening-overlay, .photobooth-opening:not(.is-exiting), .canvas-sliding-door:not(.is-open), [data-cl-entry-cover]:not(.is-open)')) return;

    const nodeId = findBestNodeAtPoint(doc, event.clientX, event.clientY, event.target);
    if (!nodeId) return;
    const { outerEl, componentEl, textEditableEl, photoBgEl } = getNodeElements(doc, nodeId);
    if (!outerEl || (!textEditableEl && !photoBgEl)) return;
    if (event.pointerType === 'touch' && !(componentEl || outerEl).hasAttribute('data-lovea-selected')) return;
    const style = doc.defaultView?.getComputedStyle(outerEl);
    if (style?.position !== 'absolute') return;
    const parent = outerEl.offsetParent as HTMLElement | null;
    const rect = parent?.getBoundingClientRect();
    drag = {
      id: event.pointerId, nodeId, element: outerEl,
      startX: event.clientX, startY: event.clientY,
      left: style.left === 'auto' ? outerEl.offsetLeft : Number.parseFloat(style.left),
      top: style.top === 'auto' ? outerEl.offsetTop : Number.parseFloat(style.top),
      originalLeft: outerEl.style.left, originalTop: outerEl.style.top,
      scaleX: rect && parent?.offsetWidth ? rect.width / parent.offsetWidth || 1 : 1,
      scaleY: rect && parent?.offsetHeight ? rect.height / parent.offsetHeight || 1 : 1,
      moved: false,
    };
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      stopInlineEditing();
      doc.documentElement.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    drag.element.style.left = `${Math.round(drag.left + dx / drag.scaleX)}px`;
    drag.element.style.top = `${Math.round(drag.top + dy / drag.scaleY)}px`;
  };

  const finishDrag = (event?: PointerEvent) => {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    // Touch starts with implicit capture on the hit element before we take it over.
    if (event?.type === 'lostpointercapture' && event.target !== doc.documentElement) return;
    const current = drag;
    drag = null;
    if (!current.moved) return;
    const left = Number.parseInt(current.element.style.left, 10);
    const top = Number.parseInt(current.element.style.top, 10);
    current.element.style.left = current.originalLeft;
    current.element.style.top = current.originalTop;
    if (event?.type !== 'pointerup') return;
    suppressClick = true;
    callbacks.onSelectNode(current.nodeId);
    callbacks.onMoveNode?.(current.nodeId, { left, top });
  };

  const preventNativeDrag = (event: DragEvent) => {
    if (drag) event.preventDefault();
  };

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
    if (suppressClick) {
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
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

  doc.addEventListener('pointerdown', handlePointerDown, true);
  doc.addEventListener('pointermove', handlePointerMove, { capture: true, passive: false });
  doc.addEventListener('pointerup', finishDrag, true);
  doc.addEventListener('pointercancel', finishDrag, true);
  doc.addEventListener('lostpointercapture', finishDrag, true);
  doc.addEventListener('dragstart', preventNativeDrag, true);
  doc.addEventListener('mouseover', handleMouseOver);
  doc.addEventListener('mouseout', handleMouseOut);
  doc.addEventListener('click', handleClick, true);
  doc.addEventListener('dblclick', handleDoubleClick, true);

  return () => {
    finishDrag();
    doc.removeEventListener('pointerdown', handlePointerDown, true);
    doc.removeEventListener('pointermove', handlePointerMove, true);
    doc.removeEventListener('pointerup', finishDrag, true);
    doc.removeEventListener('pointercancel', finishDrag, true);
    doc.removeEventListener('lostpointercapture', finishDrag, true);
    doc.removeEventListener('dragstart', preventNativeDrag, true);
    stopInlineEditing();
    doc.removeEventListener('mouseover', handleMouseOver);
    doc.removeEventListener('mouseout', handleMouseOut);
    doc.removeEventListener('click', handleClick, true);
    doc.removeEventListener('dblclick', handleDoubleClick, true);
  };
}

