import rawAssets from './cleanedTemplateAssets.json' with { type: 'json' };
import retiredImages from './retiredTemplateImages.json' with { type: 'json' };
import { canonicalLoveaAssetPath } from '../../utils/loveaAssetPath.ts';

export interface TemplateImageOverride {
  url: string;
  crops: Record<string, string>;
}

export type TemplateImageOverrides = Record<string, TemplateImageOverride>;
const assets: TemplateImageOverrides = rawAssets;
const retired: Record<string, string> = retiredImages;

/** Match the same source photograph across archived, CDN and resized URLs. */
export function resolveCleanTemplateImageUrl(value: string, restored: TemplateImageOverrides = {}): string {
  value = canonicalLoveaAssetPath(value);
  const decoded = value.replace(/&amp;/g, '&');
  const current = (url: string) => retired[url] || url;
  if (retired[decoded]) return retired[decoded];
  if (assets[decoded] || restored[decoded]) return current((assets[decoded] || restored[decoded]).url);
  // Archived HTML also contains relative links into the local image archive.
  // Resolve only known archive folders and exact reviewed aliases.
  const archived = decoded.match(/^(?:\.\.\/)+(restored|repaired|inpainted|cleaned|originals|_external|config)\/(.+)$/);
  if (archived) {
    const local = `/legacy/cinelove/${archived[1]}/${archived[2]}`;
    if (retired[local]) return retired[local];
    if (assets[local] || restored[local]) return current((assets[local] || restored[local]).url);
  }
  const match = decoded.match(/(?:assets|img|cdn)\.cinelove\.me\/((?:templates\/assets|uploads)\/[^/?#]+\/[^/?#.]+)/i);
  if (!match) return value;
  const replacement = assets[match[1]] || restored[match[1]];
  if (!replacement) return value;
  const crop = decoded.match(/[?&]crop=([\d.,-]+)/)?.[1]
    || decoded.match(/\.crop_([\d_]+)_/i)?.[1].replace(/_/g, ',');
  // A source crop must retain its own geometry; never silently show a full photo.
  if (crop) return current(replacement.crops[crop] || value);
  return current(replacement.url);
}

export function rewriteCleanTemplateImageUrls(value: string, restored: TemplateImageOverrides = {}): string {
  return value.replace(
    /(?:https?:\/\/|\/legacy\/cinelove\/|(?:\.\.\/)+)[^\s"'()<>]+?\.(?:png|jpe?g|webp|jfif|svg)(?:\?[^\s"'()<>]*)?/gi,
    (url) => resolveCleanTemplateImageUrl(url, restored)
  );
}

