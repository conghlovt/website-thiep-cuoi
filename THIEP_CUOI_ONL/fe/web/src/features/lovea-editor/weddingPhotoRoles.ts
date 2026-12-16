import type { LoveaNodeMeta } from './loveaTypes';

export type WeddingPhotoRole = 'bride' | 'groom' | 'couple' | 'wedding-album' | 'love-story' | 'cover-couple' | 'decoration' | 'unknown';
const weddingRoles = new Set<WeddingPhotoRole>(['bride', 'groom', 'couple', 'wedding-album', 'love-story', 'cover-couple']);

/** Explicit metadata and reviewed mappings win. Known inpainted/repaired source paths contain real photo assets. */
export function weddingPhotoRole(nodeId: string, explicit: unknown, reviewedCoverNodeIds: readonly string[] = [], sourceImageUrl = ''): WeddingPhotoRole {
  if (explicit === 'decoration') return 'decoration';
  if (typeof explicit === 'string' && weddingRoles.has(explicit as WeddingPhotoRole)) return explicit as WeddingPhotoRole;
  if (reviewedCoverNodeIds.includes(nodeId)) return 'cover-couple';
  if (/\/legacy\/cinelove\/(?:inpainted|repaired)\//i.test(sourceImageUrl)) return 'couple';
  return 'unknown';
}
export function isQuickWeddingPhoto(node: LoveaNodeMeta) {
  return node.type === 'photo' && !!node.photoRole && weddingRoles.has(node.photoRole);
}

export const weddingPhotoLabels: Partial<Record<WeddingPhotoRole, string>> = {
  bride: 'Cô dâu',
  groom: 'Chú rể',
  couple: 'Ảnh cặp đôi',
  'cover-couple': 'Ảnh bìa',
  'wedding-album': 'Ảnh album',
  'love-story': 'Ảnh kỷ niệm',
};

const photoOrder: readonly WeddingPhotoRole[] = ['bride', 'groom', 'cover-couple', 'couple', 'wedding-album', 'love-story', 'unknown', 'decoration'];

export function compareWeddingPhotos(a: LoveaNodeMeta, b: LoveaNodeMeta) {
  return photoOrder.indexOf(a.photoRole ?? 'unknown') - photoOrder.indexOf(b.photoRole ?? 'unknown');
}
