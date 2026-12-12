import type { InvitePreview } from "@expense/shared";
import { Button } from "@expense/ui";
import { Form, redirect } from "react-router";
import { FormPage } from "../../components/form-page";
import { load, send } from "../../lib/api.server";
import type { Route } from "./+types/join";

export const meta: Route.MetaFunction = () => [{ title: "Join a book | Expenses" }];

export const loader = ({ request, params }: Route.LoaderArgs) =>
  load<InvitePreview>(request, `/api/invites/${params.token}`);

export async function action({ request, params }: Route.ActionArgs) {
  const path = `/api/invites/${params.token}/join`;
  return (await send(request, path, { method: "POST" })) ?? redirect("/home");
}

export default function Join({ loaderData, actionData }: Route.ComponentProps) {
  const { bookName, name } = loaderData;

  return (
    <FormPage
      title={`Join “${bookName}”`}
      description={`You were invited to track expenses together, as ${name}.`}
      error={actionData?.error}
    >
      <Form method="post" className="grid gap-4">
        <p className="text-sm text-muted">
          Any expenses already added for {name} will become yours.
        </p>
        <Button>Join book</Button>
      </Form>
    </FormPage>
  );
}
