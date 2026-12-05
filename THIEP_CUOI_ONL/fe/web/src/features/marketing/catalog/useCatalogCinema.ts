import { useEffect, useRef } from 'react';

/** Image-only depth, with no idle RAF and no React renders during movement. */
export function useCatalogCinema() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    const hero = element?.querySelector<HTMLElement>('#lovea-catalog-hero');
    if (!element || !hero) return;
    const layers = [...element.querySelectorAll<HTMLElement>('[data-cinema-depth]')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    let visible = true, raf = 0, disposed = false;
    let x = 0, y = 0, scroll = 0, targetX = 0, targetY = 0, targetScroll = 0;
    const arrivals: Animation[] = [];
    const phase = (value: 'idle' | 'running') => { if (element.dataset.cinemaRaf !== value) element.dataset.cinemaRaf = value; };
    phase('idle');
    const settle = () => arrivals.forEach(animation => animation.cancel());
    const paint = () => layers.forEach(layer => {
      const depth = Number(layer.dataset.cinemaDepth || 1);
      layer.style.setProperty('--cinema-x', `${x * depth}px`);
      layer.style.setProperty('--cinema-y', `${(y + scroll * 0.045) * depth}px`);
    });
    const cancel = () => { cancelAnimationFrame(raf); raf = 0; phase('idle'); };
    const tick = () => {
      raf = 0;
      if (disposed || !visible || document.hidden || motion.matches) { phase('idle'); return; }
      x += (targetX - x) * 0.14; y += (targetY - y) * 0.14; scroll += (targetScroll - scroll) * 0.16;
      paint();
      if (Math.abs(targetX - x) + Math.abs(targetY - y) + Math.abs(targetScroll - scroll) > 0.15) raf = requestAnimationFrame(tick);
      else { x = targetX; y = targetY; scroll = targetScroll; paint(); phase('idle'); }
    };
    const schedule = () => { if (!raf && visible && !document.hidden && !motion.matches) { phase('running'); raf = requestAnimationFrame(tick); } };
    const onScroll = () => { targetScroll = Math.min(480, Math.max(0, -hero.getBoundingClientRect().top)); schedule(); };
    const state = () => {
      const enabled = visible && !document.hidden && !motion.matches;
      element.dataset.cinemaMotion = enabled ? 'running' : 'paused';
      if (!enabled) { cancel(); settle(); }
      if (motion.matches) { x = y = scroll = targetX = targetY = targetScroll = 0; paint(); }
      else if (enabled) onScroll();
    };
    const move = (event: PointerEvent) => {
      if (!fine.matches || event.pointerType !== 'mouse' || motion.matches) return;
      const bounds = hero.getBoundingClientRect();
      targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 12;
      targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
      schedule();
    };
    const leave = () => { targetX = targetY = 0; schedule(); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; state(); });
    observer.observe(hero);
    hero.addEventListener('pointermove', move, { passive: true }); hero.addEventListener('pointerleave', leave);
    element.addEventListener('focusin', settle); element.addEventListener('pointerdown', settle);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', state); motion.addEventListener('change', state); fine.addEventListener('change', leave);
    if (!motion.matches && !document.hidden) {
      const art = element.querySelector<HTMLElement>('.catalog-scene-arrival');
      if (art) arrivals.push(art.animate([{ opacity: 0.7, transform: 'translateY(12px) scale(.988)' }, { opacity: 1, transform: 'none' }], { duration: 850, easing: 'cubic-bezier(.16,1,.3,1)' }));
      element.querySelectorAll<HTMLElement>('.catalog-title-line').forEach((line, index) => {
        arrivals.push(line.animate([{ clipPath: 'inset(0 0 8% 0)', transform: 'translateY(7px)' }, { clipPath: 'inset(0)', transform: 'none' }], { duration: 600, delay: index * 70, easing: 'cubic-bezier(.16,1,.3,1)' }));
      });
      const flourish = element.querySelector<SVGPathElement>('.catalog-heart-line');
      if (flourish) arrivals.push(flourish.animate([{ strokeDashoffset: '1' }, { strokeDashoffset: '0' }], { duration: 950, easing: 'cubic-bezier(.16,1,.3,1)' }));
    }
    state();
    return () => {
      disposed = true; cancel(); settle(); observer.disconnect();
      hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave);
      element.removeEventListener('focusin', settle); element.removeEventListener('pointerdown', settle);
      window.removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', state);
      motion.removeEventListener('change', state); fine.removeEventListener('change', leave);
    };
  }, []);
  return root;
}
