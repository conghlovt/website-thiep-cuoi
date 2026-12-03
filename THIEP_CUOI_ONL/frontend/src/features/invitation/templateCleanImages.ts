import rawAssets from './cleanedTemplateAssets.json' with { type: 'json' };

export interface TemplateImageOverride {
  url: string;
  crops: Record<string, string>;
}

export type TemplateImageOverrides = Record<string, TemplateImageOverride>;
const assets: TemplateImageOverrides = rawAssets;

/** Match the same source photograph across archived, CDN and resized URLs. */
export function resolveCleanTemplateImageUrl(value: string, restored: TemplateImageOverrides = {}): string {
  const decoded = value.replace(/&amp;/g, '&');
  if (assets[decoded] || restored[decoded]) return (assets[decoded] || restored[decoded]).url;
  // Archived HTML also contains relative links into the local image archive.
  // Resolve only known archive folders and exact reviewed aliases.
  const archived = decoded.match(/^(?:\.\.\/)+(restored|repaired|inpainted|cleaned)\/(.+)$/);
  if (archived) {
    const local = `/legacy/cinelove/${archived[1]}/${archived[2]}`;
    if (assets[local] || restored[local]) return (assets[local] || restored[local]).url;
  }
  const match = decoded.match(/(?:assets|img|cdn)\.cinelove\.me\/((?:templates\/assets|uploads)\/[^/?#]+\/[^/?#.]+)/i);
  if (!match) return value;
  const replacement = assets[match[1]] || restored[match[1]];
  if (!replacement) return value;
  const crop = decoded.match(/[?&]crop=([\d.,-]+)/)?.[1]
    || decoded.match(/\.crop_([\d_]+)_/i)?.[1].replace(/_/g, ',');
  // A source crop must retain its own geometry; never silently show a full photo.
  if (crop) return replacement.crops[crop] || value;
  return replacement.url;
}

export function rewriteCleanTemplateImageUrls(value: string, restored: TemplateImageOverrides = {}): string {
  return value.replace(
    /(?:https?:\/\/|\/legacy\/cinelove\/|(?:\.\.\/)+)[^\s"'()<>]+?\.(?:png|jpe?g|webp|jfif|svg)(?:\?[^\s"'()<>]*)?/gi,
    (url) => resolveCleanTemplateImageUrl(url, restored)
  );
}

