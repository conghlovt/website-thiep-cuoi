import { getAllTemplates } from '../../services/catalogService';
import { getStoredToken, requestApi } from '../../services/apiClient';
import { invitationService, type WeddingInvitationDto } from '../../services/invitationService';
import { getCineLovePageById, loadAllCineLovePages, upsertCineLovePage } from '../cinelove-editor/cineLoveAutosave';
import type { CineLoveNodeOverride, CineLovePageRecord, CineLovePageSettings, CineLovePageStatus } from '../cinelove-editor/cineLoveTypes';
import type { WeddingTemplate } from '../../types/domain';

export interface DashboardInvitation {
  key: string;
  source: 'account' | 'device';
  title: string;
  couple: string;
  date: string | null;
  status: 'draft' | 'published' | 'expired';
  thumbnailUrl: string;
  localPage?: CineLovePageRecord;
  server?: WeddingInvitationDto;
  publicUrl: string | null;
}

/** Only for the authenticated my-invitations response, whose backend already
 * filters by the caller and intentionally omits owner fields from its DTO. */
export function normalizeDashboardOwnedInvitations(received: unknown, userId: string): WeddingInvitationDto[] {
  if (!Array.isArray(received)) throw new Error('Invalid invitation response');
  return received.filter((item): item is WeddingInvitationDto => plain(item) && text(item.id)
    && (item.userId == null || item.userId === userId)).map(item => ({ ...item, userId }));
}

type CanvasSnapshot = { pageId: string; revision: number; designState: Record<string, CineLoveNodeOverride>; settings: CineLovePageSettings; sourceTemplateId?: string; templateCode?: string };
const statuses = new Set<CineLovePageStatus>(['draft', 'published', 'expired']);
const nodeTypes = new Set(['text', 'photo', 'calendar', 'map', 'qrgift', 'envelope', 'rsvp', 'countdown', 'other']);
const plain = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === 'string';
const stringFields = (value: Record<string, unknown>, fields: string[]) => fields.every(key => text(value[key]));

function readCanvas(editorData?: string): CanvasSnapshot | null {
  if (!editorData) return null;
  try {
    const value: unknown = JSON.parse(editorData);
    if (!plain(value) || value.engine !== 'CINELOVE_CANVAS_V1' || !text(value.pageId) || !value.pageId.trim()
      || !Number.isSafeInteger(value.revision) || (value.revision as number) < 0 || !plain(value.settings) || !plain(value.designState)) return null;
    const settings = value.settings;
    if (!stringFields(settings, ['pageName', 'customSlug', 'audioKey', 'audioTitle', 'audioUrl', 'guestGreetingPlaceholder'])
      || !statuses.has(settings.status as CineLovePageStatus) || typeof settings.autoScroll !== 'boolean' || typeof settings.showBottomToolbar !== 'boolean'
      || !['envelope', 'direct'].includes(String(settings.openingEffect)) || !['none', 'hearts', 'petals', 'sparkles'].includes(String(settings.snowflakeEffect))
      || !Array.isArray(settings.qrBankAccounts) || !settings.qrBankAccounts.every(bank => plain(bank) && stringFields(bank, ['id', 'bankName', 'accountNumber', 'accountHolder']) && ['groom', 'bride'].includes(String(bank.role)))) return null;
    if (settings.sharedData !== undefined) {
      const shared = settings.sharedData;
      if (!plain(shared) || !stringFields(shared, ['groomName', 'brideName', 'weddingDate', 'ceremonyTime', 'receptionTime', 'venueName', 'venueAddress', 'mapUrl'])
        || !Array.isArray(shared.events) || !shared.events.every(event => plain(event) && stringFields(event, ['id', 'title', 'date', 'time', 'venue']))) return null;
    }
    if (!Object.entries(value.designState).every(([key, node]) => !['__proto__', 'prototype', 'constructor'].includes(key) && plain(node)
      && text(node.nodeId) && nodeTypes.has(String(node.type)))) return null;
    return value as unknown as CanvasSnapshot;
  } catch { return null; }
}

function templateFor(...ids: Array<string | undefined>) {
  const wanted = new Set(ids.filter((id): id is string => typeof id === 'string' && !!id.trim()).map(id => id.trim().toLowerCase()));
  return getAllTemplates().find(template => template.eventType === 'WEDDING' && [template.id, template.code, template.slug, template.originalSlug, template.rawCode, template.referenceCode].some(id => id && wanted.has(id.toLowerCase())));
}

let backendTemplates: Promise<Map<string, WeddingTemplate>> | null = null;
function getBackendTemplateMap(): Promise<Map<string, WeddingTemplate>> {
  if (!backendTemplates) {
    backendTemplates = (async () => {
      const mapping = new Map<string, WeddingTemplate>();
      // The public API lists at most50 items/page and resolves individual paths
      // by code/slug, not UUID. Map exact IDs without guessing a source template.
      for (let page = 0; page < 20; page += 1) {
        const result = await requestApi<{ items: unknown[]; totalPages: number }>(`/api/v1/templates?eventType=WEDDING&size=50&page=${page}`);
        if (!Array.isArray(result?.items) || !Number.isSafeInteger(result.totalPages) || result.totalPages < 0) throw new Error('Invalid template metadata');
        for (const item of result.items) {
          if (!plain(item) || !text(item.id) || item.eventType !== 'WEDDING') continue;
          const template = templateFor(text(item.code) ? item.code : undefined, text(item.originalSlug) ? item.originalSlug : undefined, text(item.slug) ? item.slug : undefined);
          if (template && template.source === item.source) mapping.set(item.id, template);
        }
        if (page + 1 >= result.totalPages) break;
      }
      return mapping;
    })().catch(error => { backendTemplates = null; throw error; });
  }
  return backendTemplates;
}

function coupleName(groom?: string, bride?: string) {
  return [groom?.trim(), bride?.trim()].filter(Boolean).join(' & ');
}

function publicLink(status: CineLovePageStatus, slug?: string) {
  return status === 'published' && slug?.trim() ? `/thiep/${encodeURIComponent(slug.trim())}` : null;
}

export function combineDashboardInvitations(serverInvitations: WeddingInvitationDto[], localPages: CineLovePageRecord[]): DashboardInvitation[] {
  const validLocal = localPages.filter(page => plain(page) && text(page.pageId) && plain(page.settings) && text(page.settings.pageName) && text(page.settings.customSlug) && statuses.has(page.settings.status));
  const linkedIds = new Set<string>();
  const account: DashboardInvitation[] = serverInvitations.map(server => {
    const local = validLocal.find(page => page.backendId === server.id);
    if (local) linkedIds.add(local.pageId);
    const canvas = readCanvas(server.editorData);
    const shared = local?.settings.sharedData ?? canvas?.settings.sharedData;
    const couple = coupleName(shared?.groomName ?? server.groomName, shared?.brideName ?? server.brideName);
    const status = local?.settings.status ?? (server.isPublished ? 'published' : 'draft');
    const template = templateFor(local?.sourceTemplateId, canvas?.sourceTemplateId, canvas?.templateCode, server.templateId);
    return {
      key: `account:${server.id}`, source: 'account' as const, title: local?.settings.pageName || canvas?.settings.pageName || (couple ? `Thiệp cưới ${couple}` : 'Thiệp cưới của bạn'),
      couple, date: shared?.weddingDate || server.weddingDate || null, status,
      thumbnailUrl: local?.thumbnailUrl || template?.thumbnailUrl || '', localPage: local, server,
      publicUrl: publicLink(server.isPublished ? 'published' : 'draft', server.slug),
    };
  });
  // A cached server-linked draft is shown only after this account's owner list
  // confirms it. Unlinked device drafts stay available without invented owners.
  const device: DashboardInvitation[] = validLocal.filter(page => !page.backendId && !linkedIds.has(page.pageId)).map(page => ({
    key: `device:${page.pageId}`, source: 'device' as const, title: page.settings.pageName,
    couple: coupleName(page.settings.sharedData?.groomName, page.settings.sharedData?.brideName),
    date: page.settings.sharedData?.weddingDate || null, status: page.settings.status,
    thumbnailUrl: page.thumbnailUrl || templateFor(page.sourceTemplateId)?.thumbnailUrl || '', localPage: page,
    publicUrl: publicLink(page.settings.status, page.publishedSettings?.customSlug || page.settings.customSlug),
  }));
  return [...account, ...device].sort((a, b) => new Date(b.localPage?.updatedAt || b.server?.updatedAt || 0).getTime() - new Date(a.localPage?.updatedAt || a.server?.updatedAt || 0).getTime());
}

/** Explicitly restores only a recognized canvas/template and never overwrites an existing local draft. */
export async function restoreDashboardInvitation(item: DashboardInvitation): Promise<string> {
  if (item.localPage) {
    const current = getCineLovePageById(item.localPage.pageId);
    if (current && (!item.server || current.backendId === item.server.id)) return `/editor/${encodeURIComponent(current.pageId)}`;
  }
  if (!item.server) throw new Error('Bản nháp này không còn trên thiết bị. Vui lòng tải lại danh sách thiệp.');
  const existing = loadAllCineLovePages().find(page => page.backendId === item.server!.id);
  if (existing) return `/editor/${encodeURIComponent(existing.pageId)}`;
  const token = getStoredToken();
  if (!token) throw new Error('Vui lòng đăng nhập lại để mở thiệp trong tài khoản.');
  const server = await invitationService.getInvitationById(item.server.id);
  if (getStoredToken() !== token || (server.userId != null && item.server.userId != null && server.userId !== item.server.userId)) throw new Error('Tài khoản đã thay đổi. Vui lòng mở lại danh sách thiệp.');
  const canvas = readCanvas(server.editorData);
  if (!canvas) throw new Error('Thiệp này chưa có dữ liệu chỉnh sửa tương thích. Hãy mở trên thiết bị đã tạo thiệp hoặc liên hệ hỗ trợ.');
  let template = templateFor(canvas.sourceTemplateId, canvas.templateCode, server.templateId);
  if (!template) {
    try { template = (await getBackendTemplateMap()).get(server.templateId); }
    catch { throw new Error('Chưa tải được thông tin mẫu gốc. Vui lòng kiểm tra kết nối và thử lại.'); }
  }
  if (!template) throw new Error('Chưa xác định được mẫu gốc của thiệp trên thiết bị này. Vui lòng mở trên thiết bị đã tạo thiệp hoặc liên hệ hỗ trợ.');
  if (getStoredToken() !== token) throw new Error('Tài khoản đã thay đổi. Vui lòng mở lại danh sách thiệp.');
  const latest = loadAllCineLovePages();
  const alreadyRestored = latest.find(page => page.backendId === server.id);
  if (alreadyRestored) return `/editor/${encodeURIComponent(alreadyRestored.pageId)}`;
  const pageId = latest.some(page => page.pageId === canvas.pageId) ? `cl_restore_${crypto.randomUUID()}` : canvas.pageId;
  const settings: CineLovePageSettings = { ...canvas.settings, status: server.isPublished ? 'published' : 'draft' };
  const restored: CineLovePageRecord = {
    pageId, backendId: server.id, sourceTemplateId: template.id, templateCode: template.code, templateName: template.name,
    demoUrl: template.demoUrl, thumbnailUrl: template.thumbnailUrl, localRevision: canvas.revision, syncedRevision: canvas.revision,
    publishedRevision: server.isPublished ? canvas.revision : null, designState: canvas.designState,
    publishedDesignState: server.isPublished ? structuredClone(canvas.designState) : null,
    settings, publishedSettings: server.isPublished ? structuredClone(settings) : null,
    createdAt: server.createdAt || server.updatedAt, updatedAt: server.updatedAt, lastSavedAt: server.updatedAt, lastBackupAt: null,
  };
  const persisted = upsertCineLovePage(restored);
  if (persisted.localPersistenceError) throw new Error(persisted.localPersistenceError);
  const saved = getCineLovePageById(pageId);
  if (!saved || saved.backendId !== server.id) throw new Error('Chưa thể lưu bản chỉnh sửa trên thiết bị này. Vui lòng kiểm tra dung lượng trình duyệt và thử lại.');
  window.dispatchEvent(new Event('lovea-dashboard-drafts-change'));
  return `/editor/${encodeURIComponent(pageId)}`;
}
