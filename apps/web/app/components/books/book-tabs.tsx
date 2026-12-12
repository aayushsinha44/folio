import { ChartColumn, ReceiptText, Settings, Users } from "lucide-react";
import { NavLink } from "react-router";

const tabs = [
  { to: "expenses", label: "Expenses", Icon: ReceiptText },
  { to: "reports", label: "Reports", Icon: ChartColumn },
  { to: "people", label: "People", Icon: Users },
  { to: "settings", label: "Settings", Icon: Settings },
];

const look = (isActive: boolean) =>
  isActive ? "border-brand text-brand-ink" : "border-transparent text-muted hover:text-ink";

export function BookTabs() {
  return (
    <nav className="flex gap-5 overflow-x-auto border-b border-line sm:gap-7">
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={label}
          to={to}
          className={({ isActive }) => `flex items-center gap-1.5 border-b-2 pb-3 text-sm font-medium ${look(isActive)}`}
        >
          <Icon className="hidden size-4 sm:block" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
