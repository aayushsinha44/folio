import { check, newPersonSchema } from "@folio/shared";
import { Alert, Card } from "@foundry/ui";
import { Outlet } from "react-router";
import { PeopleList } from "../../../components/people/people-list";
import { PersonForm } from "../../../components/people/person-form";
import { send } from "../../../lib/api";
import { useBook } from "../../../lib/book";
import { redirectWithFlash } from "../../../lib/flash";
import type { Route } from "./+types/people";

/** POST adds a person, PUT turns their invite link on or off, DELETE removes them. */
export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const values = Object.fromEntries(await request.formData());
  const people = `/api/books/${params.bookId}/people`;
  const person = `${people}/${values.personId}`;

  if (request.method === "DELETE") return send(person, { method: "DELETE" });
  if (request.method === "PUT") {
    return send(`${person}/invite`, { method: values.invite === "on" ? "PUT" : "DELETE" });
  }

  const { data: body, error } = check(newPersonSchema, values);
  if (!body) return { error };

  const failure = await send(people, { body });
  return failure ?? redirectWithFlash(`/books/${params.bookId}/people`, "🙌", `${body.name} added`);
}

export default function People({ actionData }: Route.ComponentProps) {
  const { people } = useBook();

  return (
    <div className="space-y-6">
      <Alert>{actionData?.error}</Alert>
      <PeopleList people={people} origin={window.location.origin} />
      <Card>
        <PersonForm key={people.length} />
      </Card>
      <Outlet />
    </div>
  );
}
