import type { periodAt } from "@expense/shared";
import { buttonClass } from "@expense/ui";
import { Link } from "react-router";

/** Moves between months, weeks and so on. Shows only the label when the book has no period. */
export function PeriodNav({ label, previous, next }: ReturnType<typeof periodAt>) {
  return (
    <div className="flex items-center gap-3">
      {previous && (
        <Link to={`?date=${previous}`} aria-label="Previous period" className={buttonClass("secondary")}>
          ‹
        </Link>
      )}
      <h2 className="font-medium">{label}</h2>
      {next && (
        <Link to={`?date=${next}`} aria-label="Next period" className={buttonClass("secondary")}>
          ›
        </Link>
      )}
    </div>
  );
}
