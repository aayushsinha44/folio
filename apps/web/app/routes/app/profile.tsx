import { check, profileSchema, type SignInMethod } from "@folio/shared";
import { FormPage } from "../../components/form-page";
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

/** POST saves the profile, PUT changes the password. */
export async function action({ request }: Route.ActionArgs) {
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
  const errors: { error?: string; passwordError?: string } = actionData ?? {};

  return (
    <div className="space-y-6">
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
