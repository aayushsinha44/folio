import { CalendarDays, LayoutGrid, Radio } from "lucide-react";
import { NavLink } from "react-router";

const tabs = [
  { to: "/home", label: "Posts", icon: LayoutGrid },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/channels", label: "Channels", icon: Radio },
];

/** The app's main pages, as tabs under the header. A post's own pages count as Posts. */
export function AppNav() {
  return (
    <nav aria-label="Pages" className="border-b border-line bg-surface">
      <ul className="mx-auto flex max-w-5xl gap-1 px-2 sm:px-4">
        {tabs.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive, isPending }) =>
                `flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors ${
                  isActive || isPending ? "border-brand text-brand-ink" : "border-transparent text-muted hover:text-ink"
                }`
              }
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
