import { Link } from "react-router";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <img src="/icons/icon.svg" alt="" className="size-8 rounded-lg" />
      Expenses
    </Link>
  );
}
