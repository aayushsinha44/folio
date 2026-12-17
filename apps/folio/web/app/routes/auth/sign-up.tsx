import { AuthForm, AuthPage } from "@foundry/ui";
import { Link } from "react-router";
import { authenticate } from "../../lib/auth";
import { APP_NAME, titleOf } from "../../lib/app-name";
import type { Route } from "./+types/sign-up";

export const meta: Route.MetaFunction = () => titleOf("Create an account");

export async function clientAction({ request }: Route.ClientActionArgs) {
  const values = Object.fromEntries(await request.formData());
  return authenticate("sign-up/email", { ...values, callbackURL: "/email-confirmed" });
}

export default function SignUp({ actionData }: Route.ComponentProps) {
  return (
    <AuthPage
      name={APP_NAME}
      title="Create your account"
      subtitle="Start tracking what you spend."
      error={actionData?.error}
      footer={
        <>
          Already have an account?{" "}
          <Link to="/sign-in" className="font-medium text-brand-ink hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <AuthForm submitLabel="Create account" isNew nameHint="People you share a book with will see this." />
    </AuthPage>
  );
}
