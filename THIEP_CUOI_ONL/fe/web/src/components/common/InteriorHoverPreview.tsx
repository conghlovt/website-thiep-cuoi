import { lazy, Suspense } from 'react';
import type { WeddingTemplate } from '../../types/domain';
import type { PreviewPhase } from './card-preview/cardPreviewCoordinator';
const LivePreview = lazy(() => import('./TemplateCardLivePreview').then(module => ({ default: module.TemplateCardLivePreview })));
export function InteriorHoverPreview({ template, active, onPhaseChange }: { template: WeddingTemplate; active: boolean; onPhaseChange: (phase: PreviewPhase) => void }) {
  return <Suspense fallback={<span className="card-preview-status" role="status">Đang tải bìa thiệp…</span>}>
    <LivePreview template={template} active={active} onPhaseChange={onPhaseChange} />
  </Suspense>;
}
