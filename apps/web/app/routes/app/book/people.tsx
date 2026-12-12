import { check, inviteSchema } from "@expense/shared";
import { Alert, Card } from "@expense/ui";
import { InviteForm } from "../../../components/people/invite-form";
import { PeopleList } from "../../../components/people/people-list";
import { send } from "../../../lib/api.server";
import { useBook } from "../../../lib/book";
import type { Route } from "./+types/people";

export const loader = ({ request }: Route.LoaderArgs) => new URL(request.url).origin;

/** POST invites someone, PUT replaces an invite's link, DELETE cancels an invite. */
export async function action({ request, params }: Route.ActionArgs) {
  const values = Object.fromEntries(await request.formData());
  const invites = `/api/books/${params.bookId}/invites`;

  if (request.method === "DELETE") return send(request, `${invites}/${values.id}`, { method: "DELETE" });
  if (request.method === "PUT") return send(request, `${invites}/${values.id}/new-link`, { method: "POST" });

  const { data: body, error } = check(inviteSchema, values);
  return body ? send(request, invites, { body }) : { error };
}

export default function People({ loaderData: origin, actionData }: Route.ComponentProps) {
  const { people } = useBook();

  return (
    <div className="space-y-6">
      <Alert>{actionData?.error}</Alert>
      <PeopleList people={people} origin={origin} />
      <Card>
        <InviteForm key={people.length} />
      </Card>
    </div>
  );
}
