import { WEDDING_TEMPLATES } from '../../services/catalogData';
import { loadPublicTemplateCatalog } from '../../services/publicTemplateRegistry';
import { isLoveaCanvasEngine, sameLoveaTemplateSource } from '../../utils/loveaIdentity';
import { requestApi } from '../../services/apiClient';
import type { WeddingInvitationDto } from '../../services/invitationService';
import type { WeddingTemplate } from '../../types/domain';
import type { LoveaNodeOverride, LoveaPageRecord, LoveaPageSettings, LoveaPageStatus } from './loveaTypes';

type CanvasSnapshot = { schemaVersion?: 1 | 2; manifestVersion?: string; pageId: string; revision: number; designState: Record<string, LoveaNodeOverride>; settings: LoveaPageSettings; sourceTemplateId?: string; templateCode?: string };
export const statuses = new Set<LoveaPageStatus>(['draft', 'published', 'expired']);
const nodeTypes = new Set(['text', 'photo', 'calendar', 'map', 'qrgift', 'envelope', 'rsvp', 'countdown', 'video', 'other']);
const plain = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === 'string';
const stringFields = (value: Record<string, unknown>, fields: string[]) => fields.every(key => text(value[key]));

export function readCanvas(editorData?: string): CanvasSnapshot | null {
  if (!editorData) return null;
  try {
    const value: unknown = JSON.parse(editorData);
    if (!plain(value) || !isLoveaCanvasEngine(value.engine) || !text(value.pageId) || !value.pageId.trim()
      || !Number.isSafeInteger(value.revision) || (value.revision as number) < 0 || !plain(value.settings) || !plain(value.designState)) return null;
    const settings = value.settings;
    if (!stringFields(settings, ['pageName', 'customSlug', 'audioKey', 'audioTitle', 'audioUrl', 'guestGreetingPlaceholder'])
      || !statuses.has(settings.status as LoveaPageStatus) || typeof settings.autoScroll !== 'boolean' || typeof settings.showBottomToolbar !== 'boolean'
      || !['envelope', 'direct'].includes(String(settings.openingEffect)) || !['none', 'hearts', 'petals', 'sparkles'].includes(String(settings.snowflakeEffect))
      || !Array.isArray(settings.qrBankAccounts) || !settings.qrBankAccounts.every(bank => plain(bank) && stringFields(bank, ['id', 'bankName', 'accountNumber', 'accountHolder']) && (bank.bankBin === undefined || text(bank.bankBin)) && ['groom', 'bride'].includes(String(bank.role)))) return null;
    if (settings.sharedData !== undefined) {
      const shared = settings.sharedData;
      if (!plain(shared) || !stringFields(shared, ['groomName', 'brideName', 'weddingDate', 'ceremonyTime', 'receptionTime', 'venueName', 'venueAddress', 'mapUrl'])
        || !Array.isArray(shared.events) || !shared.events.every(event => plain(event) && stringFields(event, ['id', 'title', 'date', 'time', 'venue']))) return null;
    }
    if (!Object.entries(value.designState).every(([key, node]) => !['__proto__', 'prototype', 'constructor'].includes(key) && plain(node)
      && text(node.nodeId) && nodeTypes.has(String(node.type)))) return null;
    return value as unknown as CanvasSnapshot;
  } catch { return null; }
}

export function templateFor(...ids: Array<string | undefined>) {
  const wanted = new Set(ids.filter((id): id is string => typeof id === 'string' && !!id.trim()).map(id => id.trim().toLowerCase()));
  return WEDDING_TEMPLATES.find(template => template.eventType === 'WEDDING' && [template.id, template.code, template.slug, template.originalSlug, template.rawCode, template.referenceCode].some(id => id && wanted.has(id.toLowerCase())));
}

let backendTemplates: Promise<Map<string, WeddingTemplate>> | null = null;
export function getBackendTemplateMap(): Promise<Map<string, WeddingTemplate>> {
  if (!backendTemplates) {
    backendTemplates = (async () => {
      const mapping = new Map<string, WeddingTemplate>();
      // The public API lists at most50 items/page and resolves individual paths
      // by code/slug, not UUID. Map exact IDs without guessing a source template.
      for (let page = 0; page < 20; page += 1) {
        const result = await requestApi<{ items: unknown[]; totalPages: number }>(`/api/v1/templates?eventType=WEDDING&size=50&page=${page}`);
        if (!Array.isArray(result?.items) || !Number.isSafeInteger(result.totalPages) || result.totalPages < 0) throw new Error('Invalid template metadata');
        for (const item of result.items) {
          if (!plain(item) || !text(item.id) || item.eventType !== 'WEDDING') continue;
          const template = templateFor(text(item.code) ? item.code : undefined, text(item.originalSlug) ? item.originalSlug : undefined, text(item.slug) ? item.slug : undefined);
          if (template && sameLoveaTemplateSource(template.source, item.source)) mapping.set(item.id, template);
        }
        if (page + 1 >= result.totalPages) break;
      }
      return mapping;
    })().catch(error => { backendTemplates = null; throw error; });
  }
  return backendTemplates;
}

/** Decode the complete owned draft. A public snapshot is decoded separately and never substitutes for a missing draft. */
export async function cloudInvitationRecord(server: WeddingInvitationDto, pageId?: string): Promise<LoveaPageRecord> {
  await loadPublicTemplateCatalog();
  const canvas = readCanvas(server.editorData);
  if (!canvas || !Number.isSafeInteger(server.draftRevision)) throw new Error('Dữ liệu bản nháp trên máy chủ chưa tương thích.');
  const template = templateFor(canvas.sourceTemplateId, canvas.templateCode) || (await getBackendTemplateMap()).get(server.templateId);
  if (!template || (canvas.sourceTemplateId && canvas.sourceTemplateId !== template.id)) throw new Error('Chưa xác định được đúng mẫu gốc. Không thay thế bằng mẫu khác.');
  let published: CanvasSnapshot | null = null;
  if (server.publishedSnapshot) {
    try { published = readCanvas(JSON.parse(server.publishedSnapshot).editorData); } catch { /* A missing legacy public document is not the current draft. */ }
  }
  return {
    pageId: pageId || canvas.pageId, schemaVersion: canvas.schemaVersion, manifestVersion: canvas.manifestVersion,
    backendId: server.id, ownerId: server.userId, serverRevision: server.draftRevision, serverPublishedRevision: server.publishedRevision,
    sourceTemplateId: template.id, templateCode: template.code, templateName: template.name,
    demoUrl: canvas.manifestVersion?.startsWith('admin-v1-') && template.demoUrl.includes('/document')
      ? template.demoUrl.replace(/version=\d+/, `version=${canvas.manifestVersion.slice(9)}`) : template.demoUrl,
    thumbnailUrl: template.thumbnailUrl,
    sourceDefaultsPending: false, localRevision: canvas.revision, syncedRevision: canvas.revision,
    designState: canvas.designState, settings: { ...canvas.settings, customSlug: server.slug, status: server.isPublished ? 'published' : server.publishedRevision != null ? 'expired' : 'draft' },
    publishedRevision: published?.revision ?? null, publishedSourceTemplateId: published?.sourceTemplateId, publishedTemplateCode: published?.templateCode,
    publishedDesignState: published?.designState ?? null, publishedSettings: published ? { ...published.settings, customSlug: server.slug, status: 'published' } : null,
    createdAt: server.createdAt || server.updatedAt, updatedAt: server.updatedAt, lastSavedAt: server.updatedAt, lastBackupAt: null,
  };
}
