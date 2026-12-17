import { Bot, Unplug } from "lucide-react";
import { Form } from "react-router";
import { Card } from "./card";
import { ConfirmButton } from "./confirm-button";

type Agent = { id: string; name: string; connectedAt: number; expiresAt: number | null };

const day = (ms: number) => new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

/**
 * The agents the person has allowed in, each with Disconnect, which posts `agentId` and `name` to the
 * route's action.
 */
export function ConnectedAgents({ agents }: { agents: Agent[] }) {
  return (
    <Card flush>
      <div className="border-b border-line px-5 py-4">
        <h2 className="font-semibold">Connected agents</h2>
      </div>
      {agents.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted">No agent is connected. Agents you allow will show here.</p>
      ) : (
        <ul className="divide-y divide-line">
          {agents.map((agent) => (
            <li key={agent.id} className="flex items-center gap-3 px-5 py-3">
              <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-ink">
                <Bot className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{agent.name}</p>
                <p className="text-xs text-muted">
                  Connected {day(agent.connectedAt)}
                  {agent.expiresAt && `, until ${day(agent.expiresAt)}`}
                </p>
              </div>
              <ConfirmButton
                label="Disconnect"
                icon={<Unplug className="size-4" />}
                size="small"
                title={`Disconnect ${agent.name}?`}
                text="It can no longer use your account. To use it again, connect it and allow it again."
              >
                {(buttons) => (
                  <Form method="post">
                    <input type="hidden" name="agentId" value={agent.id} />
                    <input type="hidden" name="name" value={agent.name} />
                    {buttons}
                  </Form>
                )}
              </ConfirmButton>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
