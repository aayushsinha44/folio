import { useState } from "react";
import { Button } from "./button";

export function CopyButton({ text, children }: { text: string; children: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button type="button" variant="secondary" onClick={copy}>
      {copied ? "Copied" : children}
    </Button>
  );
}
