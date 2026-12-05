import { WEDDING_TEMPLATES } from './catalogData';
import { requestApi } from './apiClient';
import type { WeddingTemplate } from '../types/domain';

export function findWeddingTemplate(identifier?: string, source?: string): WeddingTemplate | undefined {
  const raw = identifier?.trim().toLowerCase();
  if (!raw) return undefined;
  const normalized = raw.replace(/^(?:cl-?|c)0*(\d+)$/, (_, number: string) => `thiep-cuoi-${Number(number)}`);
  return WEDDING_TEMPLATES.find(template => (!source || template.source === source) &&
    [template.id, template.slug, template.originalSlug, template.code, template.rawCode, template.referenceCode]
      .some(value => value && [raw, normalized, `cl-${normalized}`].includes(value.toLowerCase())));
}

/** The public detail endpoint accepts slugs, not database UUIDs. */
export async function resolvePublicTemplate(identifier: string, signal?: AbortSignal): Promise<WeddingTemplate | undefined> {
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
