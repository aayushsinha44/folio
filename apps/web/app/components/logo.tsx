import { Link } from "react-router";
import { APP_NAME } from "../lib/app-name";

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <img src="/icons/icon.svg" alt="" className="size-8 rounded-lg" />
      {APP_NAME}
    </Link>
  );
}
