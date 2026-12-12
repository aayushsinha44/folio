import { check, inviteEmailSchema } from "@folio/shared";
import { TextField } from "@folio/ui";
import { Link2, Mail, Send } from "lucide-react";
import { Form, Navigate } from "react-router";
import { ModalPage } from "../../../components/modal-page";
import { SubmitButton } from "../../../components/submit-button";
import { send } from "../../../lib/api.server";
import { useBook } from "../../../lib/book";
import { redirectWithFlash } from "../../../lib/flash.server";
import type { Route } from "./+types/invite-person";

export async function action({ request, params }: Route.ActionArgs) {
  const { data: body, error } = check(inviteEmailSchema, Object.fromEntries(await request.formData()));
  if (!body) return { error };

  const people = `/books/${params.bookId}/people`;
  const failure = await send(request, `/api${people}/${params.personId}/invite/email`, { body });
  return failure ?? redirectWithFlash(people, "💌", `Invite sent to ${body.email}`);
}

export default function InvitePerson({ params, actionData }: Route.ComponentProps) {
  const person = useBook().people.find(({ id }) => id === params.personId);
  if (!person || person.access === "joined") return <Navigate to=".." replace />;

  return (
    <ModalPage
      title={`Invite ${person.name}`}
      description="Once they join, they can see this book and add expenses."
      error={actionData?.error}
    >
      <Form method="post" className="grid gap-5">
        <TextField
          label="Their email"
          icon={<Mail />}
          hint="We email them a link to join. The address is not saved."
          name="email"
          type="email"
          autoComplete="off"
          required
        />
        <SubmitButton icon={<Send className="size-4" />}>Send invite</SubmitButton>
      </Form>
      {!person.inviteToken && (
        <Form method="put" action={`/books/${params.bookId}/people`} className="grid">
          <input type="hidden" name="personId" value={person.id} />
          <SubmitButton icon={<Link2 className="size-4" />} variant="quiet" name="invite" value="on">
            Create a link to share yourself
          </SubmitButton>
        </Form>
      )}
    </ModalPage>
  );
}
