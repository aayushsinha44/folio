import { check, newPersonSchema } from "@folio/shared";
import { Alert, Card } from "@folio/ui";
import { Outlet } from "react-router";
import { PeopleList } from "../../../components/people/people-list";
import { PersonForm } from "../../../components/people/person-form";
import { send } from "../../../lib/api.server";
import { useBook } from "../../../lib/book";
import { redirectWithFlash } from "../../../lib/flash.server";
import { keepUnderModal } from "../../../lib/pages";
import type { Route } from "./+types/people";

export const loader = ({ request }: Route.LoaderArgs) => new URL(request.url).origin;

export const shouldRevalidate = keepUnderModal;

/** POST adds a person, PUT turns their invite link on or off, DELETE removes them. */
export async function action({ request, params }: Route.ActionArgs) {
  const values = Object.fromEntries(await request.formData());
  const people = `/api/books/${params.bookId}/people`;
  const person = `${people}/${values.personId}`;

  if (request.method === "DELETE") return send(request, person, { method: "DELETE" });
  if (request.method === "PUT") {
    return send(request, `${person}/invite`, { method: values.invite === "on" ? "PUT" : "DELETE" });
  }

  const { data: body, error } = check(newPersonSchema, values);
  if (!body) return { error };

  const failure = await send(request, people, { body });
  return failure ?? redirectWithFlash(`/books/${params.bookId}/people`, "🙌", `${body.name} added`);
}

export default function People({ loaderData: origin, actionData }: Route.ComponentProps) {
  const { people } = useBook();

  return (
    <div className="space-y-6">
      <Alert>{actionData?.error}</Alert>
      <PeopleList people={people} origin={origin} />
      <Card>
        <PersonForm key={people.length} />
      </Card>
      <Outlet />
    </div>
  );
}
