import { check, profileSchema, type SignInMethod } from "@folio/shared";
import { FormPage } from "../../components/form-page";
import { ConfirmEmail } from "../../components/profile/confirm-email";
import { PasswordForm } from "../../components/profile/password-form";
import { ProfileForm } from "../../components/profile/profile-form";
import { load, send } from "../../lib/api.server";
import { authenticate } from "../../lib/auth.server";
import { redirectWithFlash } from "../../lib/flash.server";
import { userContext } from "../../lib/user-context";
import { titleOf } from "../../lib/app-name";
import type { Route } from "./+types/profile";

export const meta: Route.MetaFunction = () => titleOf("Profile settings");

export async function loader({ request, context }: Route.LoaderArgs) {
  const methods = await load<{ providerId: SignInMethod }[]>(request, "/api/auth/list-accounts");

  return {
    user: context.get(userContext),
    hasPassword: methods.some(({ providerId }) => providerId === "credential"),
  };
}

/** POST saves the profile, PUT changes the password, PATCH sends a new link to confirm the email. */
export async function action({ request, context }: Route.ActionArgs) {
  if (request.method === "PATCH") {
    const body = { email: context.get(userContext).email };
    const failure = await send(request, "/api/auth/send-verification-email", { body });
    return failure ? { emailError: failure.error } : redirectWithFlash("/profile", "📬", "Check your inbox");
  }

  const values = Object.fromEntries(await request.formData());

  if (request.method === "PUT") {
    const body = { ...values, revokeOtherSessions: true };
    const result = await authenticate(request, "change-password", body);
    return result instanceof Response ? result : { passwordError: result.error };
  }

  const { data: body, error } = check(profileSchema, values);
  if (!body) return { error };
  return (await send(request, "/api/me", { method: "PUT", body })) ?? redirectWithFlash("/home", "✨", "Your profile is saved");
}

export default function Profile({ loaderData, actionData }: Route.ComponentProps) {
  const { user, hasPassword } = loaderData;
  const errors: { error?: string; passwordError?: string; emailError?: string } = actionData ?? {};

  return (
    <div className="space-y-6">
      {!user.emailVerified && <ConfirmEmail error={errors.emailError} />}
      <FormPage
        title="Profile settings"
        description={`You are signed in as ${user.email}.`}
        error={errors.error}
      >
        <ProfileForm name={user.name} currency={user.currency} />
      </FormPage>
      <FormPage
        title="Password"
        description={
          hasPassword
            ? "Changing it signs you out on your other devices."
            : "You sign in with Google, so you do not have a password here."
        }
        error={errors.passwordError}
      >
        {hasPassword && <PasswordForm />}
      </FormPage>
    </div>
  );
}
