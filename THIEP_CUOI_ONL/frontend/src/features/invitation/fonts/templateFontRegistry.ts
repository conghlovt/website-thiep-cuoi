export interface TemplateFontFaceDefinition {
  family: string;
  url: string;
  weight: string;
  style: string;
  unicodeRange?: string;
}

// Aliases match the template CSS. Descriptors reflect the actual archived faces.
// Original text weights remain unchanged and use normal browser font matching.
// Source paths, CRC32 and SHA-256 are recorded in the public font manifest.
export const TEMPLATE_FONT_FACES: readonly TemplateFontFaceDefinition[] = [
  { family: 'Carlytte', url: '/legacy/cinelove/fonts/carlytte.woff2', weight: '400', style: 'normal' },
  { family: 'Quicksand', url: '/legacy/cinelove/fonts/quicksand.woff2', weight: '400', style: 'normal' },
  { family: 'Belinda Avenue', url: '/legacy/cinelove/fonts/belinda-avenue.woff2', weight: '400', style: 'normal' },
  { family: 'HoaTay1', url: '/legacy/cinelove/fonts/hoatay1.woff2', weight: '400', style: 'normal' },
  { family: 'BucThu', url: '/legacy/cinelove/fonts/bucthu.woff2', weight: '400', style: 'normal' },
  { family: 'The Hamstter', url: '/legacy/cinelove/fonts/the-hamstter.woff2', weight: '400', style: 'normal' },
  { family: 'Aquarelle', url: '/legacy/cinelove/fonts/aquarelle.woff2', weight: '400', style: 'normal' },
  { family: 'PlayfairDisplay', url: '/legacy/cinelove/fonts/playfairdisplay.woff2', weight: '400', style: 'normal' },
  {
    family: 'The Artisan',
    url: 'https://assets.cinelove.me/fonts/webfonts/the-artisan/the-artisan.woff2',
    weight: '400',
    style: 'normal',
  },
];

export function findTemplateFont(family: string): TemplateFontFaceDefinition | undefined {
  const normalized = family.toLowerCase();
  return TEMPLATE_FONT_FACES.find((font) => font.family.toLowerCase() === normalized);
}
