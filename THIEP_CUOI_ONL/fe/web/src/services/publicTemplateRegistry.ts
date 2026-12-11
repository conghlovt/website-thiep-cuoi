import { WEDDING_TEMPLATES } from './catalogData';
import type { WeddingTemplate } from '../types/domain';

interface CatalogRow {
  id: string; slug: string; code: string; original_slug: string; name: string; description: string;
  style_category: string; color_code: string; color_label: string;
  thumbnail_url: string; preview_url: string; is_new: boolean; is_featured: boolean; is_bilingual: boolean;
  usage_count: number; admin_generated: boolean; admin_published_version: number | null;
  admin_status: 'DRAFT' | 'PUBLISHED' | 'HIDDEN';
  editor_source_id?: string | null;
  config?: { cover?: Record<string, string>; openingEffect?: { type?: WeddingTemplate['openingEffectType'] } };
}

let published: Set<string> | null = null;
let pending: Promise<void> | undefined;
let loadedAt = 0;

// Imported templates already have local, reviewed presentation assets. Snapshot
// those before API metadata mutates the catalog objects across refreshes.
const sourceArtwork = new Map(WEDDING_TEMPLATES.map(template => [template.id, {
  thumbnailUrl: template.thumbnailUrl,
  showcaseUrl: template.showcaseUrl,
}]));

export function publishedTemplates(): WeddingTemplate[] {
  return published ? WEDDING_TEMPLATES.filter(template => published!.has(template.id)) : [];
}

/** Retain source identities and assets for existing invitations; only selection/catalog visibility changes. */
export async function loadPublicTemplateCatalog(force = false): Promise<void> {
  if (!force && published && Date.now() - loadedAt < 15_000) return;
  if (pending) return pending;
  pending = (async () => {
    const response = await fetch('/api/v1/templates/admin-catalog', { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
    const body = await response.json() as { success: boolean; data: CatalogRow[]; message?: string };
    if (!response.ok || !body.success || !Array.isArray(body.data)) throw new Error(body.message || 'Chưa tải được kho mẫu. Vui lòng thử lại.');
    const available = new Set<string>();
    for (const row of body.data) {
      const local = WEDDING_TEMPLATES.find(template => template.id === row.id || template.id === row.editor_source_id)
        || WEDDING_TEMPLATES.find(template => template.slug === row.slug || template.code === row.code);
      const cover = row.config?.cover;
      const identity = local?.id || row.id;
      const generated: WeddingTemplate = {
        id: identity, code: row.code, slug: row.slug, originalSlug: row.original_slug || row.slug,
        name: row.name, description: row.description || '', source: 'LOVEA', eventType: 'WEDDING',
        eventSubType: 'WEDDING', eventSubTypeLabel: 'Thiệp cưới', genreLabel: 'Thiệp cưới',
        styleCategory: 'MODERN', styleLabel: row.style_category, subStyle: 'MOD_EDITORIAL_CINEMA',
        subStyleLabel: row.style_category, colorTag: 'KEM_VANG', colorCode: row.color_code,
        colorLabel: row.color_label || '', accentColor: cover?.secondaryColor || row.color_code,
        thumbnailUrl: row.thumbnail_url, showcaseUrl: row.thumbnail_url,
        demoUrl: row.preview_url, detailUrl: `/template/${row.slug}/preview`, tags: [],
        isNew: row.is_new, isFeatured: row.is_featured, isBilingual: row.is_bilingual,
        usageCount: row.usage_count, viewsCount: 0, likesCount: 0,
        hasEnvelopeEffect: row.admin_generated && row.config?.openingEffect?.type !== 'NONE',
        openingEffectType: row.admin_generated ? row.config?.openingEffect?.type || 'NONE' : 'NONE',
        isCustomPreview: true,
        sampleCouple: { groomName: cover?.sampleGroom || '', brideName: cover?.sampleBride || '',
          weddingDateLabel: cover?.sampleDate || '', lunarDateLabel: '', venueName: cover?.sampleVenue || '',
          venueAddress: '', quote: cover?.envelopeGreeting || '' },
      };
      if (!local && !row.admin_generated) {
        const original = WEDDING_TEMPLATES.find(template => template.originalSlug === row.original_slug);
        if (original) Object.assign(generated, { ...original, id: identity, code: row.code, slug: row.slug,
          name: row.name, demoUrl: row.preview_url,
          detailUrl: `/template/${row.slug}/preview`, ...sourceArtwork.get(original.id),
          isNew: row.is_new, isFeatured: row.is_featured,
          usageCount: row.usage_count });
      }
      if (local) {
        if (row.admin_generated) Object.assign(local, generated);
        // Imported source presentation and semantic metadata stay authoritative.
        else Object.assign(local, { code: row.code, slug: row.slug, name: row.name, isFeatured: row.is_featured,
          usageCount: row.usage_count, isNew: row.is_new, ...sourceArtwork.get(local.id) });
      } else WEDDING_TEMPLATES.push(generated);
      if (row.admin_status === 'PUBLISHED') available.add(identity);
    }
    published = available;
    loadedAt = Date.now();
  })().finally(() => { pending = undefined; });
  return pending;
}
