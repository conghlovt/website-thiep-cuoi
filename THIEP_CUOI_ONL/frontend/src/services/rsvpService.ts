import { requestApi } from './apiClient';

export interface GuestResponseItem {
  id: string;
  invitationId: string;
  respondentName: string;
  attendanceStatus: 'ATTENDING' | 'DECLINED';
  attendeeCount: number;
  dietaryNote?: string;
  wishMessage?: string;
  isWishPublic: boolean;
  createdAt: string;
}

export interface SubmitRsvpPayload {
  invitationId: string;
  guestId?: string;
  respondentName: string;
  attendanceStatus: 'ATTENDING' | 'DECLINED';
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
  async submitRsvp(payload: SubmitRsvpPayload): Promise<GuestResponseItem> {
    return requestApi<GuestResponseItem>(`/api/v1/invitations/${payload.invitationId}/rsvp`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getPublicWishes(invitationId: string): Promise<GuestResponseItem[]> {
    return requestApi<GuestResponseItem[]>(`/api/v1/invitations/${invitationId}/rsvp/public`);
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

