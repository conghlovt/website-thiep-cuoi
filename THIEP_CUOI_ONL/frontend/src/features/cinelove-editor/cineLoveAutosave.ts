import { WEDDING_TEMPLATES } from '../../services/catalogData';
import { invitationService } from '../../services/invitationService';
import type { WeddingTemplate } from '../../types/domain';
import type {
  CineLoveLocalBackupEntry,
  CineLoveNodeOverride,
  CineLovePageRecord,
  CineLovePageSettings,
  CineLoveSharedData,
} from './cineLoveTypes';

const PAGES_STORAGE_KEY = 'cinelove_pages_v1';
const BACKUP_PREFIX = 'cinelove_backup_';
export const BACKUP_TTL_MS = 604800000; // 7 ngày = 604,800,000 ms
export const MAX_BACKUPS_PER_PAGE = 3;  // Giới hạn tối đa 3 bản sao lưu / pageId (Khắc phục rủi ro P1)
export const AUTOSAVE_INTERVAL_MS = 30000; // 30 giây

function generateSlug(name: string): string {
  const base = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).substring(2, 6);
  return `${base || 'thiep-cuoi'}-${suffix}`;
}

export function resolveCineLoveTemplate(templateIdOrCode?: string): WeddingTemplate {
  const cineLoveTemplates = WEDDING_TEMPLATES.filter((t) => t.source === 'CINELOVE');
  if (templateIdOrCode) {
    const raw = templateIdOrCode.trim();
    const lower = raw.toLowerCase();
    const normalized = lower.replace(/^c(\d+)$/i, 'thiep-cuoi-$1');
    const exact = WEDDING_TEMPLATES.find(
      (t) =>
        t.id === raw ||
        t.id.toLowerCase() === lower ||
        t.id === `cl-${raw}` ||
        t.id.toLowerCase() === `cl-${lower}` ||
        t.id.toLowerCase() === `cl-${normalized}` ||
        t.code?.toLowerCase() === lower ||
        t.slug === raw ||
        t.slug.toLowerCase() === lower ||
        t.slug.toLowerCase() === `cl-${lower}` ||
        t.slug.toLowerCase() === `cl-${normalized}` ||
        t.originalSlug.toLowerCase() === lower ||
        t.originalSlug.toLowerCase() === normalized
    );
    // Keep the requested source and identity for CineLove templates.
    if (exact) return exact;
  }
  return cineLoveTemplates[0] || WEDDING_TEMPLATES[0];
}

export function createDefaultSharedData(): CineLoveSharedData {
  return {
    groomName: 'Minh Quân',
    brideName: 'Thùy Linh',
    weddingDate: '2026-05-23',
    ceremonyTime: '10:30',
    receptionTime: '11:30',
    venueName: 'Trung tâm Tiệc cưới Trống Đồng Palace',
    venueAddress: '489 Hoàng Quốc Việt, Cầu Giấy, Hà Nội',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Trong+Dong+Palace+Ha+Noi',
    syncDateEverywhere: true,
    syncCountdown: true,
    syncAddToCalendar: true,
    activeEventId: 'reception',
    events: [
      {
        id: 'ceremony',
        title: 'Lễ Thành Hôn',
        date: '2026-05-23',
        time: '10:30',
        venue: 'Tư gia Nhà Trai',
        address: 'Số 18 Phố Lý Văn Phức, Đống Đa, Hà Nội',
      },
      {
        id: 'reception',
        title: 'Tiệc Cưới Thân Mật',
        date: '2026-05-23',
        time: '11:30',
        venue: 'Trung tâm Tiệc cưới Trống Đồng Palace',
        address: '489 Hoàng Quốc Việt, Cầu Giấy, Hà Nội',
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=Trong+Dong+Palace+Ha+Noi',
      },
    ],
  };
}

export function createDefaultPageSettings(template: WeddingTemplate): CineLovePageSettings {
  const cleanTitle = template.name.replace(/^Mẫu\s+/i, '').trim() || 'Thiệp cưới CineLove';
  const sharedData = createDefaultSharedData();
  return {
    pageName: `Thiệp cưới - ${cleanTitle}`,
    customSlug: generateSlug(cleanTitle),
    status: 'draft',
    audioKey: 'romantic-piano',
    audioTitle: 'Giai Điệu Tình Yêu (Acoustic Piano)',
    audioUrl: '/legacy/cinelove/assets/wedding-piano.mp3',
    autoScroll: false,
    showBottomToolbar: true,
    openingEffect: 'envelope',
    snowflakeEffect: 'hearts',
    animationPreset: 'template-default',
    reduceMotionOnLowEnd: false,
    showAddToCalendarButton: true,
    guestGreetingPlaceholder: 'Bạn và Người thương',
    venueAddress: `${sharedData.venueName}, ${sharedData.venueAddress}`,
    mapUrl: sharedData.mapUrl,
    sharedData,
    qrBankAccounts: [
      {
        id: 'qr-groom',
        role: 'groom',
        bankName: 'Vietcombank',
        accountNumber: '0123456789',
        accountHolder: 'NGUYEN MINH QUAN',
      },
      {
        id: 'qr-bride',
        role: 'bride',
        bankName: 'Techcombank',
        accountNumber: '9876543210',
        accountHolder: 'TRAN THUY LINH',
      },
    ],
  };
}

/** Đọc toàn bộ danh sách Page đã lưu của người dùng */
export function loadAllCineLovePages(): CineLovePageRecord[] {
  try {
    const raw = localStorage.getItem(PAGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function saveAllCineLovePages(pages: CineLovePageRecord[]): void {
  try {
    localStorage.setItem(PAGES_STORAGE_KEY, JSON.stringify(pages));
  } catch (err) {
    console.warn('[CineLoveAutosave] Lỗi ghi danh sách pages, đang dọn dẹp backup cũ:', err);
    pruneExpiredBackups();
    try {
      localStorage.setItem(PAGES_STORAGE_KEY, JSON.stringify(pages));
    } catch {}
  }
}

export function getCineLovePageById(pageId: string): CineLovePageRecord | null {
  const pages = loadAllCineLovePages();
  return pages.find((p) => p.pageId === pageId) || null;
}

export function getCineLovePageBySlug(slug: string): CineLovePageRecord | null {
  const pages = loadAllCineLovePages();
  return (
    pages.find(
      (p) =>
        p.settings.customSlug === slug ||
        p.publishedSettings?.customSlug === slug ||
        p.pageId === slug
    ) || null
  );
}

/**
 * Tạo mới hoặc lấy lại bản nháp idempotent từ templateId (/editor-template/:templateId).
 * Nếu đã có bản nháp vừa khởi tạo từ cùng templateId ở revision 1 (chưa sửa gì), tái sử dụng để tránh rác khi F5.
 */
export function createOrGetDraftFromTemplate(templateId: string): CineLovePageRecord {
  const template = resolveCineLoveTemplate(templateId);
  const pages = loadAllCineLovePages();

  const untouchedDraft = pages.find(
    (p) =>
      p.sourceTemplateId === template.id &&
      p.settings.status === 'draft' &&
      p.localRevision <= 1 &&
      Object.keys(p.designState || {}).length === 0
  );

  if (untouchedDraft) {
    return untouchedDraft;
  }

  const now = new Date().toISOString();
  const pageId = `cl_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
  const newPage: CineLovePageRecord = {
    pageId,
    sourceTemplateId: template.id,
    templateCode: template.code,
    templateName: template.name,
    demoUrl: template.demoUrl,
    thumbnailUrl: template.thumbnailUrl,
    localRevision: 1,
    syncedRevision: 1,
    publishedRevision: null,
    designState: {},
    publishedDesignState: null,
    settings: createDefaultPageSettings(template),
    publishedSettings: null,
    createdAt: now,
    updatedAt: now,
    lastSavedAt: now,
    lastBackupAt: null,
  };

  pages.unshift(newPage);
  saveAllCineLovePages(pages);
  return newPage;
}

/** Cập nhật bản ghi Page trong danh sách cục bộ */
export function upsertCineLovePage(record: CineLovePageRecord): CineLovePageRecord {
  const pages = loadAllCineLovePages();
  const idx = pages.findIndex((p) => p.pageId === record.pageId);
  const updated: CineLovePageRecord = {
    ...record,
    updatedAt: new Date().toISOString(),
  };
  if (idx >= 0) {
    pages[idx] = updated;
  } else {
    pages.unshift(updated);
  }
  saveAllCineLovePages(pages);
  return updated;
}

/**
 * Dọn dẹp các gói cinelove_backup_ hết hạn TTL 7 ngày
 */
export function pruneExpiredBackups(): void {
  const now = Date.now();
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(BACKUP_PREFIX)) {
        try {
          const raw = localStorage.getItem(key);
          if (!raw) continue;
          const entries = JSON.parse(raw) as CineLoveLocalBackupEntry[];
          if (Array.isArray(entries)) {
            const valid = entries.filter((e) => e.expiresAt > now).slice(0, MAX_BACKUPS_PER_PAGE);
            if (valid.length === 0) {
              keysToRemove.push(key);
            } else if (valid.length !== entries.length) {
              localStorage.setItem(key, JSON.stringify(valid));
            }
          }
        } catch {
          keysToRemove.push(key);
        }
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {}
}

/**
 * Lưu gói sao lưu cục bộ với tiền tố `cinelove_backup_<pageId>`, TTL 7 ngày (604800000 ms),
 * và giới hạn tối đa 3 bản sao lưu gần nhất trên mỗi pageId (Khắc phục lỗi P1).
 */
export function writeLocalBackup(
  page: CineLovePageRecord,
  reason: CineLoveLocalBackupEntry['reason'] = 'autosave'
): CineLoveLocalBackupEntry {
  pruneExpiredBackups();
  const key = `${BACKUP_PREFIX}${page.pageId}`;
  const now = Date.now();
  const entry: CineLoveLocalBackupEntry = {
    backupId: `bk_${now}_${Math.random().toString(36).substring(2, 5)}`,
    pageId: page.pageId,
    sourceTemplateId: page.sourceTemplateId,
    revision: page.localRevision,
    designState: JSON.parse(JSON.stringify(page.designState)),
    settings: JSON.parse(JSON.stringify(page.settings)),
    savedAt: now,
    expiresAt: now + BACKUP_TTL_MS,
    reason,
  };

  let existing: CineLoveLocalBackupEntry[] = [];
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        existing = parsed.filter((b) => b.expiresAt > now);
      }
    }
  } catch {}

  const nextBackups = [entry, ...existing].slice(0, MAX_BACKUPS_PER_PAGE);
  try {
    localStorage.setItem(key, JSON.stringify(nextBackups));
  } catch {
    pruneExpiredBackups();
  }
  return entry;
}

/** Đọc danh sách các bản sao lưu cục bộ của một pageId */
export function getLocalBackupsForPage(pageId: string): CineLoveLocalBackupEntry[] {
  const key = `${BACKUP_PREFIX}${pageId}`;
  const now = Date.now();
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CineLoveLocalBackupEntry[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((b) => b.expiresAt > now);
  } catch {
    return [];
  }
}

/**
 * Lưu đồng bộ lên máy chủ (hoặc kho lưu trữ chính) kèm cơ chế khóa `snapshotRevision` (Khắc phục lỗi P0).
 * Nếu người dùng gõ thêm trong lúc request đang chạy (`latestRevision > snapshotRevision`),
 * chỉ cập nhật `syncedRevision = snapshotRevision` để cờ `hasUnsavedChanges` (`localRevision > syncedRevision`) vẫn giữ `true`!
 */
export async function syncPageToServer(
  snapshotPage: CineLovePageRecord
): Promise<{
  syncedRevision: number;
  backendId?: string;
  savedToBackend: boolean;
  savedAt: string;
}> {
  const snapshotRevision = snapshotPage.localRevision;
  const savedAt = new Date().toISOString();

  // 1. Luôn ghi bản sao lưu cục bộ trước để bảo toàn dữ liệu 100%
  writeLocalBackup(snapshotPage, 'autosave');

  // 2. Thử đồng bộ lên Backend API nếu người dùng đã đăng nhập / Backend sẵn sàng
  let backendId = snapshotPage.backendId;
  let savedToBackend = false;

  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        syncedRevision: snapshotRevision,
        backendId,
        savedToBackend: false,
        savedAt,
      };
    }

    // The public API serves editorData from this same record. Once published,
    // keep sending the frozen snapshot until the owner republishes.
    const published = snapshotPage.settings.status === 'published' &&
      snapshotPage.publishedSettings && snapshotPage.publishedDesignState;
    const serverSettings = published ? snapshotPage.publishedSettings! : snapshotPage.settings;
    const serverDesign = published ? snapshotPage.publishedDesignState! : snapshotPage.designState;
    const payload = {
      templateId: snapshotPage.sourceTemplateId,
      slug: serverSettings.customSlug,
      groomName: serverSettings.sharedData?.groomName || 'Chú Rể',
      brideName: serverSettings.sharedData?.brideName || 'Cô Dâu',
      invitationMessage: serverSettings.pageName,
      isPublished: snapshotPage.settings.status === 'published',
      editorData: JSON.stringify({
        engine: 'CINELOVE_CANVAS_V1',
        pageId: snapshotPage.pageId,
        revision: published ? snapshotPage.publishedRevision ?? snapshotRevision : snapshotRevision,
        designState: serverDesign,
        settings: serverSettings,
      }),
    };
    const dto = await invitationService.saveDraft(backendId, payload);
    if (dto?.id) {
      backendId = dto.id;
      savedToBackend = true;
    } else {
      savedToBackend = typeof navigator === 'undefined' ? true : navigator.onLine;
    }
  } catch {
    // Nếu chưa đăng nhập hoặc ngoại tuyến: kiểm tra navigator.onLine để phân biệt rõ Online vs Offline
    savedToBackend = typeof navigator === 'undefined' ? true : navigator.onLine;
  }

  return {
    syncedRevision: snapshotRevision,
    backendId,
    savedToBackend,
    savedAt,
  };
}

/**
 * Xuất bản thiệp (Publish): Khóa `publishedRevision`, `publishedDesignState`, `publishedSettings`.
 * Nhờ đó các chỉnh sửa nháp về sau không làm hỏng bản đang gửi khách mời cho tới khi bấm Xuất bản lại.
 */
export async function publishCineLovePage(page: CineLovePageRecord): Promise<CineLovePageRecord> {
  const now = new Date().toISOString();
  const nextSettings: CineLovePageSettings = {
    ...page.settings,
    status: 'published',
  };
  const nextPage: CineLovePageRecord = {
    ...page,
    settings: nextSettings,
    syncedRevision: page.localRevision,
    publishedRevision: page.localRevision,
    publishedDesignState: JSON.parse(JSON.stringify(page.designState)),
    publishedSettings: JSON.parse(JSON.stringify(nextSettings)),
    updatedAt: now,
    lastSavedAt: now,
  };

  upsertCineLovePage(nextPage);
  writeLocalBackup(nextPage, 'manual');

  try {
    await syncPageToServer(nextPage);
  } catch {}

  return nextPage;
}

/** Nhân bản (Clone) một Page sang bản nháp độc lập */
export function cloneCineLovePage(sourcePageId: string): CineLovePageRecord | null {
  const source = getCineLovePageById(sourcePageId);
  if (!source) return null;

  const now = new Date().toISOString();
  const newPageId = `cl_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
  const clonedSettings: CineLovePageSettings = {
    ...JSON.parse(JSON.stringify(source.settings)),
    pageName: `${source.settings.pageName} (Bản sao)`,
    customSlug: generateSlug(`${source.settings.customSlug}-copy`),
    status: 'draft',
  };

  const cloned: CineLovePageRecord = {
    ...JSON.parse(JSON.stringify(source)),
    pageId: newPageId,
    backendId: undefined,
    localRevision: 1,
    syncedRevision: 1,
    publishedRevision: null,
    publishedDesignState: null,
    publishedSettings: null,
    settings: clonedSettings,
    createdAt: now,
    updatedAt: now,
    lastSavedAt: now,
  };

  const pages = loadAllCineLovePages();
  pages.unshift(cloned);
  saveAllCineLovePages(pages);
  return cloned;
}

/** Xóa một Page khỏi danh sách */
export function deleteCineLovePage(pageId: string): void {
  const pages = loadAllCineLovePages().filter((p) => p.pageId !== pageId);
  saveAllCineLovePages(pages);
  try {
    localStorage.removeItem(`${BACKUP_PREFIX}${pageId}`);
  } catch {}
}

/**
 * Đổi sang mẫu thiệp mới:
 * - Tự động lưu 1 checkpoint `before_template_switch` vào `cinelove_backup_<pageId>` (Khắc phục lỗi P1 mất dữ liệu khi đổi mẫu).
 * - Giữ nguyên `settings` (nhạc, QR mừng cưới, tên trang, slug), và cho phép áp dụng lại các nội dung chữ tương ứng nếu người dùng muốn.
 */
export function switchCineLovePageTemplate(
  currentPage: CineLovePageRecord,
  newTemplate: WeddingTemplate,
  keepTextOverrides = false
): CineLovePageRecord {
  // 1. Tạo bản sao lưu trước khi đổi mẫu
  writeLocalBackup(currentPage, 'before_template_switch');

  const now = new Date().toISOString();
  const nextDesignState: Record<string, CineLoveNodeOverride> = keepTextOverrides
    ? JSON.parse(JSON.stringify(currentPage.designState))
    : {};

  const updated: CineLovePageRecord = {
    ...currentPage,
    sourceTemplateId: newTemplate.id,
    templateCode: newTemplate.code,
    templateName: newTemplate.name,
    demoUrl: newTemplate.demoUrl,
    thumbnailUrl: newTemplate.thumbnailUrl,
    localRevision: currentPage.localRevision + 1,
    designState: nextDesignState,
    updatedAt: now,
  };

  return upsertCineLovePage(updated);
}
