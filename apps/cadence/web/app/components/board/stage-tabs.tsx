import type { Post, Stage } from "@cadence/shared";
import { withParams } from "@foundry/ui";
import { Link, useSearchParams } from "react-router";
import { stageLabels } from "../../lib/stage";

type Props = { shown: Stage; posts: Record<Stage, Post[]> };

/** Chooses which column a narrow screen shows. Wider ones show them all. */
export function StageTabs({ shown, posts }: Props) {
  const [params] = useSearchParams();
  return (
    <nav aria-label="Columns" className="grid grid-cols-3 gap-1 rounded-lg bg-subtle p-1 md:hidden">
      {stageLabels.map(({ id, label }) => (
        <Link
          key={id}
          to={withParams(params, { stage: id })}
          replace
          preventScrollReset
          aria-current={id === shown ? "true" : undefined}
          className={`rounded-md py-2 text-center text-sm font-medium ${id === shown ? "bg-surface text-ink shadow-xs" : "text-muted"}`}
        >
          {label} {posts[id].length}
        </Link>
      ))}
    </nav>
  );
}
