import type { WeddingTemplate } from "../types/domain";

export function getTemplateInteriorUrl(
  template: Pick<WeddingTemplate, "originalSlug">,
) {
  return `/images/interiors/${encodeURIComponent(template.originalSlug)}.webp`;
}
