import { Spinner } from "@expense/ui";
import { ChartColumn, ReceiptText, Settings, Target, Users } from "lucide-react";
import { NavLink, useNavigation } from "react-router";

const tabs = [
  { to: "expenses", label: "Expenses", Icon: ReceiptText },
  { to: "reports", label: "Reports", Icon: ChartColumn },
  { to: "budgets", label: "Budgets", Icon: Target },
  { to: "people", label: "People", Icon: Users },
  { to: "settings", label: "Settings", Icon: Settings },
];

const look = (isSelected: boolean) =>
  isSelected ? "border-brand text-brand-ink" : "border-transparent text-muted hover:text-ink";

/** A tab is selected as soon as it is pressed, with a spinner until its page is ready. */
export function BookTabs() {
  const leaving = useNavigation().location !== undefined;

  return (
    <nav className="flex justify-between gap-3 overflow-x-auto border-b border-line sm:justify-start sm:gap-7">
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={label}
          to={to}
          className={({ isActive, isPending }) =>
            `flex items-center gap-1.5 border-b-2 pb-3 text-sm font-medium ${look(isPending || (isActive && !leaving))}`
          }
        >
          {({ isPending }) => (
            <>
              {isPending ? <Spinner /> : <Icon className="hidden size-4 sm:block" />}
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
