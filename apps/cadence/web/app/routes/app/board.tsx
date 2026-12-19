import type { Channel, PostPage } from "@cadence/shared";
import { buttonClass, FilterSelect, withParams } from "@foundry/ui";
import { Plus } from "lucide-react";
import { Link, type ShouldRevalidateFunction, useNavigate, useNavigation, useSearchParams } from "react-router";
import { BoardCard } from "../../components/board/board-card";
import { StageTabs } from "../../components/board/stage-tabs";
import { load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { postsByStage, stageLabels } from "../../lib/stage";
import type { Route } from "./+types/board";

export const meta: Route.MetaFunction = () => titleOf("Board");

const ranges = ["7", "30", "90"];
const daysOf = (params: URLSearchParams) => ranges.find((days) => days === params.get("days")) ?? "7";

/** Every draft and post still to go out, and those posted in the last days chosen. */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const since = new Date();
  since.setDate(since.getDate() - Number(daysOf(new URL(request.url).searchParams)));
  const query = new URLSearchParams({ postedSince: since.toISOString() });
  const [{ posts }, channels] = await Promise.all([load<PostPage>(`/api/posts?${query}`), load<Channel[]>("/api/channels")]);
  return { posts, channels };
}

/** Choosing a column on a narrow screen loads nothing. */
export const shouldRevalidate: ShouldRevalidateFunction = ({ currentUrl, nextUrl, formMethod }) =>
  formMethod !== undefined || currentUrl.search === nextUrl.search || daysOf(currentUrl.searchParams) !== daysOf(nextUrl.searchParams);

/** Posts by how far they got, a column for each stage. */
export default function Board({ loaderData: { posts, channels } }: Route.ComponentProps) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const loading = useNavigation().state === "loading";
  const shown = stageLabels.find(({ id }) => id === params.get("stage"))?.id ?? "draft";
  const byStage = postsByStage(posts);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Board</h1>
        <div className="flex items-center gap-2">
          <FilterSelect
            label="How far back Posted goes"
            options={ranges.map((days) => ({ value: days, label: `Last ${days} days` }))}
            value={daysOf(params)}
            onChange={(event) => navigate(withParams(params, { days: event.target.value }), { preventScrollReset: true })}
          />
          <Link to="/posts/new" className={buttonClass()}>
            <Plus className="size-4" />
            New post
          </Link>
        </div>
      </div>
      <StageTabs shown={shown} posts={byStage} />
      <div aria-busy={loading} className="grid items-start gap-4 transition-opacity delay-100 aria-busy:opacity-50 md:grid-cols-3">
        {stageLabels.map(({ id, label, empty }) => (
          <section key={id} aria-label={label} className={`min-w-0 space-y-2 rounded-xl bg-subtle p-2 ${id === shown ? "" : "hidden md:block"}`}>
            <h2 className="hidden justify-between px-1 py-1 text-sm font-semibold md:flex">
              {label} <span className="font-normal text-muted">{byStage[id].length}</span>
            </h2>
            {byStage[id].length === 0 && <p className="px-1 py-6 text-center text-sm text-muted">{empty}</p>}
            <ul className="space-y-2">
              {byStage[id].map((post) => (
                <li key={post.id}>
                  <BoardCard post={post} channels={channels} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
