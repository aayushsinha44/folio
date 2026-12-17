import { Bot, TriangleAlert } from "lucide-react";
import { Form } from "react-router";
import { Alert } from "./alert";
import { Card } from "./card";
import { Logo } from "./logo";
import { SubmitButton } from "./submit-button";

type Props = {
  /** The app's name. */
  name: string;
  /** The agent asking, as it names itself, unless `clientDomain` vouches for it. */
  clientName: string;
  clientDomain: string | null;
  /** Where the access goes, which the person must see before allowing it. */
  redirectHost: string;
  redirectIsLoopback: boolean;
  /** What the agent will be able to do. */
  access: string[];
  handle: string;
  error?: string;
};

/**
 * Asks the signed-in person whether an agent may use the app as them, through MCP. Posts `handle` and
 * `approve` (yes or no) to the route's action.
 */
export function ConsentScreen({ name, clientName, clientDomain, redirectHost, redirectIsLoopback, access, handle, error }: Props) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-8 px-4 py-12">
      <Logo name={name} />
      <Card>
        <div className="space-y-6">
          <div className="space-y-2 text-center">
            <Bot className="mx-auto size-8 text-brand-ink" aria-hidden />
            <h1 className="text-xl font-semibold tracking-tight">
              Let {clientName} use {name}?
            </h1>
            <p className="text-sm text-muted">
              {clientDomain ? `It is from ${clientDomain}. ` : "It named itself, so make sure you started this. "}
              Access goes to <span className="font-medium text-ink">{redirectHost}</span>.
            </p>
          </div>
          {redirectIsLoopback && (
            <p className="flex gap-2 rounded-lg bg-subtle px-4 py-3 text-sm text-muted">
              <TriangleAlert className="size-4 shrink-0 translate-y-0.5" aria-hidden />
              It goes to a program on your own computer. Allow it only if you just connected one.
            </p>
          )}
          <div className="space-y-2 text-sm">
            <p className="font-medium">It will be able to:</p>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {access.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <Alert>{error}</Alert>
          <Form method="post" className="grid grid-cols-2 gap-3">
            <input type="hidden" name="handle" value={handle} />
            <SubmitButton variant="secondary" name="approve" value="no">
              Deny
            </SubmitButton>
            <SubmitButton name="approve" value="yes">
              Allow
            </SubmitButton>
          </Form>
        </div>
      </Card>
    </main>
  );
}
