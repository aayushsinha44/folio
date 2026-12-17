import { ConfirmEmail, Emoji, EmptyState, redirectWithFlash } from "@foundry/ui";
import { CalendarClock } from "lucide-react";
import { change } from "../../lib/api";
import { titleOf } from "../../lib/app-name";
import { getUser } from "../../lib/auth";
import { useUser } from "../../lib/user";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => titleOf("Your posts");

/** PATCH sends a new link to confirm the email. */
export async function clientAction() {
  const body = { email: (await getUser())?.email, callbackURL: "/email-confirmed" };
  const { error } = await change("/api/auth/send-verification-email", { body });
  return error ? { error } : redirectWithFlash("/home", "📬", "Check your inbox");
}

export default function Home({ actionData }: Route.ComponentProps) {
  const user = useUser();
  const [firstName] = user.name.split(" ");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Hi {firstName} <Emoji wave>👋</Emoji>
        </h1>
        <p className="text-muted">Your scheduled posts will show up here.</p>
      </div>
      {!user.emailVerified && <ConfirmEmail why="to make sure it is yours" error={actionData?.error} />}
      <EmptyState
        icon={<CalendarClock />}
        title="Nothing scheduled yet"
        text="Connecting YouTube and Instagram, and scheduling posts, are on the way."
      />
    </div>
  );
}
