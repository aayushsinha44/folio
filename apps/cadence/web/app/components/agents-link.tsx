import { MenuAction } from "@foundry/ui";
import { Bot } from "lucide-react";
import { Link } from "react-router";

/** The user menu's link to the agents page. */
export function AgentsLink() {
  return (
    <MenuAction>
      {(className) => (
        <Link to="/agents" className={className}>
          <Bot className="size-4 text-muted" />
          Agents (MCP)
        </Link>
      )}
    </MenuAction>
  );
}
