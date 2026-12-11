import { WEDDING_TEMPLATES } from './catalogData';
import { requestApi } from './apiClient';
import type { WeddingTemplate } from '../types/domain';
import { loadPublicTemplateCatalog } from './publicTemplateRegistry';

type IndexedTemplate = { template: WeddingTemplate; order: number };
const templatesByAlias = new Map<string, IndexedTemplate[]>();
WEDDING_TEMPLATES.forEach((template, order) => {
  const entry = { template, order };
  for (const value of [template.id, template.slug, template.originalSlug, template.code, template.rawCode, template.referenceCode]) {
    if (!value) continue;
    const key = value.toLowerCase();
    const aliases = templatesByAlias.get(key);
    if (aliases) {
      if (aliases.at(-1)?.template !== template) aliases.push(entry);
    } else templatesByAlias.set(key, [entry]);
  }
});

export function findWeddingTemplate(identifier?: string, source?: string): WeddingTemplate | undefined {
  const raw = identifier?.trim().toLowerCase();
  if (!raw) return undefined;
  const normalized = raw.replace(/^(?:cl-?|c)0*(\d+)$/, (_, number: string) => `thiep-cuoi-${Number(number)}`);
  let first: IndexedTemplate | undefined;
  for (const key of [raw, normalized, `cl-${normalized}`]) {
    const match = templatesByAlias.get(key)?.find(entry => !source || entry.template.source === source);
    // Preserve catalog-first precedence even when different aliases collide.
    if (match && (!first || match.order < first.order)) first = match;
  }
  return first?.template || WEDDING_TEMPLATES.find(template => (!source || template.source === source)
    && [template.id, template.slug, template.code].some(value => value.toLowerCase() === raw));
}

/** The public detail endpoint accepts slugs, not database UUIDs. */
export async function resolvePublicTemplate(identifier: string, signal?: AbortSignal): Promise<WeddingTemplate | undefined> {
  await loadPublicTemplateCatalog();
  const local = findWeddingTemplate(identifier);
  if (local) return local;
  for (let page = 0; page < 20; page += 1) {
    const result = await requestApi<{ items: Array<Record<string, unknown>>; totalPages: number }>(`/api/v1/templates?eventType=WEDDING&size=50&page=${page}`, { signal });
    if (!Array.isArray(result?.items) || !Number.isSafeInteger(result.totalPages) || result.totalPages < 0 || result.totalPages > 20) throw new Error('Invalid public template metadata');
    const record = result.items.find(item => item && item.id === identifier && item.eventType === 'WEDDING' && typeof item.source === 'string');
    if (record) return [record.originalSlug, record.slug, record.code].map(value => typeof value === 'string' ? findWeddingTemplate(value, record.source as string) : undefined).find(Boolean);
    if (page + 1 >= result.totalPages) break;
  }
  return undefined;
}
