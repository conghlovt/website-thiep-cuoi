/** Shared by the embedded engine and serialized standalone opening listener. */
export function replayOpeningHero(doc: Document): void {
  const win = doc.defaultView;
  if (!win || win.matchMedia('(prefers-reduced-motion: reduce)').matches || doc.documentElement.dataset.clHeroReplaying) return;
  // These replacement covers already reveal the hero. Replaying its fade here
  // makes visible content jump back to 15% opacity after the cover disappears.
  if (['CL96', 'CL77'].includes(doc.documentElement.dataset.v5SingleEntry || '') ||
    doc.querySelector('[data-v5-design="album-leaf"], [data-v5-design="signature"]')) return;
  let source: { slug?: string; nodes?: Record<string, { type?: { resolvedName?: string }; props?: Record<string, unknown> }> } = {};
  try { source = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}'); } catch { return; }
  const batch = ['82', '108', '93', '77', '105', '94', '78', '99', '89', '65', '96', '59', '97', '90', '91', '86', '117', '148', '165', '147', '160', '123', '128', '136'];
  if (source.slug !== 'phong-bi-do' && !batch.some(number => source.slug === `thiep-cuoi-${number}`)) return;
  const animations: Animation[] = [];
  const compactOpening = ['thiep-cuoi-93', 'thiep-cuoi-65', 'thiep-cuoi-86', 'thiep-cuoi-160'].includes(source.slug || '');
  // No-cover templates already have a visible hero. Keep that paint stable
  // while giving opening gestures a short, subtle motion instead of fading
  // the entire invitation back out or running a second reveal sequence.
  const selector = '#root-page-container [data-cl-static-cover="true"]';
  doc.querySelectorAll<HTMLElement>(selector).forEach(node => {
    if (node.closest('[data-cl-dirty]') || node.parentElement?.closest('[data-cl-static-cover="true"]')) return;
    const bounds = node.getBoundingClientRect();
    if (!bounds.width || !bounds.height || bounds.bottom <= 0 || bounds.top >= win.innerHeight) return;
    const id = node.getAttribute('data-node-id') || node.closest('[data-node-id]')?.getAttribute('data-node-id') || '';
    const definition = source.nodes?.[id];
    const props = definition?.props || {};
    const type = definition?.type?.resolvedName || '';
    const backdrop = Number(props.width) >= 450 && Number(props.height) >= 480 && Number(props.zIndex || 0) <= 1;
    if (compactOpening && (backdrop || bounds.top >= win.innerHeight * 0.72)) return;
    const layer = backdrop ? 0 : ['MaterialBox', 'GeometricBox', 'LineBox'].includes(type) ? 1 : ['TextBox', 'DynamicText'].includes(type) ? 3 : 2;
    // Animate the content surface: the transition wrapper remains owned by
    // visibility observers and can be normalized again during touch opening.
    const surface = node.firstElementChild instanceof win.HTMLElement ? node.firstElementChild as HTMLElement : node;
    const original = ['opacity', 'transform'].map(property => ({ property, value: surface.style.getPropertyValue(property), priority: surface.style.getPropertyPriority(property) }));
    // Important cover protection would otherwise override Web Animations.
    node.dataset.clHeroAnimating = 'true';
    original.forEach(({ property, value }) => surface.style.setProperty(property, value));
    const restTransform = original.find(item => item.property === 'transform')?.value || 'none';
    const startTransform = compactOpening
      ? `${restTransform === 'none' ? '' : restTransform} translate3d(0, 4px, 0)`.trim()
      : layer ? 'translateY(14px)' : 'none';
    const animation = surface.animate([{ opacity: compactOpening ? 1 : 0.15, transform: startTransform }, { opacity: 1, transform: restTransform }], {
      duration: compactOpening ? 280 : 650, delay: layer * (compactOpening ? 24 : 180), easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards',
    });
    animation.id = 'cl-opening-hero';
    node.dataset.clHeroLayer = String(layer);
    surface.dataset.clHeroLayer = String(layer);
    const restore = () => { delete node.dataset.clHeroAnimating; original.forEach(({ property, value, priority }) => {
      if (value) surface.style.setProperty(property, value, priority);
      else surface.style.removeProperty(property);
    }); };
    animation.finished.then(restore, restore);
    animations.push(animation);
  });
  if (!animations.length) return;
  doc.documentElement.dataset.clHeroReplaying = 'true';
  void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    delete doc.documentElement.dataset.clHeroReplaying;
  });
}
