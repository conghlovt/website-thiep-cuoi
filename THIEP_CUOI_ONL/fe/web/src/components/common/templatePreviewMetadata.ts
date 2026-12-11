import { getWeddingCoverV5 } from '../../features/invitation/weddingCoverV5';
import { detectTemplateSlugFromDoc } from '../../features/invitation/templateDomSync';
import reviewedPhotos from '../../features/lovea-editor/reviewedWeddingPhotos.json';

export interface TemplatePreviewMetadata { photoSlots: number; music: boolean; motionLayers: number }
/** Count only reviewed, actually present photo nodes, without modifying the source document. */
export function readTemplatePreviewMetadata(doc: Document): TemplatePreviewMetadata {
  const slug = detectTemplateSlugFromDoc(doc);
  const ids = new Set([...(getWeddingCoverV5(slug)?.photoNodes || []),
    ...Object.keys((reviewedPhotos as Record<string, Record<string, string>>)[slug] || {})]);
  const photoSlots = Array.from(ids).filter(id => doc.querySelector(`[data-node-id="${CSS.escape(id)}"] .photo-bg-wrap`)).length;
  const motionIds = new Set(Array.from(doc.querySelectorAll('[data-cl-anim-type],[data-transition-key]')).map(node => node.getAttribute('data-node-id') || node.getAttribute('data-transition-key')));
  return { photoSlots, music: !!doc.querySelector('audio[src],audio source[src]'), motionLayers: motionIds.size };
}
