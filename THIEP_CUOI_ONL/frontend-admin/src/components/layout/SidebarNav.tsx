import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

export interface SidebarNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  badgeCount?: number;
  active: boolean;
}

interface Box {
  top: number;
  height: number;
}

/**
 * Sidebar navigation with a "chasing" glass indicator:
 * the active capsule glides to the selected item and a softer trailing
 * capsule follows a beat behind it; a hover capsule trails the pointer.
 */
export function SidebarNav({ items }: { items: SidebarNavItem[] }) {
  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [activeBox, setActiveBox] = useState<Box | null>(null);
  const [hoverBox, setHoverBox] = useState<Box | null>(null);
  const [hoverVisible, setHoverVisible] = useState(false);
  const [ready, setReady] = useState(false);

  const activeIndex = items.findIndex((i) => i.active);
  const signature = items.map((i) => `${i.to}:${i.badgeCount ?? ''}`).join('|');

  const measure = useCallback((index: number): Box | null => {
    const el = itemRefs.current[index];
    if (!el) return null;
    return { top: el.offsetTop, height: el.offsetHeight };
  }, []);

  useLayoutEffect(() => {
    const next = activeIndex >= 0 ? measure(activeIndex) : null;
    setActiveBox(next);
    if (next && !ready) {
      const id = requestAnimationFrame(() => setReady(true));
      return () => cancelAnimationFrame(id);
    }
  }, [activeIndex, measure, ready, signature]);

  useLayoutEffect(() => {
    const onResize = () => {
      if (activeIndex >= 0) setActiveBox(measure(activeIndex));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeIndex, measure]);

  const showHover = (index: number) => {
    const box = measure(index);
    if (!box) return;
    setHoverBox(box);
    setHoverVisible(true);
  };

  const boxStyle = (box: Box | null): CSSProperties =>
    box
      ? { transform: `translateY(${box.top}px)`, height: box.height }
      : { opacity: 0 };

  return (
    <nav
      ref={navRef}
      aria-label="Menu quản trị chính"
      className="glass-nav relative mt-6 space-y-1"
      data-ready={ready ? 'true' : undefined}
      onMouseLeave={() => setHoverVisible(false)}
    >
      <span aria-hidden="true" className="glass-nav-hover" data-visible={hoverVisible ? 'true' : undefined} style={boxStyle(hoverBox)} />
      <span aria-hidden="true" className="glass-nav-tail" style={boxStyle(activeBox)} />
      <span aria-hidden="true" className="glass-nav-indicator" style={boxStyle(activeBox)} />

      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            data-active={item.active ? 'true' : undefined}
            onMouseEnter={() => showHover(index)}
            onFocus={() => showHover(index)}
            onBlur={() => setHoverVisible(false)}
            className="glass-nav-item relative z-10 flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon className="glass-nav-icon h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </span>
            {item.badgeCount !== undefined ? (
              <span
                className="tabular-nums rounded-full px-2 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--lg-glass-subtle)',
                  color: 'var(--lg-ink-secondary)',
                }}
              >
                {item.badgeCount}
              </span>
            ) : null}
          </NavLink>
        );
      })}
    </nav>
  );
}
