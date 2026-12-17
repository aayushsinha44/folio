import { AuthPage, Emoji, GoogleButton } from "@foundry/ui";
import { redirect, useSearchParams } from "react-router";
import { APP_NAME, titleOf } from "../lib/app-name";
import { getUser } from "../lib/auth";
import type { Route } from "./+types/sign-in";

export const meta: Route.MetaFunction = () => titleOf("Sign in");

export async function clientLoader() {
  if (await getUser()) throw redirect("/home");
  return null;
}

export default function SignIn() {
  const [params] = useSearchParams();

  return (
    <AuthPage
      name={APP_NAME}
      title={
        <>
          Welcome <Emoji wave>👋</Emoji>
        </>
      }
      subtitle="Sign in to schedule your posts."
      error={params.has("error") ? "Google sign-in did not work. Please try again." : undefined}
    >
      <GoogleButton />
    </AuthPage>
  );
}
