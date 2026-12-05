import type { AnimationElementConfig } from './animationRegistry';

export function normalizeTemplateSlug(slug: string): string {
  if (!slug) return '';
  let cleaned = slug.trim().toLowerCase();
  if (cleaned.startsWith('cl-')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.startsWith('cd-')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.startsWith('thiep-cuoi-')) return cleaned;
  if (/^c\d+$/i.test(cleaned)) {
    return `thiep-cuoi-${cleaned.slice(1)}`;
  }
  if (/^\d+$/.test(cleaned)) {
    return `thiep-cuoi-${cleaned}`;
  }
  return cleaned;
}


export function parseTransitionKey(keyStr: string): AnimationElementConfig | null {
  // Anchor the known effect and numeric suffix so hyphens inside a Node ID stay intact.
  const match = keyStr.match(
    /^(.+)-(slide-up|slide-down|slide-left|slide-right|fade-in|scale-in|scale-out|zoom-in|bounce-in|flip-in|rotate-in|none)-(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)-(.+)-(true|false)$/
  );
  if (!match) return null;
  const [, nodeId, type, duration, delay, easing, once] = match;
  return {
    id: `${nodeId}-anim`,
    targetNodeId: nodeId,
    type,
    duration: Number(duration),
    delay: Number(delay),
    easing,
    once: once === 'true',
  };
}
