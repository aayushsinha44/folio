import type { PlatformId, TargetStatus } from "@cadence/shared";
import { Card } from "@foundry/ui";
import { PlatformLogo } from "../platforms/platform-logo";
import { StatusIcon, statusLabels } from "../posts/status-icon";

type Sample = { title: string; when: string; channels: [PlatformId, TargetStatus][] };

const posts: Sample[] = [
  { title: "Morning routine in 30 seconds", when: "Goes out today, 6:00 pm", channels: [["youtube", "scheduled"], ["instagram", "scheduled"]] },
  { title: "Three tips for better light", when: "Posting now", channels: [["instagram", "processing"]] },
  { title: "Behind the scenes", when: "Goes out Friday, 7:30 pm", channels: [["youtube", "scheduled"]] },
  { title: "My desk setup", when: "Posted yesterday, 6:00 pm", channels: [["youtube", "published"], ["instagram", "published"]] },
];

/** A made-up week of posts, with each channel's logo and status, as the app shows them. */
export function SampleQueue() {
  return (
    <Card flush>
      <div className="border-b border-line px-5 py-4">
        <p className="font-semibold">This week</p>
        <p className="text-sm text-muted">3 going out, 1 posted</p>
      </div>
      <ul className="divide-y divide-line">
        {posts.map(({ title, when, channels }) => (
          <li key={title} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
            <div className="min-w-0 space-y-0.5">
              <p className="truncate font-medium">{title}</p>
              <p className="text-xs text-muted">{when}</p>
            </div>
            <span className="flex shrink-0 gap-1.5">
              {channels.map(([platform, status]) => (
                <span
                  key={platform}
                  title={`${platform === "youtube" ? "YouTube" : "Instagram"}: ${statusLabels[status]}`}
                  className="flex items-center gap-1 rounded-full bg-subtle px-2 py-1"
                >
                  <PlatformLogo platform={platform} className="size-3.5" />
                  <StatusIcon status={status} />
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
