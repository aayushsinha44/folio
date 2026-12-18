import { Bot } from "lucide-react";
import { Link } from "react-router";
import { MenuAction } from "./menu";

/** The user menu's link to the agents page, where the person sees and disconnects the agents they allowed. */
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
