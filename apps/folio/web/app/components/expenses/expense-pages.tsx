import { buttonClass } from "@foundry/ui";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { withParams } from "../../lib/search";

const look = buttonClass({ variant: "secondary", size: "small" });

/** Moves to older expenses, and back to the newest. `next` is the last expense on this page. */
export function ExpensePages({ next }: { next: string | null }) {
  const [params] = useSearchParams();
  const isFirst = !params.has("after");
  if (isFirst && !next) return null;

  return (
    <nav aria-label="Pages" className="flex justify-between gap-3">
      {!isFirst && (
        <Link to={withParams(params, {})} className={look}>
          <ArrowLeft className="size-4" />
          Newest
        </Link>
      )}
      {next && (
        <Link to={withParams(params, { after: next })} prefetch="intent" className={`${look} ml-auto`}>
          Older
          <ArrowRight className="size-4" />
        </Link>
      )}
    </nav>
  );
}
