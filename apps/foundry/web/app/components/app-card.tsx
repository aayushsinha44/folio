import { buttonClass, Card } from "@foundry/ui";
import { ArrowUpRight, Check } from "lucide-react";
import type { App } from "../apps";
import { GithubMark } from "./github-mark";

/** One app: what it is, what it does, and links to it and to its code. */
export function AppCard({ app }: { app: App }) {
  return (
    <Card>
      <div className="flex h-full flex-col gap-5">
        <div className="flex items-center gap-3">
          <img src={app.icon} alt="" className="size-12 rounded-xl" />
          <div>
            <h3 className="text-lg font-semibold">{app.name}</h3>
            <p className="text-sm text-pretty text-muted">{app.tagline}</p>
          </div>
        </div>
        <ul className="flex-1 space-y-2 text-sm">
          {app.points.map((point) => (
            <li key={point} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-brand-ink" />
              {point}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <a href={app.url} className={buttonClass()}>
            Open {app.name}
            <ArrowUpRight className="size-4" />
          </a>
          <a href={app.source} className={buttonClass({ variant: "secondary" })}>
            <GithubMark />
            Code
          </a>
        </div>
      </div>
    </Card>
  );
}
