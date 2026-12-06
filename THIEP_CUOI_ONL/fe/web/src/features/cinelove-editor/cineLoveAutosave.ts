import { editorBackupPrefix, editorOwnerScope, editorPagesKey } from './editorStorage';
import { WEDDING_TEMPLATES } from '../../services/catalogData';
import { findWeddingTemplate } from '../../services/templateIdentity';
import { invitationService } from '../../services/invitationService';
import { ApiError, getStoredToken } from '../../services/apiClient';
import { cloudInvitationRecord } from './editorCloudRecord';
import { weddingEventInstant } from './editorEvents';
import { isBackendIdentifier, resolveSaveTemplateId, SaveTemplateUnavailableError } from './cineLoveSaveSupport';
import type { WeddingTemplate } from '../../types/domain';
import type {
  CineLoveLocalBackupEntry,
  CineLovePageRecord,
  CineLovePageSettings,
  CineLoveSharedData,
  CineLoveSyncResult,
} from './cineLoveTypes';

export const BACKUP_TTL_MS = 604800000; // 7 ngày = 604,800,000 ms
export const MAX_BACKUPS_PER_PAGE = 3;  // Giới hạn tối đa 3 bản sao lưu / pageId (Khắc phục rủi ro P1)
export const AUTOSAVE_INTERVAL_MS = 30000; // 30 giây
const localRuntime = globalThis as typeof globalThis & { __loveaEditorWriterId?: string };
const localWriterId = localRuntime.__loveaEditorWriterId ??= crypto.randomUUID();
const ownServerAcks = new Map<string, { backendId: string; serverRevision: number; syncedRevision: number }>();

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
    throw new Error("Unknown wedding template");
  }
  return WEDDING_TEMPLATES.find((t) => t.source === 'CINELOVE') || WEDDING_TEMPLATES[0];
}

export function createDefaultSharedData(): CineLoveSharedData {
  return {
    groomName: '', brideName: '', weddingDate: '', ceremonyTime: '', receptionTime: '',
    venueName: '', venueAddress: '', mapUrl: '',
    syncDateEverywhere: true, syncCountdown: true, syncAddToCalendar: true,
    activeEventId: 'reception', events: [],
  };
}

export function createDefaultPageSettings(template: WeddingTemplate): CineLovePageSettings {
  const cleanTitle = template.name.replace(/^Mẫu\s+/i, '').trim() || 'Thiệp cưới CineLove';
  const sharedData = createDefaultSharedData();
  return {
    pageName: `Thiệp cưới - ${cleanTitle}`,
    customSlug: generateSlug(cleanTitle),
    status: 'draft',
    audioKey: 'template-default',
    audioTitle: 'Theo mẫu gốc',
    audioUrl: '',
    autoScroll: false,
    showBottomToolbar: true,
    openingEffect: 'envelope',
    snowflakeEffect: 'none',
    animationPreset: 'template-default',
    reduceMotionOnLowEnd: false,
    showAddToCalendarButton: true,
    rsvpEnabled: true, wishesEnabled: true, wishModeration: false,
    guestGreetingPlaceholder: 'Bạn và Người thương',
    venueAddress: [sharedData.venueName, sharedData.venueAddress].filter(Boolean).join(', '),
    mapUrl: sharedData.mapUrl,
    sharedData,
    qrBankAccounts: [],
    giftEnabled: false,
    giftConfirmed: false,
  };
}

/** Đọc toàn bộ danh sách Page đã lưu của người dùng */
export function loadAllCineLovePages(): CineLovePageRecord[] {
  try {
    const raw = localStorage.getItem(editorPagesKey());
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
  return persistJson(editorPagesKey(), pages);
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
    schemaVersion: 2, sourceDefaultsPending: true,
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
  if (record.ownerId && record.ownerId !== editorOwnerScope()) {
    const errorMessage = 'Bản nháp thuộc tài khoản khác.';
    return { page: { ...record, localPersistenceError: errorMessage }, savedLocally: false, errorMessage };
  }
  let pages: CineLovePageRecord[];
  try {
    const raw = localStorage.getItem(editorPagesKey());
    const value = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(value)) throw new Error('Invalid page store');
    pages = value;
  } catch {
    const errorMessage = 'Không thể đọc kho nháp trên thiết bị. Vui lòng giữ trang này mở.';
    return { page: { ...record, localPersistenceError: errorMessage }, savedLocally: false, errorMessage };
  }
  const idx = pages.findIndex((p) => p.pageId === record.pageId);
  // An asynchronous save must never replace a newer draft already on the device.
  const prior = idx >= 0 ? pages[idx] : undefined;
  const sameWriter = !prior?.localWriterId || prior.localWriterId === localWriterId;
  if (prior && sameWriter && prior.localRevision > record.localRevision) return { page: prior, savedLocally: true };
  if (prior && !sameWriter && JSON.stringify([prior.sourceTemplateId, prior.settings, prior.designState]) !== JSON.stringify([record.sourceTemplateId, record.settings, record.designState])) {
    if (!writeLocalBackup(prior, 'recovery')) {
      const errorMessage = 'Chưa sao lưu được bản đang sửa ở tab khác. Giữ nguyên nội dung hiện tại và kiểm tra bộ nhớ thiết bị.';
      return { page: { ...record, localPersistenceError: errorMessage }, savedLocally: false, errorMessage };
    }
  }
  const updated: CineLovePageRecord = {
    ...record,
    localWriterId,
    ...(sameWriter && prior?.backendId && prior.backendId === record.backendId ? {
      serverRevision: Math.max(prior.serverRevision ?? 0, record.serverRevision ?? 0),
      serverPublishedRevision: prior.serverPublishedRevision == null && record.serverPublishedRevision == null ? null : Math.max(prior.serverPublishedRevision ?? 0, record.serverPublishedRevision ?? 0),
    } : {}),
    ownerId: editorOwnerScope(),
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
      if (key && key.startsWith(editorBackupPrefix())) {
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
  if (page.ownerId && page.ownerId !== editorOwnerScope()) return null;
  pruneExpiredBackups();
  const key = `${editorBackupPrefix()}${page.pageId}`;
  const now = Date.now();
  const entry: CineLoveLocalBackupEntry = {
    schemaVersion: page.schemaVersion, manifestVersion: page.manifestVersion,
    backupId: `bk_${now}_${Math.random().toString(36).substring(2, 5)}`,
    pageId: page.pageId,
    sourceTemplateId: page.sourceTemplateId,
    templateCode: page.templateCode, templateName: page.templateName,
    demoUrl: page.demoUrl, thumbnailUrl: page.thumbnailUrl, serverRevision: page.serverRevision,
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

  // Reserve one checkpoint across routine autosaves, so trying a new template
  // cannot silently evict the last full pre-switch/recovery document.
  const critical = reason === 'autosave' ? existing.find(item => item.reason === 'before_template_switch' || item.reason === 'recovery') : undefined;
  const candidates = [entry, ...existing];
  const nextBackups = critical ? [...candidates.filter(item => item.backupId !== critical.backupId).slice(0, MAX_BACKUPS_PER_PAGE - 1), critical] : candidates.slice(0, MAX_BACKUPS_PER_PAGE);
  return persistJson(key, nextBackups) ? entry : null;
}

/** Đọc danh sách các bản sao lưu cục bộ của một pageId */
export function getLocalBackupsForPage(pageId: string): CineLoveLocalBackupEntry[] {
  const key = `${editorBackupPrefix()}${pageId}`;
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
const cloudRestoreBarriers = new Map<string, number>();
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

function saveDate(page: CineLovePageRecord): string | undefined {
  const date = page.settings.sharedData?.weddingDate || '';
  if (!date) return undefined; // An incomplete private draft is valid; publish has its own gate.
  const time = page.settings.sharedData?.ceremonyTime || page.settings.sharedData?.receptionTime || '00:00';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('Ngày hoặc giờ lễ chưa hợp lệ.');
  const value = weddingEventInstant({ date, time, timezone: page.settings.sharedData?.timezone });
  if (!value) throw new Error('Ngày, giờ hoặc múi giờ lễ chưa hợp lệ. Giờ đổi mùa cần chọn thời điểm không trùng hoặc khuyết.');
  return value.toISOString();
}

/** The server owns draft revisions. Local revisions track keystrokes, never a CAS token. */
async function saveSnapshot(snapshot: CineLovePageRecord, token: string | null, persistBeforeAck: boolean): Promise<CineLoveSyncResult> {
  const savedAt = new Date().toISOString();
  if (snapshot.ownerId && snapshot.ownerId !== editorOwnerScope()) return { syncedRevision: snapshot.syncedRevision, savedToBackend: false, savedLocally: false, savedAt, failureReason: 'unauthorized', errorMessage: 'Tài khoản đã thay đổi. Chưa chuyển bản nháp sang tài khoản mới.' };
  const prior = getCineLovePageById(snapshot.pageId);
  const ackKey = `${token}:${snapshot.pageId}`;
  const ownAck = ownServerAcks.get(ackKey);
  const backendId = ownAck?.backendId || (isBackendIdentifier(snapshot.backendId) ? snapshot.backendId : prior?.localWriterId === localWriterId && isBackendIdentifier(prior.backendId) ? prior.backendId : undefined);
  const priorAck = backendId ? Math.max(acknowledgedRevision(snapshot), ownAck?.syncedRevision || 0) : 0;
  let savedLocally = false;
  if (persistBeforeAck) {
    writeLocalBackup(snapshot, 'autosave');
    savedLocally = tryUpsertCineLovePage({ ...snapshot, backendId, syncedRevision: priorAck }).savedLocally;
  }
  const failure = (failureReason: CineLoveSyncResult['failureReason'], errorMessage: string): CineLoveSyncResult => ({
    syncedRevision: priorAck, backendId, savedToBackend: false, savedLocally, savedAt, failureReason, errorMessage,
  });
  if (prior && snapshot.localRevision < (cloudRestoreBarriers.get(`${token}:${snapshot.pageId}`) || 0)) {
    return { syncedRevision: prior.syncedRevision, backendId: prior.backendId, serverRevision: prior.serverRevision,
      canonicalSlug: prior.settings.customSlug, savedToBackend: prior.syncedRevision >= prior.localRevision, savedLocally: true, savedAt: prior.lastSavedAt || savedAt };
  }
  const sameAccount = () => !!token && getStoredToken() === token;
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return failure('offline', 'Đang ngoại tuyến. Bản nháp trên thiết bị được giữ nguyên.');
    if (!sameAccount()) return failure('unauthorized', 'Vui lòng đăng nhập để lưu vào tài khoản.');
    const templateId = await resolveSaveTemplateId(snapshot);
    if (!sameAccount()) return failure('unauthorized', 'Tài khoản đã thay đổi. Chưa đồng bộ bản nháp.');
    // Read the acknowledgement at execution time, after any earlier queued save.
    const expectedRevision = ownAck || snapshot.serverRevision !== undefined
      ? Math.max(ownAck?.serverRevision ?? 0, snapshot.serverRevision ?? 0) : undefined;
    if (backendId && !Number.isSafeInteger(expectedRevision)) return failure('conflict', 'Cần tải phiên bản máy chủ trước khi lưu tiếp. Bản nháp trên thiết bị vẫn được giữ.');
    const payload = {
      templateId, expectedRevision,
      slug: snapshot.settings.customSlug,
      groomName: snapshot.settings.sharedData?.groomName || '',
      brideName: snapshot.settings.sharedData?.brideName || '',
      weddingDate: saveDate(snapshot),
      venueName: snapshot.settings.sharedData?.venueName || '',
      venueAddress: snapshot.settings.sharedData?.venueAddress || '',
      mapUrl: snapshot.settings.sharedData?.mapUrl || snapshot.settings.mapUrl || '',
      envelopeGreeting: snapshot.settings.guestGreetingPlaceholder,
      editorData: JSON.stringify({
        engine: 'CINELOVE_CANVAS_V1', schemaVersion: snapshot.schemaVersion || 1, manifestVersion: snapshot.manifestVersion, sourceTemplateId: snapshot.sourceTemplateId,
        templateCode: snapshot.templateCode, pageId: snapshot.pageId,
        revision: snapshot.localRevision, designState: snapshot.designState, settings: snapshot.settings,
      }),
    };
    const dto = await invitationService.saveDraft(backendId, payload);
    if (!sameAccount()) return failure('unauthorized', 'Tài khoản đã thay đổi. Chưa cập nhật xác nhận lưu.');
    if (!isBackendIdentifier(dto?.id) || (backendId && dto.id !== backendId) || dto.templateId !== templateId || !Number.isSafeInteger(dto.draftRevision)) {
      return failure('invalid-response', 'Máy chủ chưa trả xác nhận lưu hợp lệ.');
    }
    const syncedRevision = Math.max(priorAck, snapshot.localRevision);
    ownServerAcks.set(ackKey, { backendId: dto.id, serverRevision: dto.draftRevision!, syncedRevision });
    const storedLatest = getCineLovePageById(snapshot.pageId);
    const latest = storedLatest?.localWriterId === localWriterId ? storedLatest : snapshot;
    const settings = latest.settings.customSlug === snapshot.settings.customSlug ? { ...latest.settings, customSlug: dto.slug } : latest.settings;
    savedLocally = tryUpsertCineLovePage({
      ...latest, backendId: dto.id, ownerId: dto.userId || editorOwnerScope(),
      serverRevision: dto.draftRevision, serverPublishedRevision: dto.publishedRevision,
      settings, syncedRevision: Math.max(acknowledgedRevision(latest), syncedRevision), lastSavedAt: savedAt,
    }).savedLocally;
    return { syncedRevision, backendId: dto.id, serverRevision: dto.draftRevision, canonicalSlug: dto.slug, savedToBackend: true, savedLocally, savedAt,
      ...(!savedLocally ? { failureReason: 'storage' as const, errorMessage: 'Đã lưu trên máy chủ; chưa ghi được bản sao trên thiết bị.' } : {}),
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return failure('conflict', 'Có phiên bản mới hơn trên máy chủ. Hãy đối chiếu trước khi lưu; bản nháp hiện tại được giữ nguyên.');
    if (error instanceof ApiError && error.status === 401) return failure('unauthorized', 'Phiên đăng nhập đã hết hạn. Bản nháp trên thiết bị được giữ nguyên.');
    if (error instanceof SaveTemplateUnavailableError) return failure('template-unavailable', error.message);
    return failure('server', error instanceof Error ? error.message : 'Chưa thể đồng bộ. Vui lòng thử lưu lại.');
  }
}

/** Save latest draft, then atomically publish that exact acknowledged revision. */
export async function publishCineLovePage(page: CineLovePageRecord, confirmWarnings = false): Promise<CineLovePageRecord> {
  const snapshot = structuredClone(page);
  writeLocalBackup(snapshot, 'manual');
  const token = getStoredToken();
  return queuedSave(snapshot.pageId, token, async () => {
    const result = await saveSnapshot(snapshot, token, true);
    if (!result.savedToBackend || !result.backendId || result.serverRevision === undefined) throw new Error(result.errorMessage || 'Chưa lưu được bản nháp.');
    if (!token || token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Chưa xuất bản.');
    const dto = await invitationService.publishInvitation(result.backendId, result.serverRevision, confirmWarnings);
    if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Hãy kiểm tra lại trạng thái xuất bản.');
    if (!dto.isPublished || dto.publishedRevision !== result.serverRevision || !dto.publishedSnapshot) throw new Error('Máy chủ chưa xác nhận phiên bản công khai.');
    const frozen = JSON.parse(dto.publishedSnapshot);
    const document = JSON.parse(frozen.editorData);
    const latest = getCineLovePageById(snapshot.pageId) || snapshot;
    const published: CineLovePageRecord = {
      ...latest, backendId: dto.id, serverRevision: dto.draftRevision, serverPublishedRevision: dto.publishedRevision,
      settings: { ...latest.settings, status: 'published', customSlug: dto.slug },
      publishedRevision: document.revision,
      publishedSourceTemplateId: document.sourceTemplateId, publishedTemplateCode: document.templateCode,
      publishedSettings: { ...document.settings, customSlug: dto.slug, status: 'published' },
      publishedDesignState: document.designState, lastSavedAt: result.savedAt,
    };
    const stored = tryUpsertCineLovePage(published);
    writeLocalBackup(published, 'manual');
    return stored.page;
  });
}

export function restoreCineLoveBackup(page: CineLovePageRecord, entry: CineLoveLocalBackupEntry): CineLovePageRecord {
  const template = WEDDING_TEMPLATES.find(template => template.id === entry.sourceTemplateId);
  if (!template || entry.pageId !== page.pageId) throw new Error('Không tìm thấy mẫu gốc hoặc bản sao lưu không thuộc thiệp này.');
  if (!writeLocalBackup(page, 'recovery')) throw new Error('Chưa sao lưu được bản hiện tại nên chưa khôi phục bản cũ.');
  return upsertCineLovePage({ ...page, localRevision: page.localRevision + 1,
    sourceTemplateId: entry.sourceTemplateId, sourceDefaultsPending: false, schemaVersion: entry.schemaVersion, manifestVersion: entry.manifestVersion,
    templateCode: entry.templateCode || template.code, templateName: entry.templateName || template.name,
    demoUrl: entry.demoUrl || template.demoUrl, thumbnailUrl: entry.thumbnailUrl || template.thumbnailUrl,
    designState: structuredClone(entry.designState),
    settings: { ...structuredClone(entry.settings), status: page.settings.status, customSlug: page.serverPublishedRevision != null ? page.settings.customSlug : entry.settings.customSlug },
    updatedAt: new Date().toISOString() });
}

/** Hiding a link changes server lifecycle state, not the editable document/history. */
export async function unpublishCineLovePage(page: CineLovePageRecord): Promise<CineLovePageRecord> {
  const token = getStoredToken();
  return queuedSave(page.pageId, token, async () => {
    const latest = getCineLovePageById(page.pageId) || page;
    if (!token || token !== getStoredToken() || latest.ownerId !== editorOwnerScope()) throw new Error('Vui lòng đăng nhập lại để tạm ẩn thiệp.');
    if (!isBackendIdentifier(latest.backendId) || !Number.isSafeInteger(latest.serverRevision)) throw new Error('Cần tải phiên bản máy chủ trước khi tạm ẩn.');
    const dto = await invitationService.unpublishInvitation(latest.backendId, latest.serverRevision!);
    if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Hãy kiểm tra lại trạng thái link.');
    if (dto.id !== latest.backendId || dto.isPublished || !Number.isSafeInteger(dto.draftRevision)) throw new Error('Máy chủ chưa xác nhận tạm ẩn thiệp.');
    const current = getCineLovePageById(page.pageId) || latest;
    return tryUpsertCineLovePage({ ...current, serverRevision: dto.draftRevision, serverPublishedRevision: dto.publishedRevision,
      settings: { ...current.settings, status: 'expired' } }).page;
  });
}

/** Recover as a new private draft revision. The backend alone owns the frozen public snapshot. */
export async function restoreCineLoveCloudRevision(page: CineLovePageRecord, revisionId: string, getCurrent = () => getCineLovePageById(page.pageId)): Promise<{ page: CineLovePageRecord; applied: boolean }> {
  const token = getStoredToken();
  return queuedSave(page.pageId, token, async () => {
    const before = getCurrent() || page;
    if (!token || token !== getStoredToken() || before.ownerId !== editorOwnerScope()) throw new Error('Đăng nhập lại tài khoản sở hữu để khôi phục.');
    if (!before.backendId || !Number.isSafeInteger(before.serverRevision)) throw new Error('Lưu bản nháp lên tài khoản trước khi khôi phục.');
    if (!writeLocalBackup(before, 'recovery')) throw new Error('Chưa sao lưu được bản hiện tại. Chưa khôi phục bản cũ.');
    const dto = await invitationService.restoreRevision(before.backendId, revisionId, before.serverRevision!);
    if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Hãy mở lại thiệp để kiểm tra phiên bản máy chủ.');
    if (dto.id !== before.backendId || dto.userId !== before.ownerId || dto.draftRevision !== before.serverRevision! + 1) throw new Error('Máy chủ chưa xác nhận khôi phục đúng phiên bản.');
    const restored = await cloudInvitationRecord(dto, before.pageId);
    if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Chưa tải bản khôi phục lên thiết bị.');
    const current = getCurrent() || before;
    const applied = current.localRevision === before.localRevision;
    const revision = Math.max(current.localRevision, restored.localRevision) + 1;
    const result = applied ? { ...restored, localRevision: revision, syncedRevision: revision, lastBackupAt: new Date().toISOString() }
      : { ...current, serverRevision: dto.draftRevision, serverPublishedRevision: dto.publishedRevision, syncedRevision: Math.min(current.syncedRevision, current.localRevision - 1) };
    cloudRestoreBarriers.set(`${token}:${page.pageId}`, applied ? revision : before.localRevision + 1);
    const stored = tryUpsertCineLovePage(result);
    if (!stored.savedLocally) throw new Error('Máy chủ đã khôi phục; chưa ghi được bản sao trên thiết bị. Giữ trang mở và tải lại lịch sử.');
    return { page: stored.page, applied };
  });
}

/** Explicit conflict resolution: back up local work, optionally keep a separate private copy, then load the actual cloud draft. */
export async function loadLatestCineLoveCloudDraft(page: CineLovePageRecord, keepCopy: boolean, getCurrent = () => getCineLovePageById(page.pageId)): Promise<{ page: CineLovePageRecord; copy: CineLovePageRecord | null }> {
  const token = getStoredToken();
  return queuedSave(page.pageId, token, async () => {
    const before = getCurrent() || page;
    if (!token || token !== getStoredToken() || before.ownerId !== editorOwnerScope() || !before.backendId) throw new Error('Chưa xác minh được tài khoản sở hữu.');
    const dto = await invitationService.getInvitationById(before.backendId);
    const remote = await cloudInvitationRecord(dto, before.pageId);
    if (token !== getStoredToken() || dto.userId !== before.ownerId) throw new Error('Tài khoản đã thay đổi. Chưa thay bản nháp.');
    const current = getCurrent() || before;
    if (!writeLocalBackup(current, 'recovery')) throw new Error('Chưa sao lưu được bản hiện tại nên chưa tải bản máy chủ.');
    let copy: CineLovePageRecord | null = null;
    if (keepCopy) {
      const persisted = tryUpsertCineLovePage(current);
      if (!persisted.savedLocally || !(copy = cloneCineLovePage(current.pageId))) throw new Error('Chưa tạo được bản sao riêng. Bản hiện tại được giữ nguyên.');
    }
    const revision = Math.max(current.localRevision, remote.localRevision) + 1;
    const result = { ...remote, localRevision: revision, syncedRevision: revision, lastBackupAt: new Date().toISOString() };
    cloudRestoreBarriers.set(`${token}:${page.pageId}`, revision);
    const stored = tryUpsertCineLovePage(result);
    if (!stored.savedLocally) throw new Error(stored.errorMessage);
    return { page: stored.page, copy };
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
    serverRevision: undefined, serverPublishedRevision: null,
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
    localStorage.removeItem(`${editorBackupPrefix()}${pageId}`);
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
  // Shared business fields are already semantic. Node IDs belong only to their source
  // template; detached text and layout remain recoverable in the full backup.
  void keepTextOverrides;
  const nextDesignState = {};

  const updated: CineLovePageRecord = {
    ...currentPage,
    sourceTemplateId: newTemplate.id, manifestVersion: undefined, sourceDefaultsPending: false,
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
