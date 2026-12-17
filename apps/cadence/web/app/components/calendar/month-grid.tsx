import { mediaUrl, type Post } from "@cadence/shared";
import { dayKey } from "../../lib/calendar";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** How a post looks in the calendar: solid once posted, dashed while waiting, red if a channel failed. */
export function outlineOf(post: Post) {
  if (post.targets.some(({ status }) => status === "failed")) return "border-2 border-danger";
  if (post.targets.every(({ status }) => status === "published")) return "border border-line";
  return "border-2 border-dashed border-brand";
}

type Props = { days: Date[]; month: Date; postsByDay: Map<string, Post[]>; selected: string; onSelect: (day: string) => void };

/** A month, a week to a row from Monday, with each day's posts as small thumbnails. Choosing a day lists its posts. */
export function MonthGrid({ days, month, postsByDay, selected, onSelect }: Props) {
  const today = dayKey(new Date());

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="grid grid-cols-7 border-b border-line bg-subtle text-center text-xs font-medium text-muted">
        {weekdays.map((weekday) => (
          <span key={weekday} className="py-2">
            {weekday}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = dayKey(day);
          const posts = postsByDay.get(key) ?? [];
          const outside = day.getMonth() !== month.getMonth();
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-label={`${day.toDateString()}, ${posts.length} posts`}
              aria-pressed={key === selected}
              className={`flex min-h-20 flex-col gap-1 border-r border-b border-line p-1 text-left [&:nth-child(7n)]:border-r-0 ${
                key === selected ? "bg-brand-soft" : "hover:bg-subtle"
              } ${outside ? "text-muted/60" : ""}`}
            >
              <span className={`flex size-6 items-center justify-center rounded-full text-xs font-medium ${key === today ? "bg-brand text-white" : ""}`}>
                {day.getDate()}
              </span>
              <span className="flex flex-wrap gap-0.5">
                {posts.slice(0, 2).map((post) =>
                  post.thumbnailId ? (
                    <img key={post.id} src={mediaUrl(post.thumbnailId)} alt="" className={`h-9 w-5 rounded-sm object-cover ${outlineOf(post)}`} />
                  ) : (
                    <span key={post.id} className={`h-9 w-5 rounded-sm bg-subtle ${outlineOf(post)}`} />
                  ),
                )}
                {posts.length > 2 && <span className="self-end text-[10px] text-muted">+{posts.length - 2}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
