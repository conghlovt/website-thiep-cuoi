import { getLoveaSourceTemplateElement } from '../../utils/loveaIdentity';
import type { WeddingTemplate } from '../../types/domain';
import type { LoveaFieldBinding, LoveaNodeMeta, LoveaNodeType } from './loveaTypes';
import { getNodeElements, reviewedCompositeBindings, scanLoveaNodes } from './loveaCanvasBridge';

export interface EditorTemplateManifest {
  schemaVersion: 2;
  templateId: string;
  templateCode: string;
  sourceUrl: string;
  originalSlug: string;
  version: string;
  capabilities: { cover: boolean; photos: boolean; calendar: boolean; countdown: boolean; videos: boolean; maps: boolean; rsvp: boolean; gifts: boolean; music: boolean; familyFields: boolean; story: boolean };
  semanticFields: LoveaFieldBinding[];
  compositeBindings: { nodeId: string; fields: readonly LoveaFieldBinding[]; separator: string }[];
  sections: { id: string; title: string; nodeIds: string[] }[];
  nodes: { id: string; type: LoveaNodeType; label: string; section: string; binding?: LoveaFieldBinding; bindingOrigin?: string;
    suggestedBinding?: LoveaFieldBinding; defaults: Omit<LoveaNodeMeta, 'nodeId' | 'fieldBinding' | 'suggestedFieldBinding' | 'bindingOrigin'>;
    animation: { name: string; duration: string; delay: string; easing: string; className: string; reveal: string | null; nativeProperties: Record<string, unknown> };
    protectedAttributes: string[]; editableAttributes: string[] }[];
  unresolvedNodes: { id: string; reason: string }[];
}

/** Keep extraction and its binding metadata in one module instance, including
 * during development hot updates. The WeakMap is deliberately not serialized. */
export function extractEditorTemplateManifest(template: Pick<WeddingTemplate, 'id' | 'code' | 'demoUrl' | 'originalSlug'>, doc: Document) {
  return buildEditorTemplateManifest(template, scanLoveaNodes(doc), doc);
}

/** Read-only extraction. Unknowns are protected/manual; they never inherit another template's mapping. */
export function buildEditorTemplateManifest(template: Pick<WeddingTemplate, 'id' | 'code' | 'demoUrl' | 'originalSlug'>, nodes: LoveaNodeMeta[], doc: Document): EditorTemplateManifest {
  let sourceNodes: Record<string, { props?: Record<string, unknown> }> = {};
  try { sourceNodes = JSON.parse(getLoveaSourceTemplateElement(doc)?.textContent || '{}').nodes || {}; } catch { /* Unavailable metadata stays unresolved. */ }
  const extracted = nodes.map(node => {
    const { componentEl } = getNodeElements(doc, node.nodeId);
    const style = componentEl && doc.defaultView?.getComputedStyle(componentEl);
    const { nodeId, fieldBinding, suggestedFieldBinding, bindingOrigin, ...defaults } = node;
    return { id: nodeId, type: node.type, label: node.label, section: node.sectionLabel || 'Nội dung thiệp', binding: fieldBinding, bindingOrigin,
      suggestedBinding: suggestedFieldBinding, defaults,
      animation: { name: style?.animationName || 'none', duration: style?.animationDuration || '0s', delay: style?.animationDelay || '0s', easing: style?.animationTimingFunction || 'ease', className: componentEl?.className || '', reveal: componentEl?.getAttribute('data-aos') || componentEl?.getAttribute('data-animation') || null,
        nativeProperties: Object.fromEntries(Object.entries(sourceNodes[nodeId]?.props || {}).filter(([key]) => /animation|transition|rotation|transform|mask|clip/i.test(key))) },
      protectedAttributes: ['class', 'mask', 'clipPath', 'animation', 'transformOrigin', 'childrenStructure'],
      editableAttributes: [...(node.type === 'text' ? ['text', 'color', 'fontFamily', 'fontSize', 'fontWeight', 'textAlign', 'letterSpacing', 'lineHeight', 'binding'] : node.type === 'photo' ? ['imageUrl', 'crop', 'opacity'] : node.type === 'calendar' ? ['calendarMonth', 'calendarYear', 'calendarDays', 'color'] : node.type === 'map' ? ['mapUrl', 'mapQuery'] : node.type === 'countdown' ? ['countdownTargetIso', 'color', 'fontSize'] : node.type === 'video' ? ['videoUrl'] : []), 'motion', 'hidden'],
    };
  });
  const known = new Set(nodes.map(node => node.nodeId));
  const unknownIds = [...new Set(Array.from(doc.querySelectorAll<HTMLElement>('[data-node-id]')).map(element => element.dataset.nodeId!).filter(id => !known.has(id)))];
  const groups = new Map<string, string[]>();
  for (const node of extracted) groups.set(node.section, [...(groups.get(node.section) || []), node.id]);
  const compositeBindings = reviewedCompositeBindings(nodes);
  const serialized = JSON.stringify([extracted, compositeBindings]);
  const hash = Array.from(serialized).reduce((value, char) => Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(16);
  const has = (type: LoveaNodeType) => nodes.some(node => node.type === type);
  return { schemaVersion: 2, templateId: template.id, templateCode: template.code, originalSlug: template.originalSlug, sourceUrl: template.demoUrl, version: `source-v2-${hash}`,
    capabilities: { cover: !!doc.querySelector('[data-v5-cover],[data-cl-collection-cover],.envelope-container,[data-cover]'), photos: has('photo'), calendar: has('calendar'), countdown: has('countdown'), videos: has('video'), maps: has('map'), rsvp: has('rsvp') || !!doc.querySelector('form'), gifts: has('qrgift'), music: !!doc.querySelector('audio'), familyFields: false, story: has('text') },
    semanticFields: [...new Set([...nodes.flatMap(node => node.fieldBinding || []), ...compositeBindings.flatMap(binding => [...binding.fields])])], compositeBindings,
    sections: [...groups].map(([title, nodeIds], index) => ({ id: `section-${index + 1}`, title, nodeIds })), nodes: extracted,
    unresolvedNodes: [...unknownIds.map(id => ({ id, reason: 'Unrecognized source component; original DOM protected.' })), ...nodes.filter(node => node.suggestedFieldBinding && !node.fieldBinding).map(node => ({ id: node.nodeId, reason: `Unverified ${node.suggestedFieldBinding}; requires explicit user association.` }))],
  };
}
