import type { Person } from "@expense/shared";
import { Button, Card, CopyButton } from "@expense/ui";
import { Form } from "react-router";

type Props = { people: Person[]; origin: string };

export function PeopleList({ people, origin }: Props) {
  return (
    <Card>
      <ul className="-my-4 divide-y divide-stone-200">
        {people.map(({ id, name, invite }) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span>
              <span className="font-medium">{name}</span>
              {invite && <span className="block text-sm text-stone-600">Invited, not joined yet</span>}
            </span>
            {invite && <InviteActions id={id} link={`${origin}/join/${invite.token}`} />}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function InviteActions({ id, link }: { id: string; link: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <CopyButton text={link}>Copy link</CopyButton>
      <Form method="put">
        <Button variant="secondary" name="id" value={id}>
          New link
        </Button>
      </Form>
      <Form method="delete">
        <Button variant="secondary" name="id" value={id}>
          Cancel
        </Button>
      </Form>
    </div>
  );
}
