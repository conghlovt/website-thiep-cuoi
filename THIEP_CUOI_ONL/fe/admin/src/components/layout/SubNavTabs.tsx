import { NavLink } from 'react-router-dom';

export interface SubTabItem {
  to: string;
  label: string;
  end?: boolean;
}

export function SubNavTabs({ items }: { items: SubTabItem[] }) {
  return (
    <nav aria-label="Điều hướng trang con" className="glass-pill-track">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className="glass-pill-item inline-flex items-center px-3.5 py-1.5 text-xs sm:text-sm min-h-8"
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
