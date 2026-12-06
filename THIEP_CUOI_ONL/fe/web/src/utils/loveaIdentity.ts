/** Canonical product identity; legacy values are accepted only at data boundaries. */
export const LOVEA_CANVAS_ENGINE = 'LOVEA_CANVAS_V1';
export const LOVEA_SOURCE_TEMPLATE_ID = 'lovea-source-template';
export const LEGACY_EDITOR_PAGES_KEY = 'cinelove_pages_v1';

const legacyCanvasEngine = 'CINELOVE_CANVAS_V1';
const sourceAliases = new Set(['LOVEA', 'CINELOVE', 'CHUNGDOI']);

export function isLoveaCanvasEngine(value: unknown): boolean {
  return value === LOVEA_CANVAS_ENGINE || value === legacyCanvasEngine;
}

export function isLoveaTemplateSource(value: unknown): boolean {
  return typeof value === 'string' && sourceAliases.has(value.trim().toUpperCase());
}

export function sameLoveaTemplateSource(left: unknown, right: unknown): boolean {
  return isLoveaTemplateSource(left) && isLoveaTemplateSource(right);
}

/** Prepared documents use Lovea; persisted or independently loaded legacy HTML remains readable. */
export function getLoveaSourceTemplateElement(doc: Document): HTMLElement | null {
  return doc.getElementById(LOVEA_SOURCE_TEMPLATE_ID) || doc.getElementById('cinelove-source-template');
}
