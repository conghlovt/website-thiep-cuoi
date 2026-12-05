import { useEffect, type RefObject } from 'react';

/** Finite reveals never own a marquee node, its ancestors or interaction state. */
export function useHomeReferenceMotion(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const running = new Set<Animation>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const node = entry.target as HTMLElement;
        observer.unobserve(node);
        if (media.matches || document.hidden || !node.animate || node.matches(':hover,:focus-within')) continue;
        if (running.size >= 6) running.values().next().value?.finish();
        const animation = node.animate([{ opacity: .72, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
        running.add(animation);
        animation.onfinish = animation.oncancel = () => running.delete(animation);
      }
    }, { threshold: .12 });
    root.querySelectorAll<HTMLElement>('[data-home-ref-reveal]').forEach(node => {
      if (!node.closest('#bo-suu-tap') && !node.contains(root.querySelector('#bo-suu-tap'))) observer.observe(node);
    });
    const finish = () => { for (const animation of running) animation.finish(); running.clear(); };
    const preference = () => { if (media.matches) finish(); };
    const visibility = () => { if (document.hidden) finish(); };
    media.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); for (const animation of running) animation.cancel(); running.clear(); media.removeEventListener('change', preference); document.removeEventListener('visibilitychange', visibility); };
  }, [scope]);
}
