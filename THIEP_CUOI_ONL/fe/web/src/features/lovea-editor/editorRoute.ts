import { authService } from '../../services/authService';
import { accountPackageService } from '../../services/accountPackageService';
import { clearSelectedTemplate } from '../../services/templateSelection';
import { createOrGetDraftFromTemplate, getLoveaPageById, loadAllLoveaPages, resolveLoveaTemplate } from './loveaAutosave';
import { invitationService } from '../../services/invitationService';
import { getStoredToken } from '../../services/apiClient';

/** Resolve local or the authenticated owner's latest cloud draft. Never read a public snapshot as draft. */
export async function loadEditorRoute(templateId?: string, pageId?: string) {
  const token = getStoredToken();
  if (!token || !await authService.getCurrentUser() || getStoredToken() !== token) throw new Error('Đăng nhập để sử dụng mẫu và lưu thiệp của bạn.');
  if (templateId) {
    const template = resolveLoveaTemplate(templateId);
    const existing = loadAllLoveaPages().find(page => page.sourceTemplateId === template.id && page.backendId && page.settings.status === 'draft' && page.localRevision <= 1 && Object.keys(page.designState || {}).length === 0);
    if (existing) { clearSelectedTemplate(); return existing; }
    const entitlement = await accountPackageService.get(true);
    if (getStoredToken() !== token) throw new Error('Phiên đăng nhập đã thay đổi.');
    if (entitlement.usage.remainingInvitations <= 0) throw new Error('Tài khoản đã đạt giới hạn số thiệp. Mở thiệp hiện có trong tài khoản để tiếp tục chỉnh sửa.');
    const draft = createOrGetDraftFromTemplate(templateId);
    clearSelectedTemplate();
    return draft;
  }
  if (!pageId) throw new Error('Thiếu đường dẫn bản nháp.');
  const local = getLoveaPageById(pageId);
  if (local) return local;
  const invitations = await invitationService.getMyInvitations();
  if (getStoredToken() !== token) throw new Error('Tài khoản đã thay đổi. Hãy mở lại bản nháp trong tài khoản của bạn.');
  const matching = invitations.find(invitation => {
    if (invitation.id === pageId) return true;
    try { return JSON.parse(invitation.editorData || 'null')?.pageId === pageId; } catch { return false; }
  });
  if (!matching) throw new Error('Không tìm thấy bản nháp này trong tài khoản đang đăng nhập.');
  const { combineDashboardInvitations, restoreDashboardInvitation } = await import('../account-dashboard/dashboardData');
  const item = combineDashboardInvitations([matching], [])[0];
  if (!item || getStoredToken() !== token) throw new Error('Chưa xác nhận được chủ sở hữu bản nháp.');
  const route = await restoreDashboardInvitation(item);
  const restored = getLoveaPageById(decodeURIComponent(route.split('/').at(-1)!));
  if (!restored) throw new Error('Chưa ghi được bản nháp lên thiết bị. Hãy kiểm tra dung lượng trình duyệt.');
  return restored;
}
