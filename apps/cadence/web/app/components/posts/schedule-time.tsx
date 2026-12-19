import { SCHEDULE_STEP_MINUTES } from "@cadence/shared";
import { useId, useState } from "react";
import { nextSlot, OFFERED_STEP_MINUTES, toLocalInput } from "../../lib/when";

const look = "block h-10 rounded-lg border border-line-strong bg-surface px-3 text-base sm:text-sm";

const offered = Array.from({ length: (24 * 60) / OFFERED_STEP_MINUTES }, (_, i) =>
  toLocalInput(new Date(2000, 0, 1, 0, i * OFFERED_STEP_MINUTES)).slice(11),
);

/**
 * The day and time a post goes out, in the person's timezone. Two fields, as one for both could not offer every
 * half hour and still take a time typed in between.
 */
export function ScheduleTime({ at }: { at: Date }) {
  const [day, time] = toLocalInput(at).split("T");
  const [chosenDay, setChosenDay] = useState(day);
  const [firstDay, firstTime] = toLocalInput(nextSlot(SCHEDULE_STEP_MINUTES)).split("T");
  const listId = useId();

  return (
    <div className="flex flex-wrap gap-2">
      <input type="date" name="when.day" aria-label="Date" min={firstDay} value={chosenDay} onChange={(event) => setChosenDay(event.target.value)} required className={look} />
      <input
        type="time"
        name="when.time"
        aria-label="Time"
        list={listId}
        step={SCHEDULE_STEP_MINUTES * 60}
        min={chosenDay === firstDay ? firstTime : undefined}
        defaultValue={time}
        required
        className={look}
      />
      <datalist id={listId}>
        {offered.map((value) => (
          <option key={value} value={value} />
        ))}
      </datalist>
    </div>
  );
}
