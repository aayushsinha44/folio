import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { buttonClass } from "./button";
import { withParams } from "./with-params";

const look = buttonClass({ variant: "secondary", size: "small" });

/**
 * Moves to older items of a list paged by cursor, and back to the newest. `next` is the id of the last item on
 * this page, which becomes `after` in the address. Never an offset, so pages stay right while items are added.
 */
export function CursorPages({ next }: { next: string | null }) {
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
