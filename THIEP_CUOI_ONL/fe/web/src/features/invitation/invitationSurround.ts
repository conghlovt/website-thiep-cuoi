import { getSourceTemplate } from './sourceTemplateRuntime';
import { getWeddingCoverV5 } from './weddingCoverV5';

export interface InvitationSurroundInput {
  doc?: Document | null;
  templateSlug?: string;
  templateColor?: string;
  templateAccent?: string;
}

export interface InvitationSurround {
  background: string;
  accent: string;
  source: 'rendered' | 'canvas' | 'profile' | 'catalog' | 'fallback';
}

const FALLBACK_BACKGROUND = '#f2ece4';
const FALLBACK_ACCENT = '#790c24';
const STYLE_ID = 'lovea-invitation-surround';
const STYLE_OWNER = 'data-lovea-invitation-surround';

/** Only opaque colors are useful as a surround; transparent source layers fall through. */
function solidColor(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length > 128) return;
  const color = value.trim();
  const hex = /^#([\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.exec(color);
  if (hex) {
    if (hex[1].length === 4 && hex[1][3].toLowerCase() !== 'f') return;
    if (hex[1].length === 8 && hex[1].slice(6).toLowerCase() !== 'ff') return;
    return color;
  }
  const rgb = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(1(?:\.0+)?))?\s*\)$/i.exec(color);
  if (rgb && rgb.slice(1, 4).every(channel => Number(channel) <= 255)) return color;
}

/** Split gradient stops without splitting the commas inside an rgb() color. */
function gradientParts(value: string): string[] | undefined {
  const parts: string[] = [];
  let depth = 0, start = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === '(') depth += 1;
    if (value[index] === ')') depth -= 1;
    if (depth < 0 || depth > 1) return;
    if (value[index] === ',' && depth === 0) {
      parts.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  if (depth !== 0) return;
  parts.push(value.slice(start).trim());
  return parts;
}

/** A small CSS grammar keeps URLs, variables and declarations out of injected styles. */
function safeBackground(value: unknown): string | undefined {
  const solid = solidColor(value);
  if (solid) return solid;
  if (typeof value !== 'string' || value.length > 512) return;
  const gradient = /^(linear|radial)-gradient\((.+)\)$/i.exec(value.trim());
  if (!gradient) return;
  const parts = gradientParts(gradient[2]);
  if (!parts) return;
  const linearDirection = /^(?:[+-]?\d+(?:\.\d+)?(?:deg|turn)|to (?:top|bottom|left|right)(?: (?:top|bottom|left|right))?)$/i;
  const radialDirection = /^(?:(?:circle|ellipse)(?: (?:closest|farthest)-(?:side|corner))?|(?:closest|farthest)-(?:side|corner))(?: at (?:center|top|bottom|left|right|\d+(?:\.\d+)?%)(?: (?:center|top|bottom|left|right|\d+(?:\.\d+)?%))?)?$/i;
  if ((gradient[1].toLowerCase() === 'linear' ? linearDirection : radialDirection).test(parts[0])) parts.shift();
  if (parts.length < 2 || parts.length > 8) return;
  const allStopsSafe = parts.every(stop => {
    const match = /^(#[\da-f]+|rgba?\([^()]+\))(?:\s+[+-]?\d+(?:\.\d+)?(?:%|px))?$/i.exec(stop);
    return !!match && !!solidColor(match[1]);
  });
  if (allStopsSafe) return value.trim();
}

function colorChannels(color: string): number[] {
  const hex = /^#([\da-f]+)$/i.exec(color)?.[1];
  return hex
    ? (hex.length <= 4 ? hex.slice(0, 3).split('').map(channel => parseInt(channel + channel, 16))
      : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)].map(channel => parseInt(channel, 16)))
    : /^rgba?\(([^)]+)\)/i.exec(color)?.[1].split(',').slice(0, 3).map(Number) || [];
}

/** Preserve the usual label color when readable; otherwise compare every gradient stop. */
export function getInvitationSurroundForeground(background: string, preferred = '#73645e'): string {
  const colors = (safeBackground(background) || FALLBACK_BACKGROUND).match(/#[\da-f]+\b|rgba?\([^()]+\)/gi) || [];
  const luminance = (color: string) => {
    const channels = colorChannels(color).map(channel => {
      const value = channel / 255;
      return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    });
    return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
  };
  const backgrounds = colors.map(luminance);
  const contrast = (color: string) => {
    const foreground = luminance(color);
    return Math.min(...backgrounds.map(surface => (Math.max(foreground, surface) + .05) / (Math.min(foreground, surface) + .05)));
  };
  const existing = solidColor(preferred) || '#73645e';
  if (contrast(existing) >= 4.5) return existing;
  return contrast('#fff8ef') > contrast('#38221c') ? '#fff8ef' : '#38221c';
}

function meaningfulCanvasBackground(value: unknown): string | undefined {
  const background = safeBackground(value);
  if (!background) return;
  // Many archives use a default white canvas underneath their actual artwork.
  if (/gradient\(/i.test(background)) return background;
  return colorChannels(background).some(channel => channel < 245) ? background : undefined;
}

function computedStyle(doc: Document, element: Element | null): CSSStyleDeclaration | undefined {
  if (!element) return;
  try { return doc.defaultView?.getComputedStyle(element); } catch { return; }
}

/** Read existing artwork only. This never derives a theme from personal photos or text. */
export function resolveInvitationSurround(input: InvitationSurroundInput = {}): InvitationSurround {
  const { doc, templateColor, templateAccent } = input;
  let sourceTemplate: ReturnType<typeof getSourceTemplate> = null;
  if (doc) {
    try { sourceTemplate = getSourceTemplate(doc); } catch { /* Older or inaccessible documents use the palette. */ }
  }
  const profile = getWeddingCoverV5(sourceTemplate?.slug || input.templateSlug || '');
  const entry = doc && (doc.getElementById('cl-collection-entry-cover')
    || doc.getElementById('cl-bespoke-entry-cover')
    || doc.querySelector('[data-v5-cover], [data-cl-entry-cover]'));
  const entryStyle = doc ? computedStyle(doc, entry || null) : undefined;
  const accent = solidColor(entryStyle?.getPropertyValue('--v5-accent'))
    || solidColor(profile?.accent) || solidColor(templateAccent) || FALLBACK_ACCENT;
  const rendered = safeBackground(entryStyle?.backgroundImage) || solidColor(entryStyle?.backgroundColor);
  if (rendered) return { background: rendered, accent, source: 'rendered' };

  const canvasStyle = doc ? computedStyle(doc, doc.getElementById('root-page-container')) : undefined;
  const canvas = meaningfulCanvasBackground(canvasStyle?.backgroundImage)
    || meaningfulCanvasBackground(canvasStyle?.backgroundColor)
    || meaningfulCanvasBackground(sourceTemplate?.canvas.background);
  if (canvas) return { background: canvas, accent, source: 'canvas' };
  const reviewed = safeBackground(profile?.backdrop);
  if (reviewed) return { background: reviewed, accent, source: 'profile' };
  const catalog = solidColor(templateColor);
  if (catalog) return { background: catalog, accent, source: 'catalog' };
  return { background: FALLBACK_BACKGROUND, accent, source: 'fallback' };
}

/** Theme desktop gutters only; the invitation canvas and mobile document remain untouched. */
export function installInvitationSurround(doc: Document, theme: InvitationSurround): () => void {
  const previous = doc.getElementById(STYLE_ID);
  if (previous?.hasAttribute(STYLE_OWNER)) previous.remove();
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.setAttribute(STYLE_OWNER, '');
  style.textContent = `@media (min-width: 601px) { html, body { background: ${safeBackground(theme.background) || FALLBACK_BACKGROUND} !important; } }`;
  // Append last so this beats the archived !important html/body background.
  (doc.body || doc.head || doc.documentElement).appendChild(style);
  return () => style.remove();
}
