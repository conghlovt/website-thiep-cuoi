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
  draftRevision: number;
  publishedRevision?: number | null;
  publishedAt?: string;
  publishedSnapshot?: string;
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
  expectedRevision?: number;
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

export interface InvitationCloudRevision {
  id: string; revision: number; reason: string; sizeBytes: number; capturedAt: string;
}
export interface InvitationDraftSnapshotDto {
  templateId: string; slug?: string; editorData?: string; documentSchemaVersion: number;
  groomName?: string; brideName?: string; weddingDate?: string;
}

export const invitationService = {
  async getRevisions(id: string): Promise<InvitationCloudRevision[]> {
    return requestApi(`/api/v1/invitations/${encodeURIComponent(id)}/revisions`);
  },
  async getRevision(id: string, revisionId: string): Promise<InvitationDraftSnapshotDto> {
    return requestApi(`/api/v1/invitations/${encodeURIComponent(id)}/revisions/${encodeURIComponent(revisionId)}`);
  },
  async restoreRevision(id: string, revisionId: string, expectedRevision: number): Promise<WeddingInvitationDto> {
    return requestApi(`/api/v1/invitations/${encodeURIComponent(id)}/revisions/${encodeURIComponent(revisionId)}/restore`, {
      method: 'POST', body: JSON.stringify({ expectedRevision }),
    });
  },
  async getPublicInvitation(slug: string, signal?: AbortSignal): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>(`/api/v1/invitations/public/${encodeURIComponent(slug)}`, { signal });
  },

  async getMyInvitations(): Promise<WeddingInvitationDto[]> {
    return requestApi<WeddingInvitationDto[]>('/api/v1/invitations/my-invitations');
  },

  async getInvitationById(id: string): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>(`/api/v1/invitations/${encodeURIComponent(id)}`);
  },

  async createInvitation(payload: CreateInvitationPayload): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>('/api/v1/invitations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async saveDraft(id: string | undefined | null, payload: SaveDraftPayload): Promise<WeddingInvitationDto> {
    if (!id || id === 'undefined' || id === '00000000-0000-0000-0000-000000000000') {
      return requestApi<WeddingInvitationDto>('/api/v1/invitations/drafts', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return requestApi<WeddingInvitationDto>(`/api/v1/invitations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async publishInvitation(id: string, expectedRevision: number, confirmWarnings = false): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>(`/api/v1/invitations/${id}/publish`, {
      method: 'POST',
      body: JSON.stringify({ expectedRevision, confirmWarnings }),
    });
  },

  async unpublishInvitation(id: string, expectedRevision: number): Promise<WeddingInvitationDto> {
    return requestApi<WeddingInvitationDto>(`/api/v1/invitations/${id}/unpublish`, {
      method: 'POST', body: JSON.stringify({ expectedRevision }),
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

