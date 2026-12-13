import type { Person } from "@folio/shared";
import { buttonClass, ConfirmButton, CopyButton } from "@foundry/ui";
import { Link2Off, Mail, Trash2 } from "lucide-react";
import { Form, Link } from "react-router";
import { SubmitButton } from "../submit-button";

/** For someone who has not joined: invite them, share, email or turn off their link, or remove them. */
export function PersonActions({ person, origin }: { person: Person; origin: string }) {
  const { id, name, inviteToken } = person;
  const personId = <input type="hidden" name="personId" value={id} />;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {inviteToken && <CopyButton text={`${origin}/join/${inviteToken}`}>Copy link</CopyButton>}
      <Link
        to={`${id}/invite`}
        prefetch="render"
        className={buttonClass({ variant: "secondary", size: "small" })}
      >
        <Mail className="size-4" />
        {inviteToken ? "Email link" : "Invite"}
      </Link>
      {inviteToken && (
        <Form method="put">
          {personId}
          <SubmitButton
            icon={<Link2Off className="size-4" />}
            variant="quiet"
            size="small"
            name="invite"
            value="off"
          >
            Turn off link
          </SubmitButton>
        </Form>
      )}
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
