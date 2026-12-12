import { type FieldText, hintClass, LabelText } from "./field";

type Props = FieldText & { accept: string; onFile: (file: File) => void };

/** Picks one file. It is read in the browser, so nothing is sent by choosing it. */
export function FileField({ label, icon, hint, accept, onFile }: Props) {
  return (
    <label className="block space-y-1.5">
      <LabelText label={label} icon={icon} />
      <input
        type="file"
        accept={accept}
        className="block w-full cursor-pointer rounded-lg border border-dashed border-line-strong bg-surface p-3 text-sm text-muted file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:font-medium file:text-brand-ink"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
        }}
      />
      {hint && <span className={hintClass}>{hint}</span>}
    </label>
  );
}
