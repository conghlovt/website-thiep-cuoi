import { displayTemplateCode } from '../../utils/displayTemplateCode';
import type { WeddingTemplate } from "../../types/domain";
import { TemplateCoverPoster } from "./TemplateCoverPoster";
import { InteriorHoverPreview } from "./InteriorHoverPreview";
import { useCardPreview } from "./card-preview/useCardPreview";
import { CardPreviewControls } from "./card-preview/CardPreviewControls";
import "./card-preview/card-preview.css";


export function ShowcaseVisual({
  template,
  onPreview,
  duplicate = false,
  onSelect,
  hoverIntent = false,
  interior = false,
}: {
  template: WeddingTemplate;
  onPreview: () => void;
  duplicate?: boolean;
  onSelect?: () => void;
  hoverIntent?: boolean;
  interior?: boolean;
}) {
  const { phase, requested, mounted, running, onPhaseChange, toggle, previewKey, setElement, onPointerEnter, onPointerLeave, onPointerDownCapture, onPointerCancel, onBlurCapture, activate, stop, step, onFocusCapture } = useCardPreview<HTMLElement>(template, hoverIntent);
  return (
    <figure
      ref={setElement}
      className="lovea-showcase-visual"
      data-template-id={template.id}
      data-card-preview={phase}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDownCapture={onPointerDownCapture}
      onPointerCancel={onPointerCancel}
      onBlurCapture={onBlurCapture}
      onFocusCapture={onFocusCapture}
    >
      <TemplateCoverPoster template={template} interior={interior} />
      <button type="button" className="card-preview-trigger" tabIndex={duplicate ? -1 : 0}
        aria-label={`Xem trước nội dung ${displayTemplateCode(template.referenceCode || template.code)}: ${template.name}`}
        aria-pressed={requested} aria-busy={phase === 'LOADING' || phase === 'OPENING'}
        onClick={event => activate(event, onPreview)} />
      {mounted && <InteriorHoverPreview key={previewKey} template={template} active={running} onPhaseChange={onPhaseChange} />}
      {phase === 'ERROR' && <span className="card-preview-status" role="alert">Chưa tải được thiệp. Chạm để thử lại.</span>}
      <CardPreviewControls active={mounted} running={running} onToggle={toggle} onInformation={onPreview} onStop={stop} onStep={step} duplicate={duplicate}>
        {onSelect && <div className="card-preview-selection"><button type="button" onClick={event => { event.stopPropagation(); stop(); onSelect(); }}>Dùng mẫu</button></div>}
      </CardPreviewControls>
    </figure>
  );
}
