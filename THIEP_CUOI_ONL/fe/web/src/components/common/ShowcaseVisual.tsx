import { useState } from "react";
import { Crown } from "lucide-react";
import type { WeddingTemplate } from "../../types/domain";
import { TemplateInteriorPoster } from "./TemplateInteriorPoster";
import { InteriorHoverPreview } from "./InteriorHoverPreview";
import { useCardPreview } from "./card-preview/useCardPreview";
import { CardPreviewControls } from "./card-preview/CardPreviewControls";
import "./card-preview/card-preview.css";

// These source photos are landscape. Keep both faces inside the portrait crop.
const photoFocalPoints: Record<string, string> = {
  "thiep-cuoi-42": "60% top",
  "thiep-cuoi-48": "20% top",
};

export function ShowcaseVisual({
  template,
  onPreview,
  duplicate = false,
  onSelect,
  hoverIntent = false,
}: {
  template: WeddingTemplate;
  onPreview: () => void;
  duplicate?: boolean;
  onSelect?: () => void;
  hoverIntent?: boolean;
}) {
  const [posterFallback, setPosterFallback] = useState(false);
  const { phase, requested, mounted, running, setElement, onPointerEnter, onPointerLeave, onPointerDownCapture, onPointerCancel, onBlurCapture, activate, stop, step, onFocusCapture } = useCardPreview<HTMLElement>(template, hoverIntent);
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
      {!posterFallback && !/\/covers\//.test(template.thumbnailUrl) ? (
        <img
          src={template.thumbnailUrl}
          alt={template.name}
          width="390"
          height="585"
          style={{ objectPosition: photoFocalPoints[template.originalSlug] }}
          loading="lazy"
          decoding="async"
          onError={() => setPosterFallback(true)}
        />
      ) : (
        <TemplateInteriorPoster template={template} />
      )}
      <button type="button" className="card-preview-trigger" tabIndex={duplicate ? -1 : 0}
        aria-label={`Xem trước nội dung ${template.referenceCode || template.code}: ${template.name}`}
        aria-pressed={requested}
        onClick={event => activate(event, onPreview)} />
      {mounted && <InteriorHoverPreview template={template} active={running} />}
      <span
        className={`lovea-tier-badge${template.tier === "PREMIUM" ? " is-premium" : ""}`}
      >
        {template.tier === "PREMIUM" && <Crown size={13} />}
        {template.tier === "PREMIUM"
          ? "Premium"
          : template.tier === "BASIC"
            ? "Basic"
            : "Miễn phí"}
      </span>
      <CardPreviewControls active={mounted} onInformation={onPreview} onStop={stop} onStep={step} duplicate={duplicate}>
        {onSelect && <div className="card-preview-selection"><button type="button" onClick={event => { event.stopPropagation(); stop(); onSelect(); }}>Dùng mẫu</button></div>}
      </CardPreviewControls>
    </figure>
  );
}
