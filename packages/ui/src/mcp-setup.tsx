import type { ReactNode } from "react";
import { Card } from "./card";
import { CopyButton } from "./copy-button";

type Props = {
  /** The app's name, which is also the server's name in the commands. */
  name: string;
  /** The MCP server's address, such as https://cadence.aayushsinha.me/mcp. */
  url: string;
};

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-ink">{n}</span>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-medium">{title}</p>
        {children}
      </div>
    </li>
  );
}

/** A line to copy, such as an address or a command. */
function Copyable({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-line bg-subtle py-1 pr-1 pl-3">
      <code className="min-w-0 flex-1 truncate font-mono text-xs">{text}</code>
      <CopyButton text={text}>Copy</CopyButton>
    </div>
  );
}

/** How to connect an agent to the app's MCP server: its address, then the steps for common clients. */
export function McpSetup({ name, url }: Props) {
  const command = `claude mcp add --transport http ${name.toLowerCase()} ${url}`;

  return (
    <Card>
      <div className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-semibold">Connect an agent</h2>
          <p className="text-sm text-muted">
            AI agents can use {name} through its MCP server. You sign in and allow each one in the browser.
          </p>
        </div>
        <ol className="space-y-5">
          <Step n={1} title="Copy the server's address">
            <Copyable text={url} />
          </Step>
          <Step n={2} title="Add it to your agent">
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <span className="font-medium text-ink">Claude</span> on the web or desktop: Settings, Connectors, Add custom
                connector, then paste the address.
              </li>
              <li className="space-y-2">
                <p>
                  <span className="font-medium text-ink">Claude Code:</span> run
                </p>
                <Copyable text={command} />
              </li>
              <li>
                <span className="font-medium text-ink">Others,</span> such as Cursor or VS Code: add a remote MCP server of
                type HTTP with the address.
              </li>
            </ul>
          </Step>
          <Step n={3} title={`Sign in to ${name} and allow it`}>
            <p className="text-sm text-muted">
              The agent opens your browser. Once you allow it, it shows below, and you can disconnect it at any time.
            </p>
          </Step>
        </ol>
      </div>
    </Card>
  );
}
