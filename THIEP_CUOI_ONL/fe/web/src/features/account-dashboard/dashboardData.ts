import { getStoredToken } from '../../services/apiClient';
import { invitationService, type WeddingInvitationDto } from '../../services/invitationService';
import { getCineLovePageById, loadAllCineLovePages, upsertCineLovePage } from '../cinelove-editor/cineLoveAutosave';
import type { CineLovePageRecord, CineLovePageStatus } from '../cinelove-editor/cineLoveTypes';
import { cloudInvitationRecord, readCanvas, statuses, templateFor } from '../cinelove-editor/editorCloudRecord';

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

const plain = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === 'string';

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
  if (!canvas) throw new Error('Thiệp chưa có dữ liệu chỉnh sửa tương thích. Vui lòng mở trên thiết bị đã tạo thiệp.');
  const latest = loadAllCineLovePages();
  const alreadyRestored = latest.find(page => page.backendId === server.id);
  if (alreadyRestored) return `/editor/${encodeURIComponent(alreadyRestored.pageId)}`;
  const pageId = latest.some(page => page.pageId === canvas.pageId) ? `cl_restore_${crypto.randomUUID()}` : canvas.pageId;
  const restored = await cloudInvitationRecord(server, pageId);
  if (getStoredToken() !== token) throw new Error('Tài khoản đã thay đổi. Vui lòng mở lại danh sách thiệp.');
  const persisted = upsertCineLovePage(restored);
  if (persisted.localPersistenceError) throw new Error(persisted.localPersistenceError);
  const saved = getCineLovePageById(pageId);
  if (!saved || saved.backendId !== server.id) throw new Error('Chưa thể lưu bản chỉnh sửa trên thiết bị này. Vui lòng kiểm tra dung lượng trình duyệt và thử lại.');
  window.dispatchEvent(new Event('lovea-dashboard-drafts-change'));
  return `/editor/${encodeURIComponent(pageId)}`;
}
