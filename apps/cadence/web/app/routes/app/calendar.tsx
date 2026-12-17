import type { Channel, Post, PostPage } from "@cadence/shared";
import { buttonClass, Card } from "@foundry/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { MonthGrid } from "../../components/calendar/month-grid";
import { PostTile } from "../../components/posts/post-tile";
import { load } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { addMonths, dayKey, monthKey, monthOf, weeksOf } from "../../lib/calendar";
import type { Route } from "./+types/calendar";

export const meta: Route.MetaFunction = () => titleOf("Calendar");

/** The posts that go out in the weeks shown, which start before the month and can end after it. */
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const days = weeksOf(monthOf(new URL(request.url).searchParams.get("month")));
  const end = new Date(days.at(-1)!);
  end.setDate(end.getDate() + 1);
  const range = new URLSearchParams({ from: days[0]!.toISOString(), to: end.toISOString() });
  const [{ posts }, channels] = await Promise.all([load<PostPage>(`/api/posts?${range}`), load<Channel[]>("/api/channels")]);
  return { posts, channels };
}

/** What went out and what is going out, by day. Drafts have no day, so they are only on the Posts page. */
export default function Calendar({ loaderData: { posts, channels } }: Route.ComponentProps) {
  const [params] = useSearchParams();
  const month = monthOf(params.get("month"));
  const days = weeksOf(month);
  const [selected, setSelected] = useState(() => (monthKey(new Date()) === monthKey(month) ? dayKey(new Date()) : dayKey(month)));

  const postsByDay = new Map<string, Post[]>();
  for (const post of posts) {
    if (!post.publishAt) continue;
    const key = dayKey(new Date(post.publishAt));
    postsByDay.set(key, [...(postsByDay.get(key) ?? []), post]);
  }
  const chosen = (postsByDay.get(selected) ?? []).sort((a, b) => (a.publishAt ?? "").localeCompare(b.publishAt ?? ""));
  const monthName = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(month);
  const dayName = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${selected}T12:00`));
  const iconButton = buttonClass({ variant: "secondary", size: "icon" });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{monthName}</h1>
        <div className="flex items-center gap-2">
          <Link to={`?month=${monthKey(addMonths(month, -1))}`} className={iconButton} aria-label="The month before">
            <ChevronLeft className="size-4" />
          </Link>
          <Link to="?" className={buttonClass({ variant: "secondary", size: "small" })}>
            Today
          </Link>
          <Link to={`?month=${monthKey(addMonths(month, 1))}`} className={iconButton} aria-label="The month after">
            <ChevronRight className="size-4" />
          </Link>
        </div>
      </div>
      <MonthGrid key={monthKey(month)} days={days} month={month} postsByDay={postsByDay} selected={selected} onSelect={setSelected} />
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="h-3 w-2 rounded-xs border border-line bg-subtle" /> Posted</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-2 rounded-xs border-2 border-dashed border-brand" /> Going out</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-2 rounded-xs border-2 border-danger" /> A channel failed</span>
      </p>
      <section className="space-y-3">
        <h2 className="font-semibold">{dayName}</h2>
        {chosen.length > 0 ? (
          <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 lg:grid-cols-5">
            {chosen.map((post) => (
              <li key={post.id}>
                <PostTile post={post} channels={channels} />
              </li>
            ))}
          </ul>
        ) : (
          <Card>
            <p className="text-center text-sm text-muted">Nothing went out or is going out this day.</p>
          </Card>
        )}
      </section>
    </div>
  );
}
