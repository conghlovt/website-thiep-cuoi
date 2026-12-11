/** Serialized into standalone previews as well as used by the editor. */
export function removeTemplateProviderBrand(doc: Document): void {
  const selector = [
    '.watermark', '.watermark-content', '.watermark-link',
    'a[href*="cinelove.me" i]', 'a[href*="zenlove.me" i]',
    'img[src*="logo-cinelove" i]', 'img[src*="logo-zenlove" i]',
    'img[src*="/logos/"][alt*="cinelove" i]',
    '[style*="logo-cinelove" i]', '[style*="logo-zenlove" i]',
  ].join(',');
  if (!doc.getElementById('lovea-provider-brand-style')) {
    const style = doc.createElement('style');
    style.id = 'lovea-provider-brand-style';
    style.textContent = selector + '{display:none!important;visibility:hidden!important;pointer-events:none!important}';
    (doc.head || doc.documentElement).append(style);
  }
  doc.querySelectorAll(selector).forEach(element => {
    if (!element.closest('[data-cl-dirty]')) element.remove();
  });
}
