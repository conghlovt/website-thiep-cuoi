import { requestApi } from './apiClient';

export interface UploadMediaResult {
  url: string;
  fileName: string;
  sizeBytes: number;
  contentType: string;
}

export const mediaService = {
  async uploadFile(file: File): Promise<UploadMediaResult> {
    const formData = new FormData();
    formData.append('file', file);

    return requestApi<UploadMediaResult>('/api/v1/media/upload', {
      method: 'POST',
      body: formData,
    });
  },
};

