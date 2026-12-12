import type { BookSettings } from "@expense/shared";
import { Alert, FileField } from "@expense/ui";
import { FileJson } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useSubmit } from "react-router";
import { periodNames } from "../../lib/options";
import { readSettingsFile } from "../../lib/transfer/settings-file";
import { SubmitButton } from "../submit-button";

type Chosen = Awaited<ReturnType<typeof readSettingsFile>>;

/** Reads a settings file and shows what is in it before it is used. */
export function SettingsFileForm({ submitLabel }: { submitLabel: string }) {
  const submit = useSubmit();
  const [chosen, setChosen] = useState<Chosen>();
  const settings = chosen?.data;

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (settings) submit(settings, { method: "post", encType: "application/json" });
  };

  return (
    <form onSubmit={send} className="grid gap-5">
      <FileField
        label="Settings file"
        icon={<FileJson />}
        hint="The JSON file you got from Export, under Settings."
        accept=".json,application/json"
        onFile={async (file) => setChosen(await readSettingsFile(file))}
      />
      <Alert>{chosen?.error}</Alert>
      {settings && <SettingsPreview settings={settings} />}
      {settings && <SubmitButton>{submitLabel}</SubmitButton>}
    </form>
  );
}

function SettingsPreview({ settings }: { settings: BookSettings }) {
  const { name, currency, period, people, categories, tags, budgets } = settings;

  return (
    <div className="space-y-1 rounded-lg bg-subtle p-4 text-sm">
      <p className="font-medium">{name}</p>
      <p className="text-muted">
        {periodNames[period]}, {currency}. {people.length} people, {categories.length} categories,{" "}
        {tags.length} tags and {budgets.length} budgets.
      </p>
    </div>
  );
}
