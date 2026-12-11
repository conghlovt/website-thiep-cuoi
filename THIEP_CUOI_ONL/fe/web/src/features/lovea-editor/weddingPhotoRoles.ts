import type { LoveaNodeMeta } from './loveaTypes';

export type WeddingPhotoRole = 'bride' | 'groom' | 'couple' | 'wedding-album' | 'love-story' | 'cover-couple' | 'decoration' | 'unknown';
const weddingRoles = new Set<WeddingPhotoRole>(['bride', 'groom', 'couple', 'wedding-album', 'love-story', 'cover-couple']);

/** Explicit semantic metadata or reviewed cover-node mapping only; never infer from size/position. */
export function weddingPhotoRole(nodeId: string, explicit: unknown, reviewedCoverNodeIds: readonly string[] = []): WeddingPhotoRole {
  if (explicit === 'decoration') return 'decoration';
  if (typeof explicit === 'string' && weddingRoles.has(explicit as WeddingPhotoRole)) return explicit as WeddingPhotoRole;
  return reviewedCoverNodeIds.includes(nodeId) ? 'cover-couple' : 'unknown';
}
export function isQuickWeddingPhoto(node: LoveaNodeMeta) {
  return node.type === 'photo' && !!node.photoRole && weddingRoles.has(node.photoRole);
}

/** Every editable photo frame can be targeted; reviewed roles only control the default order. */
export function isReplaceablePhoto(node: LoveaNodeMeta) {
  return node.type === 'photo' && node.photoRole !== 'decoration'
    && (isQuickWeddingPhoto(node) || !node.defaultImageUrl?.includes('/resources/'));
}
