import { NavLink } from "react-router";

const tabs = [
  { to: ".", label: "Expenses", end: true },
  { to: "reports", label: "Reports" },
  { to: "people", label: "People" },
];

export function BookTabs() {
  return (
    <nav className="flex gap-6 border-b border-stone-200">
      {tabs.map(({ label, ...link }) => (
        <NavLink
          key={label}
          {...link}
          className={({ isActive }) =>
            `-mb-px border-b-2 py-2 font-medium ${isActive ? "border-brand text-brand" : "border-transparent text-stone-600 hover:text-stone-900"}`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
