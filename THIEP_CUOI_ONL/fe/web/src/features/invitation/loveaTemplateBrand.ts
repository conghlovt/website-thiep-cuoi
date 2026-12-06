/** Also serialized into standalone previews: keep this function self-contained. */
export function brandLoveaTemplateDefaults(doc: Document): void {
  const canvas = doc.getElementById('root-page-container');
  if (!canvas) return;
  let nodes: Record<string, { props?: { text?: unknown } }>;
  try {
    const metadata = doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template');
    nodes = JSON.parse(metadata?.textContent || '{}').nodes || {};
  } catch { return; }
  const provider = /\b(?:cinelove|chungdoi)\b/i;
  const walker = doc.createTreeWalker(canvas, 4);
  let text: Node | null;
  while ((text = walker.nextNode())) {
    const parent = text.parentElement;
    if (!parent || parent.closest('script,style,template,[data-cl-dirty]')) continue;
    const identity = parent.closest<HTMLElement>('[data-node-id]')?.dataset.nodeId;
    const original = identity ? nodes[identity]?.props?.text : undefined;
    if (typeof original !== 'string' || !provider.test(original)) continue;
    const value = text.nodeValue || '';
    // Contacts/URLs have their own removal policy; never invent Lovea domains.
    if (!provider.test(value) || /@|https?:|www\.|cinelove\.|chungdoi\./i.test(value)) continue;
    text.nodeValue = value.replace(/\b(?:cinelove|chungdoi)\b/gi, 'Lovea');
  }
}
