import type { periodAt } from "@folio/shared";
import { buttonClass } from "@foundry/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { withParams } from "../../lib/search";

const arrow = buttonClass({ variant: "quiet", size: "icon" });

/** Moves between months, weeks and so on. Shows only the label when the book has no period. */
export function PeriodNav({ label, previous, next }: ReturnType<typeof periodAt>) {
  const [params] = useSearchParams();

  return (
    <div className="flex items-center gap-1">
      {previous && (
        <Link to={withParams(params, { date: previous })} aria-label="Previous period" className={arrow}>
          <ChevronLeft className="size-5" />
        </Link>
      )}
      <h2 className="font-semibold">{label}</h2>
      {next && (
        <Link to={withParams(params, { date: next })} aria-label="Next period" className={arrow}>
          <ChevronRight className="size-5" />
        </Link>
      )}
    </div>
  );
}
