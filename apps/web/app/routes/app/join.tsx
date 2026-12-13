import type { InvitePreview } from "@folio/shared";
import { Form } from "react-router";
import { FormPage } from "../../components/form-page";
import { SubmitButton } from "../../components/submit-button";
import { load, send } from "../../lib/api";
import { redirectWithFlash } from "../../lib/flash";
import { useUser } from "../../lib/user-context";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/join";

export const meta: Route.MetaFunction = () => titleOf("Join a book");

export const clientLoader = ({ params }: Route.ClientLoaderArgs) =>
  load<InvitePreview>(`/api/invites/${params.token}`);

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const path = `/api/invites/${params.token}/join`;
  return (await send(path, { method: "POST" })) ?? redirectWithFlash("/home", "🎉", "You joined the book");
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
