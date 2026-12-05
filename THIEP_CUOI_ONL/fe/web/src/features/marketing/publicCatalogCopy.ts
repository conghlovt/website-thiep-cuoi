import { getAllTemplates } from "../../services/catalogService";

const weddingCount = getAllTemplates().filter(
  (template) => template.eventType === "WEDDING",
).length;

// Presentation-only reconciliation: legacy source data is preserved.
export function publicCatalogCopy(text: string) {
  return text
    .replace(/188\+?\s*mẫu/g, `${weddingCount} mẫu`)
    .replace(/CineLove/g, "Lovea");
}
