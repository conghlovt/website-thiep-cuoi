import { requestApi } from './apiClient';

export interface WeddingInvitationDto {
  id: string;
  userId?: string;
  templateId: string;
  slug: string;
  groomName: string;
  brideName: string;
  groomParents?: string;
  brideParents?: string;
  weddingDate: string;
  lunarDateLabel?: string;
  venueName: string;
  venueAddress: string;
  mapUrl?: string;
  storyContent?: string;
  invitationMessage: string;
  musicUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  isPublished: boolean;
  allowSearchIndex: boolean;
  viewCount: number;
  editorData?: string;
  groomShortName?: string;
  brideShortName?: string;
  groomBirthOrder?: string;
  brideBirthOrder?: string;
  brideFirst?: boolean;
  musicTrackId?: string;
  envelopeGreeting?: string;
  thankYouNote?: string;
  activeLocales?: string;
  createdAt?: string;
  updatedAt: string;
}

export interface CreateInvitationPayload {
  templateId: string;
  slug?: string;
  groomName: string;
  brideName: string;
  groomParents?: string;
  brideParents?: string;
  weddingDate: string;
  lunarDateLabel?: string;
  venueName: string;
  venueAddress: string;
  mapUrl?: string;
  storyContent?: string;
  invitationMessage: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export interface SaveDraftPayload {
  templateId?: string;
  slug?: string;
  groomName?: string;
  brideName?: string;
  groomShortName?: string;
  brideShortName?: string;
  groomBirthOrder?: string;
  brideBirthOrder?: string;
  brideFirst?: boolean;
  groomParents?: string;
  brideParents?: string;
  weddingDate?: string;
  lunarDateLabel?: string;
  venueName?: string;
  venueAddress?: string;
  mapUrl?: string;
  musicTrackId?: string;
  envelopeGreeting?: string;
  thankYouNote?: string;
  primaryColor?: string;
  secondaryColor?: string;
  editorData?: string;
  isPublished?: boolean;
}

export const invitationService = {
  async getPublicInvitation(slug: string): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>(`/api/v1/invitations/public/${encodeURIComponent(slug)}`);
  },

  async getMyInvitations(): Promise<WeddingInvitationDto[]> {
    return requestApi<WeddingInvitationDto[]>('/api/v1/invitations/my-invitations');
  },

  async getInvitationById(id: string): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>(`/api/v1/invitations/${id}`);
  },

  async createInvitation(payload: CreateInvitationPayload): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>('/api/v1/invitations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async saveDraft(id: string | undefined | null, payload: SaveDraftPayload): Promise<WeddingInvitationDto> {
    if (!id || id === 'undefined' || id === '00000000-0000-0000-0000-000000000000') {
      return requestApi<WeddingInvitationDto>('/api/v1/invitations', {
        method: 'POST',
        body: JSON.stringify({
          templateId: payload.templateId || 'cd-1',
          groomName: payload.groomName || 'Chú Rể',
          brideName: payload.brideName || 'Cô Dâu',
          weddingDate: payload.weddingDate || new Date().toISOString(),
          venueName: payload.venueName || 'Trung tâm tiệc cưới',
          venueAddress: payload.venueAddress || 'Địa chỉ tiệc cưới',
          invitationMessage: payload.envelopeGreeting || 'Trân trọng kính mời',
          ...payload,
        }),
      });
    }
    return requestApi<WeddingInvitationDto>(`/api/v1/invitations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async publishInvitation(id: string): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>(`/api/v1/invitations/${id}/publish`, {
      method: 'POST',
    });
  },

  async switchTemplate(id: string, templateId: string): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>(
      `/api/v1/invitations/${id}/template?templateId=${encodeURIComponent(templateId)}`,
      {
        method: 'PATCH',
      }
    );
  },

  async deleteInvitation(id: string): Promise<void> {
    await requestApi<void>(`/api/v1/invitations/${id}`, {
      method: 'DELETE',
    });
  },
};

