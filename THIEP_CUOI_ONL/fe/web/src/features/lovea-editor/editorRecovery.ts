import { randomUuid } from '../../utils/randomUuid';
import { getStoredToken } from '../../services/apiClient';
import { LEGACY_EDITOR_PAGES_KEY } from '../../utils/loveaIdentity';
import { invitationService } from '../../services/invitationService';
import { isBackendIdentifier } from './loveaSaveSupport';
import { editorOwnerScope } from './editorStorage';
import { tryUpsertLoveaPage } from './loveaAutosave';
import type { LoveaPageRecord } from './loveaTypes';

export function hasLegacyEditorPage(pageId: string): boolean {
  try { return readLegacy(pageId) !== null; } catch { return false; }
}

export function hasGuestEditorPage(pageId: string): boolean {
  try { return readGuest(pageId) !== null; } catch { return false; }
}
function readGuest(pageId: string): LoveaPageRecord | null {
  const pages = JSON.parse(localStorage.getItem('lovea_editor_pages_v2:guest') || '[]');
  return Array.isArray(pages) ? pages.find(page => page?.pageId === pageId && page.ownerId === 'guest' && !page.backendId) || null : null;
}
export function adoptGuestEditorCopy(pageId: string): LoveaPageRecord {
  const source = readGuest(pageId), owner = editorOwnerScope();
  if (!source || owner === 'guest' || owner === 'invalid-session') throw new Error('Chưa có tài khoản hợp lệ để nhận bản nháp.');
  const now = new Date().toISOString();
  const copy: LoveaPageRecord = { ...structuredClone(source), pageId: `cl_adopted_${randomUuid()}`, ownerId: owner,
    backendId: undefined, serverRevision: undefined, serverPublishedRevision: null,
    localRevision: 1, syncedRevision: 0, publishedRevision: null, publishedSettings: null, publishedDesignState: null,
    publishedSourceTemplateId: undefined, publishedTemplateCode: undefined,
    settings: { ...structuredClone(source.settings), status: 'draft', customSlug: `thiep-${randomUuid().slice(0, 8)}` },
    createdAt: now, updatedAt: now, lastSavedAt: null, lastBackupAt: null };
  const stored = tryUpsertLoveaPage(copy);
  if (!stored.savedLocally) throw new Error(stored.errorMessage);
  return stored.page;
}

function readLegacy(pageId: string): LoveaPageRecord | null {
  const pages = JSON.parse(localStorage.getItem(LEGACY_EDITOR_PAGES_KEY) || '[]');
  return Array.isArray(pages) ? pages.find(page => page?.pageId === pageId && page.settings && page.designState) || null : null;
}

/** Explicit adoption into a new private copy. The original key and public invitation are untouched. */
export async function recoverLegacyEditorCopy(pageId: string): Promise<LoveaPageRecord> {
  const legacy = readLegacy(pageId);
  if (!legacy) throw new Error('Không tìm thấy bản nháp cũ trên thiết bị này.');
  const token = getStoredToken();
  const owner = editorOwnerScope();
  if (isBackendIdentifier(legacy.backendId)) {
    if (!token) throw new Error('Vui lòng đăng nhập tài khoản sở hữu để khôi phục bản nháp cũ.');
    const server = await invitationService.getInvitationById(legacy.backendId);
    if (token !== getStoredToken() || server.userId !== owner) throw new Error('Chưa xác minh được chủ sở hữu bản nháp.');
  }
  const now = new Date().toISOString();
  const copy: LoveaPageRecord = {
    ...structuredClone(legacy), sourceDefaultsPending: false, pageId: `cl_recovered_${randomUuid()}`, ownerId: owner,
    backendId: undefined, serverRevision: undefined, serverPublishedRevision: null,
    localRevision: 1, syncedRevision: 0, publishedRevision: null,
    publishedSettings: null, publishedDesignState: null, publishedSourceTemplateId: undefined, publishedTemplateCode: undefined,
    settings: { ...structuredClone(legacy.settings), status: 'draft', customSlug: `thiep-khoi-phuc-${randomUuid().slice(0, 8)}` },
    createdAt: now, updatedAt: now, lastSavedAt: null, lastBackupAt: null,
  };
  if (token !== getStoredToken()) throw new Error('Tài khoản đã thay đổi. Chưa khôi phục bản nháp.');
  const result = tryUpsertLoveaPage(copy);
  if (!result.savedLocally) throw new Error(result.errorMessage);
  return result.page;
}
