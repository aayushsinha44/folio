import { CalendarDays, Columns3, LayoutGrid, Radio } from "lucide-react";
import { Link, useLocation, useNavigation } from "react-router";

const tabs = [
  { to: "/home", label: "Posts", icon: LayoutGrid, also: "/posts" },
  { to: "/calendar", label: "Calendar", icon: CalendarDays, also: undefined },
  { to: "/board", label: "Board", icon: Columns3, also: undefined },
  { to: "/channels", label: "Channels", icon: Radio, also: undefined },
];

/** The tab the address is on, or the one being opened, so that a tap shows at once. A post's own pages count as Posts. */
function useActive() {
  const current = useLocation().pathname;
  const pathname = useNavigation().location?.pathname ?? current;
  return (tab: (typeof tabs)[number]) => pathname.startsWith(tab.to) || (!!tab.also && pathname.startsWith(tab.also));
}

/** The app's main pages, in the header beside the logo. Hidden on a phone, which has `BottomNav`. */
export function HeaderNav() {
  const isActive = useActive();
  return (
    <nav aria-label="Pages" className="hidden md:block">
      <ul className="flex gap-1">
        {tabs.map((tab) => (
          <li key={tab.to}>
            <Link
              to={tab.to}
              aria-current={isActive(tab) ? "page" : undefined}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(tab) ? "bg-brand-soft text-brand-ink" : "text-muted hover:bg-subtle hover:text-ink"
              }`}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The app's main pages as a tab bar at the bottom of a phone's screen, within reach of a thumb. */
export function BottomNav() {
  const isActive = useActive();
  return (
    <nav aria-label="Pages" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-4">
        {tabs.map((tab) => (
          <li key={tab.to}>
            <Link
              to={tab.to}
              aria-current={isActive(tab) ? "page" : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${isActive(tab) ? "text-brand-ink" : "text-muted"}`}
            >
              <tab.icon className="size-5" />
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
