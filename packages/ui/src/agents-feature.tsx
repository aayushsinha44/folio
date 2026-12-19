import { Bot } from "lucide-react";
import { AgentChat, type ChatLine } from "./agent-chat";
import { Copyable } from "./copyable";
import { Feature } from "./feature";

/** `can` is what an agent can do in the app, after "ask it to". `chat` is an example of it. */
type Props = { name: string; can: string; chat: ChatLine[]; flip?: boolean };

/** The part of a landing page that says the app works with AI tools, through its MCP server. */
export function AgentsFeature({ name, can, chat, flip }: Props) {
  return (
    <div className="space-y-8">
      <Feature
        icon={<Bot />}
        title="Use it from the AI tool you like"
        text={`${name} has an MCP server, the open standard that AI tools use to work with apps. Connect yours, then ask it to ${can}.`}
        points={[
          "Claude, Cursor, VS Code, or any other tool that connects to remote MCP servers",
          "You sign in and allow each one yourself, with no keys to copy",
          "See which are connected, and disconnect any of them at any time",
        ]}
        flip={flip}
      >
        <AgentChat name={name} lines={chat} />
      </Feature>
      <div className="mx-auto max-w-md space-y-2">
        <p className="text-center text-sm text-muted">Add this address to your AI tool</p>
        <Copyable text={`${location.origin}/mcp`} />
      </div>
    </div>
  );
}
