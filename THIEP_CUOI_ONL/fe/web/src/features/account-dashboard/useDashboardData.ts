import { useCallback, useEffect, useState } from 'react';
import { invitationService } from '../../services/invitationService';
import { LEGACY_EDITOR_PAGES_KEY } from '../../utils/loveaIdentity';
import { rsvpService, type AccountRsvpResponse } from '../../services/rsvpService';
import { loadAllLoveaPages } from '../lovea-editor/loveaAutosave';
import { combineDashboardInvitations, normalizeDashboardOwnedInvitations, type DashboardInvitation } from './dashboardData';

export interface DashboardResponse extends AccountRsvpResponse { invitationTitle: string }
interface DashboardState {
  ownerId: string;
  invitations: DashboardInvitation[];
  responses: DashboardResponse[];
  loading: boolean;
  error: string;
  engagementError: string;
}
const empty = (ownerId: string): DashboardState => ({ ownerId, invitations: [], responses: [], loading: !!ownerId, error: '', engagementError: '' });

export function useDashboardData(userId: string) {
  const [state, setState] = useState<DashboardState>(() => empty(userId));
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision(value => value + 1), []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const load = async () => {
      await Promise.resolve();
      if (!active || !userId) return;
      const local = loadAllLoveaPages();
      setState({ ...empty(userId), invitations: combineDashboardInvitations([], local) });
      try {
        const received = await invitationService.getMyInvitations();
        if (!active) return;
        // This authenticated endpoint is owner-scoped server-side and its
        // public DTO omits userId; never infer ownership for any other endpoint.
        const owned = normalizeDashboardOwnedInvitations(received, userId);
        const invitations = combineDashboardInvitations(owned, local);
        setState({ ...empty(userId), invitations });
        const responses: DashboardResponse[] = [];
        let next = 0;
        let failures = 0;
        await Promise.all(Array.from({ length: Math.min(4, owned.length) }, async () => {
          while (active && next < owned.length) {
            const invitation = owned[next++];
            try {
              const items = await rsvpService.getResponses(invitation.id, controller.signal);
              if (!active) return;
              const title = invitations.find(item => item.server?.id === invitation.id)?.title || 'Thiệp cưới';
              responses.push(...items.filter(item => item.invitationId === invitation.id).map(item => ({ ...item, invitationTitle: title })));
            } catch { if (active) failures += 1; }
          }
        }));
        if (!active) return;
        responses.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setState({ ownerId: userId, invitations, responses, loading: false, error: '', engagementError: failures ? 'Chưa tải được một số phản hồi và lời chúc. Vui lòng thử lại; số liệu hiện chưa đầy đủ.' : '' });
      } catch {
        if (!active) return;
        setState({ ownerId: userId, invitations: combineDashboardInvitations([], local), responses: [], loading: false, error: 'Chưa tải được thiệp trong tài khoản. Vui lòng kiểm tra kết nối hoặc đăng nhập lại.', engagementError: 'Chưa có dữ liệu phản hồi để tổng hợp.' });
      }
    };
    void load();
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === LEGACY_EDITOR_PAGES_KEY || event.key === `lovea_editor_pages_v2:${userId}`) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', refresh);
    window.addEventListener('lovea-dashboard-drafts-change', refresh);
    return () => {
      active = false; controller.abort();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('lovea-dashboard-drafts-change', refresh);
    };
  }, [userId, revision, refresh]);

  const visible = state.ownerId === userId && userId ? state : empty(userId);
  return { invitations: visible.invitations, responses: visible.responses, loading: visible.loading, error: visible.error, engagementError: visible.engagementError, refresh };
}
