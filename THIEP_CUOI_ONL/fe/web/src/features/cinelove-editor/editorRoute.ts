import { createOrGetDraftFromTemplate, getCineLovePageById } from './cineLoveAutosave';
import { invitationService } from '../../services/invitationService';
import { getStoredToken } from '../../services/apiClient';

/** Resolve local or the authenticated owner's latest cloud draft. Never read a public snapshot as draft. */
export async function loadEditorRoute(templateId?: string, pageId?: string) {
  if (templateId) return createOrGetDraftFromTemplate(templateId);
  if (!pageId) throw new Error('Thiếu đường dẫn bản nháp.');
  const local = getCineLovePageById(pageId);
  if (local) return local;
  const token = getStoredToken();
  if (!token) throw new Error('Bản nháp chưa có trên thiết bị này. Đăng nhập tài khoản đã tạo thiệp để tải bản nháp từ máy chủ.');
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
  const restored = getCineLovePageById(decodeURIComponent(route.split('/').at(-1)!));
  if (!restored) throw new Error('Chưa ghi được bản nháp lên thiết bị. Hãy kiểm tra dung lượng trình duyệt.');
  return restored;
}
