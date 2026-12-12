import type { Person } from "@expense/shared";
import { Button, ConfirmButton, CopyButton } from "@expense/ui";
import { Link2Off, Mail, Trash2 } from "lucide-react";
import { Form } from "react-router";

/** For someone who has not joined: invite them, share or turn off their link, or remove them. */
export function PersonActions({ person, origin }: { person: Person; origin: string }) {
  const { id, name, inviteToken } = person;
  const personId = <input type="hidden" name="personId" value={id} />;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {inviteToken && <CopyButton text={`${origin}/join/${inviteToken}`}>Copy link</CopyButton>}
      <Form method="put">
        {personId}
        {inviteToken ? (
          <Button variant="quiet" size="small" name="invite" value="off">
            <Link2Off className="size-4" />
            Turn off link
          </Button>
        ) : (
          <Button variant="secondary" size="small" name="invite" value="on">
            <Mail className="size-4" />
            Invite
          </Button>
        )}
      </Form>
      <ConfirmButton
        label="Remove"
        icon={<Trash2 className="size-4" />}
        variant="quiet"
        size="small"
        title={`Remove ${name}?`}
        text="They will no longer be in this book. If they have expenses, change who paid for those first."
      >
        {(buttons) => (
          <Form method="delete">
            {personId}
            {buttons}
          </Form>
        )}
      </ConfirmButton>
    </div>
  );
}
