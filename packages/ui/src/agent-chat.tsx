import { Bot, Check } from "lucide-react";
import { Card } from "./card";
import { Chip } from "./chip";

/** What the person asks, or the agent's answer with the app's tools it `used`. */
export type ChatLine = { from: "person"; text: string } | { from: "agent"; text: string; used: string[] };

/** An example of a chat with an AI agent that uses the app `name`. */
export function AgentChat({ name, lines }: { name: string; lines: ChatLine[] }) {
  return (
    <Card flush>
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-ink">
          <Bot className="size-4" />
        </span>
        <p className="min-w-0 flex-1 font-semibold">Your AI assistant</p>
        <Chip tone="brand">{name} connected</Chip>
      </div>
      <ul className="space-y-4 p-5 text-sm">
        {lines.map((line) =>
          line.from === "person" ? (
            <li key={line.text} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-4 py-2.5 text-white">
              {line.text}
            </li>
          ) : (
            <li key={line.text} className="max-w-[85%] space-y-2">
              {line.used.map((tool) => (
                <p key={tool} className="flex items-center gap-1.5 font-mono text-xs text-muted">
                  <Check className="size-3.5 text-brand-ink" />
                  {tool}
                </p>
              ))}
              <p className="w-fit rounded-2xl rounded-bl-sm bg-subtle px-4 py-2.5">{line.text}</p>
            </li>
          ),
        )}
      </ul>
    </Card>
  );
}
