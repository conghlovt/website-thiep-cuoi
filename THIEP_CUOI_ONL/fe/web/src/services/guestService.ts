import { requestApi } from './apiClient';

export interface InvitationGuest {
  id: string; invitationId: string; guestName: string; salutation: string; groupName?: string;
  inviteToken: string; isSent: boolean; openCount: number;
}
export interface PublicGuestContext { guestName: string; salutation: string; greeting: string }
export const guestService = {
  list: (invitationId: string, signal?: AbortSignal) => requestApi<InvitationGuest[]>(`/api/v1/invitations/${invitationId}/guests`, { signal }),
  create: (invitationId: string, value: { guestName: string; salutation: string; groupName: string }) => requestApi<InvitationGuest>(`/api/v1/invitations/${invitationId}/guests`, { method: 'POST', body: JSON.stringify(value) }),
  remove: (invitationId: string, id: string) => requestApi<void>(`/api/v1/invitations/${invitationId}/guests/${id}`, { method: 'DELETE' }),
  resolve: (slug: string, token: string, signal?: AbortSignal) => requestApi<PublicGuestContext>(`/api/v1/invitations/public/${encodeURIComponent(slug)}/guest/${encodeURIComponent(token)}`, { signal }),
};
export function invitationGuestUrl(slug: string, token: string, origin = location.origin) {
  const url = new URL(`/thiep/${encodeURIComponent(slug)}`, origin); url.searchParams.set('g', token); return url.href;
}
