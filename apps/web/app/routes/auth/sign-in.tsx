import { Emoji } from "@folio/ui";
import { Link, useSearchParams } from "react-router";
import { AuthForm } from "../../components/auth/auth-form";
import { AuthPage } from "../../components/auth/auth-page";
import { authenticate } from "../../lib/auth.server";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/sign-in";

export const meta: Route.MetaFunction = () => titleOf("Sign in");

export async function action({ request }: Route.ActionArgs) {
  return authenticate(request, "sign-in/email", Object.fromEntries(await request.formData()));
}

const googleError = (code: string | null) => {
  if (!code) return undefined;
  if (code === "account_not_linked") return "This email already has a password. Sign in with it instead.";
  return "Google sign-in did not work. Please try again.";
};

export default function SignIn({ actionData }: Route.ComponentProps) {
  const [params] = useSearchParams();

  return (
    <AuthPage
      title={
        <>
          Welcome back <Emoji wave>👋</Emoji>
        </>
      }
      subtitle="Sign in to see your expenses."
      error={actionData?.error ?? googleError(params.get("error"))}
      footer={
        <>
          New here?{" "}
          <Link to="/sign-up" className="font-medium text-brand-ink hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <AuthForm submitLabel="Sign in" />
    </AuthPage>
  );
}
