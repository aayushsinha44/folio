import type { InvitePreview } from "@folio/shared";
import { Form } from "react-router";
import { FormPage } from "../../components/form-page";
import { SubmitButton } from "../../components/submit-button";
import { load, send } from "../../lib/api.server";
import { redirectWithFlash } from "../../lib/flash.server";
import { useUser } from "../../lib/user-context";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/join";

export const meta: Route.MetaFunction = () => titleOf("Join a book");

export const loader = ({ request, params }: Route.LoaderArgs) =>
  load<InvitePreview>(request, `/api/invites/${params.token}`);

export async function action({ request, params }: Route.ActionArgs) {
  const path = `/api/invites/${params.token}/join`;
  return (await send(request, path, { method: "POST" })) ?? redirectWithFlash("/home", "🎉", "You joined the book");
}

export default function Join({ loaderData, actionData }: Route.ComponentProps) {
  const { bookName, name } = loaderData;

  return (
    <FormPage
      title={`Join “${bookName}”`}
      description={`You will appear in this book as ${useUser().name}.`}
      error={actionData?.error}
    >
      <Form method="post" className="grid gap-4">
        <p className="text-sm text-muted">
          Any expenses already added for {name} will become yours.
        </p>
        <SubmitButton>Join book</SubmitButton>
      </Form>
    </FormPage>
  );
}
