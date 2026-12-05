import { useEffect, type RefObject } from "react";
// Stable layout; no React state or layout reads inside animation frames.
export function useAboutMotion(page: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = page.current;
    if (!root) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    let heroObserver: IntersectionObserver | undefined;
    let frame = 0, active = true, targetX = 0, targetY = 0, x = 0, y = 0;
    const scene = root.querySelector<HTMLElement>("[data-about-depth]");
    const clear = () => {
      cancelAnimationFrame(frame); frame = 0; targetX = targetY = x = y = 0;
      scene?.style.removeProperty("--depth-x"); scene?.style.removeProperty("--depth-y");
    };
    const tick = () => {
      x += (targetX - x) * .12; y += (targetY - y) * .12;
      const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < .06;
      if (settled) { x = targetX; y = targetY; }
      scene?.style.setProperty("--depth-x", x.toFixed(2) + "px");
      scene?.style.setProperty("--depth-y", y.toFixed(2) + "px");
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      if (!active || document.hidden || reduced.matches || event.pointerType !== "mouse") return;
      targetX = (event.clientX / innerWidth - .5) * 10; targetY = (event.clientY / innerHeight - .5) * 6;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => { targetX = targetY = 0; if (active && !reduced.matches && !frame) frame = requestAnimationFrame(tick); };
    const visibility = () => { if (document.hidden) clear(); };
    const configure = () => {
      observer?.disconnect(); heroObserver?.disconnect(); clear();
      root.querySelectorAll("[data-about-reveal]").forEach(el => el.classList.remove("about-reveal-ready", "about-reveal-in"));
      root.classList.toggle("about-motion", !reduced.matches);
      if (reduced.matches) return;
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("about-reveal-in"); observer?.unobserve(entry.target); }
      }), { threshold: .12 });
      root.querySelectorAll("[data-about-reveal]").forEach(el => {
        if (el.getBoundingClientRect().top >= innerHeight) { el.classList.add("about-reveal-ready"); observer?.observe(el); }
      });
      const hero = root.querySelector(".about-hero");
      if (hero) { heroObserver = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; if (!active) clear(); }); heroObserver.observe(hero); }
    };
    configure(); reduced.addEventListener("change", configure);
    root.addEventListener("pointermove", move, { passive: true }); root.addEventListener("pointerleave", leave, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    return () => { clear(); observer?.disconnect(); heroObserver?.disconnect(); reduced.removeEventListener("change", configure); root.removeEventListener("pointermove", move); root.removeEventListener("pointerleave", leave); document.removeEventListener("visibilitychange", visibility); };
  }, [page]);
}
