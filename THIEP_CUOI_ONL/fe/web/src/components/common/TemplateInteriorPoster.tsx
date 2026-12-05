import { useState } from "react";
import type { WeddingTemplate } from "../../types/domain";
import "./template-interior-poster.css";
import { getTemplateInteriorUrl } from "../../utils/templateInterior";

/** Catalog imagery only; demo/detail keep the original opening and cover runtime. */
export function TemplateInteriorPoster({
  template,
  className,
  loading = "lazy",
}: {
  template: Pick<WeddingTemplate, "originalSlug" | "name">;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span
        className={`${className || ""} template-interior-unavailable`}
        role="img"
        aria-label={`Chưa tải được nội dung ${template.name}`}
        data-template-interior={template.originalSlug}
      >
        Nội dung thiệp chưa tải được
      </span>
    );
  return (
    <img
      src={getTemplateInteriorUrl(template)}
      alt={`Nội dung bên trong ${template.name}`}
      width="390"
      height="700"
      loading={loading}
      decoding="async"
      className={className}
      data-template-interior={template.originalSlug}
      onError={() => setFailed(true)}
    />
  );
}
