import { installL53Envelope } from './l53Envelope';
import {getWeddingCoverV5,installWeddingCoverV5} from './weddingCoverV5';
import type { SourceNode, SourceTemplate } from './sourceTemplateTypes';
import { resolveCleanTemplateImageUrl } from './templateCleanImages';
import { applyC42Presentation, installArchivedInteractions } from './archivedTemplateRepairs';
import { applyTemplateLayoutCorrections } from './templateLayoutCorrections';
import { installBespokeEntryCover } from './bespokeEntryCovers';
import { hasCollectionEntryCover, installCollectionEntryCover } from './collectionEntryCovers';
import { brandLoveaTemplateDefaults } from './loveaTemplateBrand';

const configurations = new WeakMap<Document, SourceTemplate | null>();
const initialized = new WeakSet<Document>();

export function getSourceTemplate(doc: Document): SourceTemplate | null {
  if (configurations.has(doc)) return configurations.get(doc) || null;
  let template: SourceTemplate | null = null;
  try {
    const source = (doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent;
    const parsed = source ? JSON.parse(source) : null;
    if (parsed?.schemaVersion === 1 && parsed.nodes?.ROOT && parsed.slug) template = parsed;
  } catch {
    // Older published documents still use their archived HTML and saved design.
  }
  configurations.set(doc, template);
  return template;
}

export function resolveSourceMedia(doc: Document, value: string): string {
  const source = getSourceTemplate(doc);
  const absolute = /^(?:templates|assets|resources|uploads|mp3)\//.test(value)
    ? 'https://assets.cinelove.me/' + value : value;
  return resolveCleanTemplateImageUrl(source?.media[absolute] || absolute);
}

function positionedNode(doc: Document, identity: string): HTMLElement | null {
  const candidates = doc.querySelectorAll<HTMLElement>(`[data-node-id="${CSS.escape(identity)}"]`);
  for (const element of candidates) {
    if (element.style.position === 'absolute') return element;
    if (element.parentElement?.style.position === 'absolute') return element.parentElement;
  }
  return candidates[0] || null;
}

function cssLength(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value)) return `${value}px`;
  return typeof value === 'string' && value.trim() ? value : null;
}

function applySourceText(doc: Document, element: HTMLElement, props: SourceNode['props']): void {
  const editable = element.querySelector<HTMLElement>('[contenteditable]');
  if (!editable) return;
  if (typeof props.text === 'string') {
    const fragment = doc.createElement('template');
    fragment.innerHTML = props.text;
    fragment.content.querySelectorAll('script, iframe, object, embed, link, style').forEach(node => node.remove());
    fragment.content.querySelectorAll('*').forEach(node => {
      for (const attribute of Array.from(node.attributes)) {
        if (/^on/i.test(attribute.name) || /^(?:javascript|vbscript):/i.test(attribute.value.trim())) {
          node.removeAttribute(attribute.name);
        }
      }
    });
    fragment.content.querySelectorAll('p').forEach(p => {
      if (p instanceof doc.defaultView!.HTMLElement && !p.style.margin && !p.style.marginTop && !p.style.marginBottom) {
        p.style.margin = '0';
      }
    });
    const hasHtmlBlocks = /<(?:br|div|p)\b/i.test(props.text);
    editable.replaceChildren(fragment.content);
    editable.style.whiteSpace = hasHtmlBlocks ? 'normal' : 'pre-wrap';
  }
  const fields = ['color', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'textAlign',
    'lineHeight', 'letterSpacing', 'textTransform', 'textDecoration'] as const;
  for (const field of fields) {
    const value = props[field];
    if (value === undefined || value === null) continue;
    const cssName = field.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase());
    const length = field === 'fontSize' || field === 'letterSpacing';
    editable.style.setProperty(cssName, length ? cssLength(value) || '' : String(value));
  }
}

function continuousLayer(doc: Document, outer: HTMLElement, identity: string): HTMLElement | null {
  const existing = Array.from(outer.querySelectorAll<HTMLElement>('[style*="animation-name"]'))
    .find(element => element.closest('[data-node-id]')?.getAttribute('data-node-id') === identity);
  if (existing) return existing;
  const entrance = outer.querySelector<HTMLElement>('[data-transition-key]');
  const container = entrance || outer;
  if (!container.firstElementChild) return null;
  const layer = doc.createElement('div');
  layer.style.width = '100%';
  layer.style.height = '100%';
  layer.append(...Array.from(container.childNodes));
  container.appendChild(layer);
  return layer;
}

/** Apply source defaults once, before editor snapshots and saved design overrides. */
export function applySourceTemplate(doc: Document): void {
  if (initialized.has(doc)) return;
  const source = getSourceTemplate(doc);
  const canvas = doc.getElementById('root-page-container');
  if (!source || !canvas) return;
  initialized.add(doc);
  canvas.dataset.sourceTemplate = source.slug;
  canvas.dataset.sourceFingerprint = source.provenance.sourceSha256;
  const width = cssLength(source.canvas.width);
  const height = cssLength(source.canvas.height);
  if (width) {
    canvas.style.setProperty('width', width, 'important');
    canvas.style.setProperty('min-width', width, 'important');
  }
  if (height) canvas.style.height = height;
  const opening = source.metadata.openingEffect;
  const namesFont = opening?.envelopeNamesFontId;
  if (typeof namesFont === 'string') {
    const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
    const face = source.fonts?.find(font => normalize(font.family) === normalize(namesFont));
    if (face) doc.querySelector<HTMLElement>('.opening-envelope-page')
      ?.style.setProperty('--font-script', `${JSON.stringify(face.family)}, cursive`);
  }
  for (const [identity, node] of Object.entries(source.nodes)) {
    if (identity === source.rootId) continue;
    const outer = positionedNode(doc, identity);
    if (!outer || outer.hasAttribute('data-cl-dirty')) continue;
    const props = node.props;
    outer.dataset.sourceComponent = node.type.resolvedName;
    outer.dataset.sourceParent = node.parent || source.rootId;
    const isRelative = outer.style.position === 'relative';
    for (const field of ['left', 'top', 'width'] as const) {
      if (isRelative && field !== 'width') continue;
      const value = cssLength(props[field]);
      if (value) outer.style.setProperty(field, value);
    }
    if (node.type.resolvedName !== 'TextBox' && node.type.resolvedName !== 'DynamicText') {
      const value = cssLength(props.height);
      if (value) outer.style.height = value;
    }
    if (typeof props.rotation === 'number' || props.flipX || props.flipY) {
      const rotation = typeof props.rotation === 'number' ? props.rotation : 0;
      const flip = props.flipX || props.flipY ? ` scale(${props.flipX ? -1 : 1}, ${props.flipY ? -1 : 1})` : '';
      outer.style.transform = `rotate(${rotation}deg)${flip}`;
    }
    if (props.zIndex !== undefined) outer.style.zIndex = String(props.zIndex);
    if (node.hidden) outer.style.display = 'none';
    const content = outer.querySelector<HTMLElement>('[data-transition-key]')?.firstElementChild as HTMLElement | null;
    if (content && typeof props.opacity === 'number') content.style.opacity = String(props.opacity);
    if (node.type.resolvedName === 'TextBox') applySourceText(doc, outer, props);
    const motion = props.continuousAnimation;
    if (motion && motion.type !== 'none') {
      const layer = continuousLayer(doc, outer, identity);
      if (layer) {
        layer.dataset.sourceContinuous = identity;
        layer.style.animationName = `animation-${motion.type}`;
        layer.style.animationDuration = `${motion.duration ?? 2}s`;
        layer.style.animationDelay = `${motion.delay ?? 0}s`;
        layer.style.animationIterationCount = 'infinite';
        layer.style.animationTimingFunction = motion.type === 'rotate' ? 'linear' : 'ease-in-out';
      }
    }
    if (node.type.resolvedName === 'PluginAnimatedEnvelope' && typeof props.imageUrl === 'string') {
      const letter = outer.querySelector<HTMLElement>('.letter');
      const mediaUrl = resolveSourceMedia(doc, props.imageUrl);
      if (letter && mediaUrl) {
        letter.querySelectorAll('.words').forEach(word => word.remove());
        let image = letter.querySelector<HTMLImageElement>('img.letter-image, img');
        if (!image) {
          image = doc.createElement('img');
          const jsxClasses = Array.from(letter.classList).filter(name => name.startsWith('jsx-')).join(' ');
          image.className = jsxClasses ? `letter-image ${jsxClasses}` : 'letter-image';
          image.alt = 'Ảnh cưới trong phong bì';
          image.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
          letter.replaceChildren(image);
        }
        image.src = mediaUrl;
        letter.style.removeProperty('background-image');
      }
    }
  }
  applyC42Presentation(doc, source.slug);
  applyTemplateLayoutCorrections(doc, source.slug);
  const v5 = getWeddingCoverV5(source.slug);
  if (hasCollectionEntryCover(source.slug)) installCollectionEntryCover(doc, source.slug, v5);
  else if (v5) installWeddingCoverV5(doc, v5);
  else installBespokeEntryCover(doc, source.slug);
  installL53Envelope(doc, source.slug);
  brandLoveaTemplateDefaults(doc);
  installArchivedInteractions(doc);
}
