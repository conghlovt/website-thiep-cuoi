import { ApiError, requestApi } from '../../services/apiClient';
import { isLoveaTemplateSource, sameLoveaTemplateSource } from '../../utils/loveaIdentity';
import { WEDDING_TEMPLATES } from '../../services/catalogData';
import type { LoveaPageRecord } from './loveaTypes';

export const isBackendIdentifier = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value) && value !== '00000000-0000-0000-0000-000000000000';

export class SaveTemplateUnavailableError extends Error {
  constructor() {
    super('Chưa xác định được mẫu tương ứng trên máy chủ. Bản nháp chưa được đồng bộ.');
    this.name = 'SaveTemplateUnavailableError';
  }
}

const normal = (value: unknown) => typeof value === 'string' ? value.trim().toLowerCase() : '';
const code = (value: unknown) => {
  const match = /^(?:cl|c|m)-?0*(\d+)$/i.exec(normal(value));
  return match ? `cl${Number(match[1])}` : '';
};
const templateIds = new Map<string, string>();

/** The local catalog uses source IDs; the API requires an exact database UUID. */
export async function resolveSaveTemplateId(page: LoveaPageRecord): Promise<string> {
  if (isBackendIdentifier(page.sourceTemplateId)) return page.sourceTemplateId;
  const local = WEDDING_TEMPLATES.find(template => template.id === page.sourceTemplateId);
  if (!local || !isLoveaTemplateSource(local.source)) throw new SaveTemplateUnavailableError();
  const key = `${local.id}:${local.code}`;
  const cached = templateIds.get(key);
  if (cached) return cached;
  // Resolve the exact source without depending on a changing popularity list.
  // In particular, archived reference codes are not unique catalog identities.
  try {
    const exact = await requestApi<Record<string, unknown>>(`/api/v1/templates/${encodeURIComponent(local.slug)}`);
    if (isBackendIdentifier(exact?.id) && sameLoveaTemplateSource(exact.source, local.source) && exact.eventType === 'WEDDING'
      && normal(exact.originalSlug) === normal(local.originalSlug)) {
      templateIds.set(key, exact.id);
      return exact.id;
    }
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
  const wantedSlugs = new Set([local.slug, local.originalSlug].map(normal).filter(Boolean));
  const wantedCodes = new Set([local.rawCode, local.referenceCode, local.code].map(code).filter(Boolean));
  const slugMatches = new Set<string>();
  const primaryCodeMatches = new Set<string>();
  const aliasMatches = new Set<string>();
  for (let index = 0; index < 20; index += 1) {
    const result = await requestApi<{ items: unknown[]; totalPages: number }>(`/api/v1/templates?eventType=WEDDING&size=50&page=${index}`);
    if (!Array.isArray(result?.items) || !Number.isSafeInteger(result.totalPages) || result.totalPages < 0 || result.totalPages > 20) throw new SaveTemplateUnavailableError();
    for (const item of result.items) {
      if (!item || typeof item !== 'object') continue;
      const candidate = item as Record<string, unknown>;
      if (!isBackendIdentifier(candidate.id) || !sameLoveaTemplateSource(candidate.source, local.source) || candidate.eventType !== 'WEDDING') continue;
      const slugMatch = [candidate.slug, candidate.originalSlug].some(value => wantedSlugs.has(normal(value)));
      const codeMatch = wantedCodes.has(code(candidate.code));
      if (slugMatch) slugMatches.add(candidate.id);
      if (code(candidate.code) && code(candidate.code) === code(local.code)) primaryCodeMatches.add(candidate.id);
      if (codeMatch) aliasMatches.add(candidate.id);
    }
    if (index + 1 >= result.totalPages) break;
  }
  // Source slug is authoritative. Some archived aliases overlap another
  // template's canonical code; they must not make an exact identity ambiguous.
  const matches = slugMatches.size ? slugMatches : primaryCodeMatches.size ? primaryCodeMatches : aliasMatches;
  if (matches.size !== 1) throw new SaveTemplateUnavailableError();
  const id = [...matches][0];
  templateIds.set(key, id);
  return id;
}
