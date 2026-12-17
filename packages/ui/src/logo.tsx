import { Link } from "react-router";

/** The app's icon, from `/icons/icon.svg`, and its name. */
export function Logo({ name, to = "/" }: { name: string; to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <img src="/icons/icon.svg" alt="" className="size-8 rounded-lg" />
      {name}
    </Link>
  );
}
