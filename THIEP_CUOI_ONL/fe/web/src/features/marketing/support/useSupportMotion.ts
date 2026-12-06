import { useEffect, type RefObject } from 'react';

export function useSupportMotion(scope: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const hero = root.querySelector<HTMLElement>('.support-hero');
    let observer: IntersectionObserver | undefined, heroObserver: IntersectionObserver | undefined;
    let active = true, frame = 0, x = 0, y = 0, targetX = 0, targetY = 0;
    const clear = () => { cancelAnimationFrame(frame); frame = 0; x = y = targetX = targetY = 0; hero?.style.removeProperty('--support-x'); hero?.style.removeProperty('--support-y'); };
    const tick = () => {
      if (!active || reduced.matches || document.hidden) { clear(); return; }
      x += (targetX - x) * .14; y += (targetY - y) * .14;
      hero?.style.setProperty('--support-x', `${x.toFixed(2)}px`); hero?.style.setProperty('--support-y', `${y.toFixed(2)}px`);
      frame = Math.abs(targetX - x) + Math.abs(targetY - y) < .08 ? 0 : requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      if (!active || reduced.matches || document.hidden || event.pointerType !== 'mouse' || !matchMedia('(pointer:fine)').matches) return;
      targetX = (event.clientX / innerWidth - .5) * 12; targetY = (event.clientY / innerHeight - .5) * 8;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => { targetX = targetY = 0; if (active && !reduced.matches && !frame) frame = requestAnimationFrame(tick); };
    const visibility = () => { if (document.hidden) clear(); };
    const configure = () => {
      clear(); observer?.disconnect(); heroObserver?.disconnect();
      root.classList.toggle('support-motion', !reduced.matches);
      root.querySelectorAll('[data-support-reveal]').forEach(node => node.classList.remove('support-reveal-in'));
      if (reduced.matches) return;
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('support-reveal-in'); observer?.unobserve(entry.target); }
      }), { threshold: .1 });
      root.querySelectorAll('[data-support-reveal]').forEach(node => observer?.observe(node));
      if (hero) { heroObserver = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; if (!active) clear(); }); heroObserver.observe(hero); }
    };
    configure(); reduced.addEventListener('change', configure);
    hero?.addEventListener('pointermove', move, { passive: true }); hero?.addEventListener('pointerleave', leave, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    return () => { clear(); observer?.disconnect(); heroObserver?.disconnect(); reduced.removeEventListener('change', configure); hero?.removeEventListener('pointermove', move); hero?.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', visibility); };
  }, [scope]);
}
