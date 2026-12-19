import { withParams } from "@foundry/ui";
import { useNavigate, useNavigation, useSearchParams } from "react-router";
import { stageLabels } from "../../lib/stage";

/** Keeps only the posts in the stages chosen, one or several, in the address. None chosen shows all. */
export function StageFilter() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  // What was just pressed shows at once, before its posts arrive.
  const next = useNavigation().location;
  const current = next?.pathname === "/home" ? new URLSearchParams(next.search) : params;
  const chosen = current.get("stages")?.split(",") ?? [];

  const toggle = (id: string) => {
    const stages = stageLabels.map((stage) => stage.id).filter((stage) => chosen.includes(stage) !== (stage === id));
    navigate(withParams(current, { stages: stages.join(",") }), { preventScrollReset: true });
  };

  return (
    <div role="group" aria-label="Show only" className="flex flex-wrap gap-2">
      {stageLabels.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={chosen.includes(id)}
          onClick={() => toggle(id)}
          className="inline-flex h-9 cursor-pointer items-center rounded-full border border-line-strong px-4 text-sm font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-pressed:border-brand aria-pressed:bg-brand-soft aria-pressed:text-brand-ink"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
