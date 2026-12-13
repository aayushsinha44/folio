import { DEFAULT_ALERTS } from "@folio/shared";
import { Button, CheckPill, TextField } from "@foundry/ui";
import { BellRing, Percent, Plus } from "lucide-react";
import { useState } from "react";

const SUGGESTED = [50, 80, 100, 120];

/** The percentages of a budget at which people are emailed. Each is sent as `alertAt`. */
export function AlertLevelsField({ defaultValue = DEFAULT_ALERTS }: { defaultValue?: number[] }) {
  const [chosen, setChosen] = useState(defaultValue);
  const [typed, setTyped] = useState("");
  const levels = [...new Set([...SUGGESTED, ...defaultValue, ...chosen])].sort((a, b) => a - b);

  const toggle = (level: number) =>
    setChosen(chosen.includes(level) ? chosen.filter((one) => one !== level) : [...chosen, level]);

  const add = () => {
    const level = Number(typed);
    if (Number.isInteger(level) && level > 0 && !chosen.includes(level)) setChosen([...chosen, level]);
    setTyped("");
  };

  return (
    <fieldset className="space-y-3">
      <legend className="flex items-center gap-1.5 text-sm font-medium">
        <BellRing className="size-4 text-muted" />
        Email an alert at
      </legend>
      <div className="flex flex-wrap gap-2">
        {levels.map((level) => (
          <CheckPill
            key={level}
            label={`${level}%`}
            name="alertAt"
            value={level}
            checked={chosen.includes(level)}
            onChange={() => toggle(level)}
          />
        ))}
      </div>
      <div className="grid grid-cols-[1fr_auto] items-end gap-2">
        {/* Named as well, so a level that was typed but not added is still saved. */}
        <TextField
          label="Another level"
          icon={<Percent />}
          name="alertAt"
          type="number"
          inputMode="numeric"
          min={1}
          max={1000}
          placeholder="Such as 20"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
        <Button type="button" variant="secondary" onClick={add}>
          <Plus className="size-4" />
          Add
        </Button>
      </div>
      <p className="text-xs text-pretty text-muted">
        Everyone in this book gets an email the morning after this much is used. Choose none for no
        alerts. Above 100% means over budget.
      </p>
    </fieldset>
  );
}
