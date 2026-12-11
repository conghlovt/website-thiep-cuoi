import type { LoveaNodeMeta, LoveaPageRecord, LoveaPhotoCrop } from './loveaTypes';
import { isReplaceablePhoto } from './weddingPhotoRoles';

export const QUICK_PHOTO_LIMIT = 20;
export const QUICK_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export interface QuickPhotoReplacement {
  nodeId: string;
  expectedImageUrl?: string;
  imageUrl: string;
  crop?: LoveaPhotoCrop;
}
export interface QuickPhotoScope { pageId: string; sourceTemplateId: string }

/** One history transaction for sources and new-image framing. Never overwrite a newer source. */
export function replaceQuickPhotos(
  current: LoveaPageRecord,
  scope: QuickPhotoScope,
  replacements: QuickPhotoReplacement[],
  nodes: LoveaNodeMeta[],
): LoveaPageRecord {
  if (current.pageId !== scope.pageId || current.sourceTemplateId !== scope.sourceTemplateId) {
    throw new Error('Thiệp hoặc mẫu đang mở đã thay đổi. Chưa áp dụng ảnh vào thiệp khác.');
  }
  if (!replacements.length || replacements.length > QUICK_PHOTO_LIMIT) throw new Error('Chọn từ 1 đến 20 ảnh cho mỗi lượt thay.');
  const unique = new Set<string>();
  for (const replacement of replacements) {
    const node = nodes.find(item => item.nodeId === replacement.nodeId && isReplaceablePhoto(item));
    if (!node || unique.has(replacement.nodeId)) throw new Error('Mỗi ảnh cần một vị trí còn tồn tại, không trùng nhau.');
    unique.add(replacement.nodeId);
    if (!/^\/api\/v1\/media\/[a-f0-9-]{36}\/content$/i.test(replacement.imageUrl)) throw new Error('Ảnh chưa được xác nhận trong thư viện.');
    const latest = current.designState[node.nodeId]?.imageUrl || node.defaultImageUrl;
    if (latest !== replacement.expectedImageUrl) throw new Error('Một vị trí đã được thay ảnh trong lúc tải. Hãy kiểm tra lại trước khi áp dụng.');
  }
  const changed = replacements.filter(item => current.designState[item.nodeId]?.imageUrl !== item.imageUrl);
  if (!changed.length) return current;
  const designState = { ...current.designState };
  for (const replacement of changed) {
    designState[replacement.nodeId] = {
      ...(designState[replacement.nodeId] || { nodeId: replacement.nodeId, type: 'photo' as const }),
      imageUrl: replacement.imageUrl,
      crop: replacement.crop ?? { x: .5, y: .5, zoom: 1 },
      bgPosition: undefined,
      bgSize: undefined,
    };
  }
  const now = new Date().toISOString();
  return { ...current, designState, localRevision: current.localRevision + 1, updatedAt: now, lastBackupAt: now };
}

export function validateQuickPhotoFiles(files: File[], slotCount: number): string | null {
  if (!files.length) return 'Chưa có ảnh được chọn.';
  if (files.length > QUICK_PHOTO_LIMIT || files.length > slotCount) return `Chọn tối đa ${Math.min(QUICK_PHOTO_LIMIT, slotCount)} ảnh cho mỗi lượt thay.`;
  const invalid = files.find(file => !QUICK_PHOTO_TYPES.includes(file.type) || !file.size || file.size > 20 * 1024 * 1024);
  return invalid ? `Tệp “${invalid.name}” chưa hợp lệ. Dùng JPG, PNG, WebP hoặc GIF, tối đa 20 MB mỗi ảnh.` : null;
}
