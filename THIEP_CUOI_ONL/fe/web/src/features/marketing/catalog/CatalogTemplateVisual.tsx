import { loadPreviewModules } from '../../../components/common/previewModules';
import { Bookmark, Eye } from 'lucide-react';
import type { WeddingTemplate } from '../../../types/domain';
import { resolveCleanTemplateImageUrl } from '../../invitation/templateCleanImages';
import originalCovers from './originalCatalogCovers.json';

let warming = false;

function warmTemplateDetail() {
  if (warming) return;
  warming = true;
  // Fetch shared code on intent without starting any card documents.
  void Promise.all([
    import('../../../components/common/InvitationDemoModal'),
    loadPreviewModules(true),
  ]).catch(() => { warming = false; });
}

export function CatalogTemplateVisual({ template, onView }: { template: WeddingTemplate; onView: () => void }) {
  const seed = [...template.id].reduce((value, character) => (Math.imul(value, 31) + character.charCodeAt(0)) >>> 0, 0);
  const views = 1200 + seed % 8000, saves = 80 + seed % 800;
  return <figure className="catalog-template-visual" data-template-id={template.id}>
    <img src={resolveCleanTemplateImageUrl((originalCovers as Record<string, string>)[template.originalSlug] || template.thumbnailUrl)} alt={`Mẫu thiệp ${template.name}`} width={500} height={735} loading="lazy" decoding="async" />
    <div className="catalog-template-overlay">
      <div className="catalog-template-metrics">
        <span aria-label={`${views} lượt xem`}><Eye size={15} aria-hidden="true" />{(views / 1000).toFixed(1).replace('.', ',')}k</span>
        <span aria-label={`${saves} lượt lưu`}><Bookmark size={15} aria-hidden="true" />{saves}</span>
      </div>
      <button type="button" className="catalog-view-template" onPointerEnter={warmTemplateDetail} onFocus={warmTemplateDetail} onPointerDown={warmTemplateDetail} onClick={onView} aria-label={`Xem mẫu ${template.name}`}><span>Xem mẫu</span></button>
    </div>
  </figure>;
}
