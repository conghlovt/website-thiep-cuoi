import { requestApi } from './apiClient';
import { publicSiteOrigin } from '../utils/publicSiteUrl';

export interface InvitationGuest {
  id: string; invitationId: string; guestName: string; salutation: string; groupName?: string;
  inviteToken: string | null; isSent: boolean; openCount: number | null;
  linkRevokedAt?: string | null; lastOpenedAt?: string | null;
}
export interface GuestInput { guestName: string; salutation: string; groupName: string }
export interface GuestImportRow extends GuestInput { rowNumber: number; duplicate: boolean; errors: string[] }
export interface GuestImportPreview { rows: GuestImportRow[]; validCount: number; duplicateCount: number }
export interface GuestImportResult { created: InvitationGuest[]; skippedCount: number }
export interface PublicGuestContext { guestName: string; salutation: string; greeting: string }
export interface GuestPage { items: InvitationGuest[]; total: number; page: number; size: number }
export const guestService = {
  page: (invitationId: string, page = 0, signal?: AbortSignal) => requestApi<GuestPage>(`/api/v1/invitations/${invitationId}/guests/page?page=${page}&size=100`, { signal }),
  exportPage: (invitationId: string, page = 0) => requestApi<GuestPage>(`/api/v1/invitations/${invitationId}/guests/export/page?page=${page}&size=500`),
  bulkLinks: (invitationId: string, guestIds: string[]) => requestApi<InvitationGuest[]>(`/api/v1/invitations/${invitationId}/guests/links/bulk`, { method:'POST', body:JSON.stringify({guestIds}) }),
  list: (invitationId: string, signal?: AbortSignal) => requestApi<InvitationGuest[]>(`/api/v1/invitations/${invitationId}/guests`, { signal }),
  create: (invitationId: string, value: GuestInput) => requestApi<InvitationGuest>(`/api/v1/invitations/${invitationId}/guests`, { method: 'POST', body: JSON.stringify(value) }),
  update: (invitationId: string, id: string, value: GuestInput) => requestApi<InvitationGuest>(`/api/v1/invitations/${invitationId}/guests/${id}`, { method: 'PUT', body: JSON.stringify(value) }),
  setSent: (invitationId: string, id: string, sent: boolean) => requestApi<InvitationGuest>(`/api/v1/invitations/${invitationId}/guests/${id}/sent`, { method: 'PATCH', body: JSON.stringify({ sent }) }),
  revoke: (invitationId: string, id: string) => requestApi<InvitationGuest>(`/api/v1/invitations/${invitationId}/guests/${id}/revoke`, { method: 'POST' }),
  regenerate: (invitationId: string, id: string) => requestApi<InvitationGuest>(`/api/v1/invitations/${invitationId}/guests/${id}/regenerate`, { method: 'POST' }),
  previewImport: (invitationId: string, rows: GuestInput[], signal?: AbortSignal) => requestApi<GuestImportPreview>(`/api/v1/invitations/${invitationId}/guests/imports/preview`, { method: 'POST', body: JSON.stringify({ rows }), signal }),
  importGuests: (invitationId: string, rows: GuestInput[]) => requestApi<GuestImportResult>(`/api/v1/invitations/${invitationId}/guests/imports`, { method: 'POST', body: JSON.stringify({ rows }) }),
  remove: (invitationId: string, id: string) => requestApi<void>(`/api/v1/invitations/${invitationId}/guests/${id}`, { method: 'DELETE' }),
  resolve: (slug: string, token: string, signal?: AbortSignal) => requestApi<PublicGuestContext>(`/api/v1/invitations/public/${encodeURIComponent(slug)}/guest/${encodeURIComponent(token)}`, { signal }),
};
export function invitationGuestUrl(slug: string, token: string, origin = publicSiteOrigin()) {
  const url = new URL(`/thiep/${encodeURIComponent(slug)}`, origin); url.searchParams.set('g', token); return url.href;
}
