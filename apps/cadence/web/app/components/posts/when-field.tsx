import { type Post, SCHEDULE_STEP_MINUTES } from "@cadence/shared";
import { LabelText } from "@foundry/ui";
import { CalendarClock } from "lucide-react";
import { useState } from "react";
import { nextSlot, toLocalInput } from "../../lib/when";

const choices = [
  { value: "draft", label: "Keep as draft" },
  { value: "now", label: "Post now" },
  { value: "schedule", label: "Schedule" },
] as const;

type Choice = (typeof choices)[number]["value"];

/** What a post's own time says to pick: a future time is still scheduled, a past or failed one posts now. */
function choiceOf(post?: Pick<Post, "publishAt" | "targets">): Choice {
  if (!post?.publishAt) return "draft";
  const failed = post.targets.some(({ status }) => status === "failed");
  return !failed && new Date(post.publishAt) > new Date() ? "schedule" : "now";
}

/** When the post goes out. A scheduled time is in the person's timezone, in the scheduler's steps. */
export function WhenField({ post }: { post?: Pick<Post, "publishAt" | "targets"> }) {
  const [choice, setChoice] = useState<Choice>(() => choiceOf(post));
  const scheduled = post?.publishAt && new Date(post.publishAt) > new Date() ? new Date(post.publishAt) : nextSlot();

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1.5">
        <LabelText label="When" icon={<CalendarClock />} />
      </legend>
      <div className="flex flex-wrap gap-2">
        {choices.map(({ value, label }) => (
          <label key={value} className="cursor-pointer">
            <input
              type="radio"
              name="when"
              value={value}
              checked={choice === value}
              onChange={() => setChoice(value)}
              className="peer sr-only"
            />
            <span className="inline-flex h-10 items-center rounded-full border border-line-strong px-4 text-sm font-medium text-muted peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-brand-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
              {label}
            </span>
          </label>
        ))}
      </div>
      {choice === "schedule" && (
        <input
          type="datetime-local"
          name="when.at"
          aria-label="Date and time"
          step={SCHEDULE_STEP_MINUTES * 60}
          min={toLocalInput(nextSlot())}
          defaultValue={toLocalInput(scheduled)}
          required
          className="block h-10 w-full max-w-xs rounded-lg border border-line-strong bg-surface px-3 text-base sm:text-sm"
        />
      )}
      <p className="text-xs text-pretty text-muted">
        {choice === "draft" && "Saved, and not posted until you choose a time."}
        {choice === "now" && `Goes out within ${SCHEDULE_STEP_MINUTES} minutes.`}
        {choice === "schedule" && `In your timezone, on the hour or half hour. It goes out within ${SCHEDULE_STEP_MINUTES} minutes of the time.`}
      </p>
    </fieldset>
  );
}
