import { Card, Chip } from "@foundry/ui";
import { CircleCheck, Clock } from "lucide-react";

const posts = [
  { title: "Morning routine in 30 seconds", when: "Today, 6:00 PM", channels: ["YouTube", "Instagram"], posted: false },
  { title: "Three tips for better light", when: "Tomorrow, 9:00 AM", channels: ["Instagram"], posted: false },
  { title: "Behind the scenes", when: "Friday, 7:30 PM", channels: ["YouTube"], posted: false },
  { title: "My desk setup", when: "Yesterday, 6:00 PM", channels: ["YouTube", "Instagram"], posted: true },
];

/** A made-up week of posts, as the app will show them. */
export function SampleQueue() {
  return (
    <Card flush>
      <div className="border-b border-line px-5 py-4">
        <p className="font-semibold">This week</p>
        <p className="text-sm text-muted">3 scheduled, 1 posted</p>
      </div>
      <ul className="divide-y divide-line">
        {posts.map(({ title, when, channels, posted }) => (
          <li key={title} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
            <div className="min-w-0 space-y-1.5">
              <p className="truncate font-medium">{title}</p>
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                {when}
                {channels.map((channel) => (
                  <Chip key={channel}>{channel}</Chip>
                ))}
              </p>
            </div>
            {posted ? (
              <Chip tone="brand">
                <span className="flex items-center gap-1">
                  <CircleCheck className="size-3.5" /> Posted
                </span>
              </Chip>
            ) : (
              <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
                <Clock className="size-3.5" /> Scheduled
              </span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
