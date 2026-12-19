import { CopyButton } from "./copy-button";

/** A line to copy, such as an address or a command. */
export function Copyable({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-line bg-subtle py-1 pr-1 pl-3">
      <code className="min-w-0 flex-1 truncate font-mono text-xs">{text}</code>
      <CopyButton text={text}>Copy</CopyButton>
    </div>
  );
}
