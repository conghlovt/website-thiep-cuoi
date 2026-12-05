import { WEDDING_TEMPLATES } from '../../services/catalogData';
import { findWeddingTemplate } from '../../services/templateIdentity';
import { invitationService } from '../../services/invitationService';
import { ApiError, getStoredToken } from '../../services/apiClient';
import { isBackendIdentifier, resolveSaveTemplateId, SaveTemplateUnavailableError } from './cineLoveSaveSupport';
import type { WeddingTemplate } from '../../types/domain';
import type {
  CineLoveLocalBackupEntry,
  CineLoveNodeOverride,
  CineLovePageRecord,
  CineLovePageSettings,
  CineLoveSharedData,
  CineLoveSyncResult,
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
    const unified = findWeddingTemplate(templateIdOrCode);
    if (unified) return unified;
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
    return parsed.map((page: CineLovePageRecord) => isBackendIdentifier(page.backendId) ? page : { ...page, syncedRevision: 0 }).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  } catch {
    return [];
  }
}

function persistJson(key: string, value: unknown): boolean {
  let encoded: string;
  try {
    encoded = JSON.stringify(value);
  } catch { return false; }
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      localStorage.setItem(key, encoded);
      return localStorage.getItem(key) === encoded;
    } catch {}
    if (attempt === 0) pruneExpiredBackups();
  }
  return false;
}

export function saveAllCineLovePages(pages: CineLovePageRecord[]): boolean {
  return persistJson(PAGES_STORAGE_KEY, pages);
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
    syncedRevision: 0,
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

  const result = tryUpsertCineLovePage(newPage);
  return result.savedLocally ? result.page : { ...result.page, lastSavedAt: null };
}

/** Cập nhật bản ghi Page trong danh sách cục bộ */
export function upsertCineLovePage(record: CineLovePageRecord): CineLovePageRecord {
  return tryUpsertCineLovePage(record).page;
}

/** A failed write is explicit; the compatibility upsert above still returns the page. */
export function tryUpsertCineLovePage(record: CineLovePageRecord): { page: CineLovePageRecord; savedLocally: boolean; errorMessage?: string } {
  let pages: CineLovePageRecord[];
  try {
    const raw = localStorage.getItem(PAGES_STORAGE_KEY);
    const value = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(value)) throw new Error('Invalid page store');
    pages = value;
  } catch {
    const errorMessage = 'Không thể đọc kho nháp trên thiết bị. Vui lòng giữ trang này mở.';
    return { page: { ...record, localPersistenceError: errorMessage }, savedLocally: false, errorMessage };
  }
  const idx = pages.findIndex((p) => p.pageId === record.pageId);
  // An asynchronous save must never replace a newer draft already on the device.
  if (idx >= 0 && pages[idx].localRevision > record.localRevision) return { page: pages[idx], savedLocally: true };
  const updated: CineLovePageRecord = {
    ...record,
    updatedAt: new Date().toISOString(),
    localPersistenceError: undefined,
  };
  if (idx >= 0) {
    pages[idx] = updated;
  } else {
    pages.unshift(updated);
  }
  const savedLocally = saveAllCineLovePages(pages);
  const errorMessage = 'Không thể lưu nháp trên thiết bị. Bộ nhớ có thể đã đầy hoặc bị chặn.';
  return { page: savedLocally ? updated : { ...updated, localPersistenceError: errorMessage }, savedLocally, ...(!savedLocally ? { errorMessage } : {}) };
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
): CineLoveLocalBackupEntry | null {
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
  return persistJson(key, nextBackups) ? entry : null;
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
): Promise<CineLoveSyncResult> {
  const snapshot = JSON.parse(JSON.stringify(snapshotPage)) as CineLovePageRecord;
  const token = getStoredToken();
  return queuedSave(snapshot.pageId, token, () => saveSnapshot(snapshot, token, true));
}

const saveQueues = new Map<string, Promise<unknown>>();
async function queuedSave<T>(pageId: string, token: string | null, work: () => Promise<T>): Promise<T> {
  const key = `${token || 'device'}:${pageId}`;
  const previous = saveQueues.get(key) || Promise.resolve();
  const pending = previous.catch(() => {}).then(work);
  saveQueues.set(key, pending);
  try { return await pending; }
  finally { if (saveQueues.get(key) === pending) saveQueues.delete(key); }
}

function acknowledgedRevision(page: CineLovePageRecord): number {
  return isBackendIdentifier(page.backendId) ? Math.max(0, Math.min(page.localRevision, page.syncedRevision || 0)) : 0;
}

function saveDate(page: CineLovePageRecord): string {
  const shared = page.settings.sharedData;
  const date = shared?.weddingDate || '';
  const time = shared?.ceremonyTime || shared?.receptionTime || '00:00';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('Vui lòng kiểm tra ngày và giờ lễ trước khi đồng bộ.');
  const value = `${date}T${time}:00+07:00`;
  if (!Number.isFinite(Date.parse(value))) throw new Error('Vui lòng kiểm tra ngày lễ trước khi đồng bộ.');
  return value;
}

/** persistBeforeAck=false keeps a pending publication out of the local public snapshot. */
async function saveSnapshot(snapshot: CineLovePageRecord, token: string | null, persistBeforeAck: boolean, localBase?: CineLovePageRecord): Promise<CineLoveSyncResult> {
  const savedAt = new Date().toISOString();
  const prior = getCineLovePageById(snapshot.pageId);
  // A draft queued before a publication finished must not undo that publication.
  if (persistBeforeAck && prior?.settings.status === 'published' && prior.publishedRevision !== null && prior.publishedSettings && prior.publishedDesignState
    && (snapshot.publishedRevision === null || prior.publishedRevision >= snapshot.publishedRevision)) {
    snapshot = {
      ...snapshot, settings: { ...snapshot.settings, status: 'published' },
      publishedRevision: prior.publishedRevision, publishedSettings: prior.publishedSettings, publishedDesignState: prior.publishedDesignState,
      publishedSourceTemplateId: prior.publishedSourceTemplateId, publishedTemplateCode: prior.publishedTemplateCode,
    };
  }
  let backendId = isBackendIdentifier(prior?.backendId) ? prior.backendId : isBackendIdentifier(snapshot.backendId) ? snapshot.backendId : undefined;
  const priorAck = backendId ? Math.max(acknowledgedRevision(snapshot), prior ? acknowledgedRevision(prior) : 0) : 0;
  let savedLocally = false;
  if (persistBeforeAck) {
    writeLocalBackup(snapshot, 'autosave');
    savedLocally = tryUpsertCineLovePage({ ...snapshot, backendId, syncedRevision: priorAck, lastSavedAt: savedAt }).savedLocally;
  }
  const failure = (failureReason: CineLoveSyncResult['failureReason'], errorMessage: string): CineLoveSyncResult => ({
    syncedRevision: priorAck, backendId, savedToBackend: false, savedLocally, savedAt, failureReason, errorMessage,
  });
  const sameAccount = () => !!token && getStoredToken() === token;
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return failure('offline', 'Đang ngoại tuyến. Chưa thể đồng bộ lên máy chủ.');
    }
    if (!sameAccount()) return failure('unauthorized', 'Vui lòng đăng nhập để đồng bộ thiệp vào tài khoản.');
    // Public editorData must remain the last explicitly published snapshot.
    const published = snapshot.settings.status === 'published' && snapshot.publishedSettings && snapshot.publishedDesignState && snapshot.publishedRevision !== null;
    const serverSettings = published ? snapshot.publishedSettings! : snapshot.settings;
    const serverDesign = published ? snapshot.publishedDesignState! : snapshot.designState;
    const serverRevision = published ? snapshot.publishedRevision! : snapshot.localRevision;
    const sourceTemplateId = published ? snapshot.publishedSourceTemplateId || snapshot.sourceTemplateId : snapshot.sourceTemplateId;
    const templateCode = published ? snapshot.publishedTemplateCode || snapshot.templateCode : snapshot.templateCode;
    const templateId = await resolveSaveTemplateId({ ...snapshot, sourceTemplateId, templateCode });
    if (!sameAccount()) return failure('unauthorized', 'Tài khoản đã thay đổi. Chưa cập nhật xác nhận đồng bộ.');
    const payload = {
      templateId,
      slug: serverSettings.customSlug,
      groomName: serverSettings.sharedData?.groomName || '',
      brideName: serverSettings.sharedData?.brideName || '',
      weddingDate: saveDate({ ...snapshot, settings: serverSettings }),
      venueName: serverSettings.sharedData?.venueName || '',
      venueAddress: serverSettings.sharedData?.venueAddress || '',
      mapUrl: serverSettings.sharedData?.mapUrl || serverSettings.mapUrl || '',
      invitationMessage: serverSettings.pageName,
      isPublished: snapshot.settings.status === 'published',
      editorData: JSON.stringify({
        engine: 'CINELOVE_CANVAS_V1',
        sourceTemplateId,
        templateCode,
        pageId: snapshot.pageId,
        revision: serverRevision,
        designState: serverDesign,
        settings: serverSettings,
      }),
    };
    if (!backendId) {
      const created = await invitationService.saveDraft(undefined, payload);
      if (!sameAccount()) return failure('unauthorized', 'Tài khoản đã thay đổi. Chưa cập nhật xác nhận đồng bộ.');
      if (!isBackendIdentifier(created?.id)) return failure('invalid-response', 'Máy chủ chưa trả xác nhận lưu hợp lệ.');
      backendId = created.id;
      // POST creates identity/basic fields only. Persist its ID without claiming
      // editorData was saved, so a failed PUT retries the same record.
      if (persistBeforeAck || localBase) {
        const latest = getCineLovePageById(snapshot.pageId) || localBase || snapshot;
        savedLocally = tryUpsertCineLovePage({ ...latest, backendId, syncedRevision: priorAck }).savedLocally;
      }
    }
    const dto = await invitationService.saveDraft(backendId, payload);
    if (!sameAccount()) return failure('unauthorized', 'Tài khoản đã thay đổi. Chưa cập nhật xác nhận đồng bộ.');
    if (!isBackendIdentifier(dto?.id) || dto.id !== backendId || (dto.templateId && dto.templateId !== templateId) || (payload.isPublished && dto.isPublished === false)) {
      return failure('invalid-response', 'Máy chủ chưa trả xác nhận lưu hợp lệ.');
    }
    const syncedRevision = Math.max(priorAck, serverRevision);
    if (persistBeforeAck) {
      const latest = getCineLovePageById(snapshot.pageId) || snapshot;
      savedLocally = tryUpsertCineLovePage({ ...latest, backendId, syncedRevision: Math.max(acknowledgedRevision(latest), syncedRevision), lastSavedAt: savedAt }).savedLocally;
    }
    return {
      syncedRevision, backendId, savedToBackend: true, savedLocally, savedAt,
      ...(!savedLocally && persistBeforeAck ? { failureReason: 'storage' as const, errorMessage: 'Đã lưu trên máy chủ nhưng chưa lưu được bản nháp trên thiết bị.' } : {}),
    };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return failure('unauthorized', 'Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại để đồng bộ.');
    if (error instanceof SaveTemplateUnavailableError) return failure('template-unavailable', error.message);
    return failure('server', 'Chưa thể đồng bộ lên máy chủ. Vui lòng thử lưu lại.');
  }
}

/**
 * Xuất bản thiệp (Publish): Khóa `publishedRevision`, `publishedDesignState`, `publishedSettings`.
 * Nhờ đó các chỉnh sửa nháp về sau không làm hỏng bản đang gửi khách mời cho tới khi bấm Xuất bản lại.
 */
export async function publishCineLovePage(page: CineLovePageRecord): Promise<CineLovePageRecord> {
  const snapshot = JSON.parse(JSON.stringify(page)) as CineLovePageRecord;
  const now = new Date().toISOString();
  const nextSettings: CineLovePageSettings = {
    ...snapshot.settings,
    status: 'published',
  };
  const nextPage: CineLovePageRecord = {
    ...snapshot,
    settings: nextSettings,
    publishedRevision: snapshot.localRevision,
    publishedSourceTemplateId: snapshot.sourceTemplateId,
    publishedTemplateCode: snapshot.templateCode,
    publishedDesignState: JSON.parse(JSON.stringify(snapshot.designState)),
    publishedSettings: JSON.parse(JSON.stringify(nextSettings)),
    updatedAt: now,
    lastSavedAt: now,
  };

  writeLocalBackup(snapshot, 'manual');
  const token = getStoredToken();
  return queuedSave(snapshot.pageId, token, async () => {
    const result = await saveSnapshot(nextPage, token, false, snapshot);
    if (!result.savedToBackend) throw new Error(result.errorMessage || 'Chưa thể xuất bản thiệp lên máy chủ.');
    const latest = getCineLovePageById(snapshot.pageId) || snapshot;
    const published: CineLovePageRecord = {
      ...latest,
      backendId: result.backendId,
      settings: { ...latest.settings, status: 'published' },
      syncedRevision: Math.max(acknowledgedRevision(latest), result.syncedRevision),
      publishedRevision: nextPage.publishedRevision,
      publishedSourceTemplateId: nextPage.publishedSourceTemplateId,
      publishedTemplateCode: nextPage.publishedTemplateCode,
      publishedSettings: nextPage.publishedSettings,
      publishedDesignState: nextPage.publishedDesignState,
      lastSavedAt: result.savedAt,
      updatedAt: now,
    };
    const stored = tryUpsertCineLovePage(published);
    writeLocalBackup(published, 'manual');
    return { ...stored.page, ...(!stored.savedLocally ? { localPersistenceError: stored.errorMessage } : { localPersistenceError: undefined }) };
  });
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
    syncedRevision: 0,
    publishedRevision: null,
    publishedSourceTemplateId: undefined,
    publishedTemplateCode: undefined,
    publishedDesignState: null,
    publishedSettings: null,
    settings: clonedSettings,
    createdAt: now,
    updatedAt: now,
    lastSavedAt: now,
  };

  const pages = loadAllCineLovePages();
  pages.unshift(cloned);
  return saveAllCineLovePages(pages) ? cloned : null;
}

/** Xóa một Page khỏi danh sách */
export function deleteCineLovePage(pageId: string): void {
  const pages = loadAllCineLovePages().filter((p) => p.pageId !== pageId);
  if (!saveAllCineLovePages(pages)) return;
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
  const backup = writeLocalBackup(currentPage, 'before_template_switch');
  if (!backup) throw new Error('Chưa lưu được bản sao lưu trên thiết bị. Chưa đổi mẫu để giữ nguyên thiệp hiện tại.');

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
    lastBackupAt: new Date(backup.savedAt).toISOString(),
  };

  const result = tryUpsertCineLovePage(updated);
  if (!result.savedLocally) throw new Error(result.errorMessage);
  return result.page;
}
