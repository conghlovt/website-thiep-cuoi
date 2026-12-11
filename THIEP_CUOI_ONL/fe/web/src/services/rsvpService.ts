import { requestApi } from './apiClient';

export interface PublicWishItem {
  id: string;
  respondentName: string;
  wishMessage?: string | null;
  createdAt: string;
}

export interface AccountRsvpResponse extends PublicWishItem {
  invitationId: string;
  guestId?: string | null;
  attendanceStatus: 'ATTENDING' | 'DECLINED' | 'NONE';
  eventId?: string;
  responseKind?: 'RSVP' | 'WISH';
  wishStatus?: 'VISIBLE' | 'PENDING' | 'HIDDEN';
  attendeeCount: number;
  needsShuttle: boolean;
  dietaryNote?: string | null;
  songRequest?: string | null;
}

export interface GuestResponseItem extends AccountRsvpResponse { isWishPublic?: boolean }

export interface SubmitRsvpPayload {
  invitationId: string;
  guestId?: string;
  respondentName: string;
  attendanceStatus: 'ATTENDING' | 'DECLINED' | 'NONE';
  guestToken?: string;
  eventId?: string;
  wishOnly?: boolean;
  attendeeCount: number;
  dietaryNote?: string;
  wishMessage?: string;
  songRequest?: string;
  needsShuttle?: boolean;
}

export interface GuestItem {
  id: string;
  invitationId: string;
  guestName: string;
  salutation: string;
  groupName?: string;
  inviteToken: string;
  isSent: boolean;
  openCount: number;
  createdAt: string;
}

export const rsvpService = {
  async moderateWish(invitationId: string, responseId: string, status: 'VISIBLE' | 'HIDDEN' | 'PENDING'): Promise<AccountRsvpResponse> {
    return requestApi(`/api/v1/invitations/${encodeURIComponent(invitationId)}/rsvp/${encodeURIComponent(responseId)}/wish`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },
  async removeWish(invitationId: string, responseId: string): Promise<void> {
    await requestApi(`/api/v1/invitations/${encodeURIComponent(invitationId)}/rsvp/${encodeURIComponent(responseId)}/wish`, { method: 'DELETE' });
  },
  async submitRsvp(payload: SubmitRsvpPayload, signal?: AbortSignal): Promise<GuestResponseItem> {
    return requestApi<GuestResponseItem>(`/api/v1/invitations/${payload.invitationId}/rsvp`, {
      method: 'POST',
      body: JSON.stringify({ needsShuttle: false, wishOnly: false, ...payload }),
      signal,
    });
  },

  async getPublicWishes(invitationId: string, signal?: AbortSignal): Promise<PublicWishItem[]> {
    const wishes = await requestApi<PublicWishItem[]>(`/api/v1/invitations/${encodeURIComponent(invitationId)}/rsvp/public`, { signal });
    if (!Array.isArray(wishes)) throw new Error('Chưa đọc được lời chúc. Vui lòng thử tải lại.');
    return wishes;
  },

  async getResponses(invitationId: string, signal?: AbortSignal): Promise<AccountRsvpResponse[]> {
    const responses = await requestApi<AccountRsvpResponse[]>(
      `/api/v1/invitations/${encodeURIComponent(invitationId)}/rsvp`, { signal },
    );
    if (!Array.isArray(responses)) throw new Error('Chưa thể đọc danh sách phản hồi. Vui lòng thử lại.');
    return responses;
  },

  async getGuests(invitationId: string): Promise<GuestItem[]> {
    return requestApi<GuestItem[]>(`/api/v1/invitations/${invitationId}/guests`);
  },

  async createGuest(
    invitationId: string,
    guest: { guestName: string; salutation?: string; groupName?: string }
  ): Promise<GuestItem> {
    return requestApi<GuestItem>(`/api/v1/invitations/${invitationId}/guests`, {
      method: 'POST',
      body: JSON.stringify(guest),
    });
  },

  async deleteGuest(invitationId: string, guestId: string): Promise<void> {
    await requestApi<void>(`/api/v1/invitations/${invitationId}/guests/${guestId}`, {
      method: 'DELETE',
    });
  },
};

