import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";

/** The way out of a page that is not in the navigation, such as a form, above its title. */
export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <ArrowLeft className="size-4" />
      {label}
    </Link>
  );
}
